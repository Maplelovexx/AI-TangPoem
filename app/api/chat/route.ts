import { LIBAI_SYSTEM_PROMPT } from "@/lib/libai-prompt";
import { DUFU_SYSTEM_PROMPT } from "@/lib/dufu-prompt";

export const runtime = "nodejs";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function POST(req: Request) {
  const { messages, character } = await req.json();

  const apiKey = process.env.MOONSHOT_API_KEY;
  if (!apiKey) {
    return new Response(JSON.stringify({ error: "Missing MOONSHOT_API_KEY" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }

  const systemPrompt = character === "dufu" ? DUFU_SYSTEM_PROMPT : LIBAI_SYSTEM_PROMPT;
  const kimiMessages = [
    { role: "system", content: systemPrompt },
    ...messages,
  ];

  const maxAttempts = 3;
  let kimiRes: Response | null = null;
  let lastErrText = "";
  let networkError: Error | null = null;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    // 每次请求加 15s 超时（过载时服务器可能需要更长时间响应）
    const abortCtrl = new AbortController();
    const timeoutId = setTimeout(() => abortCtrl.abort(), 15_000);

    try {
      kimiRes = await fetch("https://api.moonshot.cn/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: "kimi-k2.5",
          messages: kimiMessages,
          stream: true,
          max_completion_tokens: 1024,
        }),
        signal: abortCtrl.signal,
      });
      networkError = null;
    } catch (err) {
      const e = err instanceof Error ? err : new Error(String(err));
      if (e.name === "AbortError") {
        console.error(`[api/chat] attempt ${attempt} timed out (15s)`);
        kimiRes = null;
        if (attempt < maxAttempts) {
          await wait(1000 * attempt);
          continue;
        }
        break;
      }
      // 真正的网络层错误（ECONNRESET 等）
      const cause = (e as { cause?: unknown }).cause;
      console.error(`[api/chat] attempt ${attempt} network error:`, e.message, (e as NodeJS.ErrnoException).code, cause);
      networkError = e;
      kimiRes = null;
      if (attempt < maxAttempts) {
        await wait(800 * 2 ** (attempt - 1));
        continue;
      }
      break;
    } finally {
      clearTimeout(timeoutId);
    }

    if (kimiRes.ok) break;

    lastErrText = await kimiRes.text();
    console.error(`[api/chat] upstream ${kimiRes.status} (attempt ${attempt}):`, lastErrText.slice(0, 300));

    // engine_overloaded_error 有时以 429 返回，需先判断内容再判断状态
    const isOverloaded =
      kimiRes.status === 503 || lastErrText.includes("engine_overloaded_error");
    const isRateLimit = kimiRes.status === 429 && !isOverloaded;

    if (isOverloaded) {
      if (attempt === maxAttempts) break;
      await wait(1500 * attempt);
      continue;
    }
    if (isRateLimit) {
      // 限流：只重试一次，等久一点
      if (attempt >= 2) break;
      await wait(3000);
      continue;
    }
    break;
  }

  if (!kimiRes || !kimiRes.ok) {
    let message = "大模型暂时不可用，请稍后重试";
    if (networkError) {
      const code = (networkError as NodeJS.ErrnoException).code ?? "";
      if (code === "ECONNRESET" || code === "ETIMEDOUT" || code === "ECONNREFUSED") {
        message = "网络连接不稳定，已自动重试多次，请检查网络后再试";
      } else {
        message = "网络异常，请稍后重试";
      }
    } else {
      // 先检查 HTTP 状态
      if (lastErrText.includes("engine_overloaded_error") || kimiRes?.status === 503) {
        message = "大模型服务繁忙（负载过高），已自动重试，请稍后再试";
      } else if (kimiRes?.status === 429) {
        try {
          const parsed = JSON.parse(lastErrText);
          const errType = parsed?.error?.type ?? "";
          if (errType.includes("TPD") || errType.includes("tpd")) {
            message = "今日 Token 用量已达上限，明日零点自动重置";
          } else {
            message = "请求太频繁（每分钟限额已用完），请稍等片刻后重试";
          }
        } catch {
          message = "请求太频繁，请稍等片刻后重试";
        }
      } else {
        try {
          const parsed = JSON.parse(lastErrText);
          const upstreamMessage = parsed?.error?.message;
          const upstreamType = parsed?.error?.type;
          if (upstreamType === "engine_overloaded_error") {
            message = "大模型服务繁忙（负载过高），请稍后重试";
          } else if (typeof upstreamMessage === "string" && upstreamMessage) {
            message = upstreamMessage;
          }
        } catch {
          // keep default friendly message
        }
      }
    }

    return new Response(
      JSON.stringify({ error: message }),
      {
        status: networkError ? 502 : (kimiRes?.status ?? 502),
        headers: { "Content-Type": "application/json" },
      }
    );
  }

  // 包一层 ReadableStream，捕获上游中途断开（ECONNRESET / terminated 等），
  // 避免 Next.js 抛出 "failed to pipe response" 把整个请求变成 500。
  const upstream = kimiRes.body;
  if (!upstream) {
    return new Response(
      JSON.stringify({ error: "上游返回空响应，请稍后重试" }),
      { status: 502, headers: { "Content-Type": "application/json" } }
    );
  }

  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const reader = upstream.getReader();
      try {
        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          if (value) controller.enqueue(value);
        }
      } catch (err) {
        const e = err as NodeJS.ErrnoException;
        console.warn(
          "[api/chat] upstream stream interrupted:",
          e?.code ?? e?.message ?? String(err)
        );
        try {
          controller.enqueue(
            encoder.encode(
              `data: ${JSON.stringify({
                error: "网络中断，回答未能完整生成，请重试",
              })}\n\n`
            )
          );
          controller.enqueue(encoder.encode("data: [DONE]\n\n"));
        } catch {
          // ignore enqueue errors if client already disconnected
        }
      } finally {
        try {
          reader.releaseLock();
        } catch {
          // ignore
        }
        try {
          controller.close();
        } catch {
          // ignore
        }
      }
    },
    cancel(reason) {
      try {
        upstream.cancel(reason);
      } catch {
        // ignore
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
