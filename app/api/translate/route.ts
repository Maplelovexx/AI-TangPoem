export const runtime = "nodejs";

const TRANSLATE_SYSTEM_PROMPT = `你是一位精通古汉语的现代文学翻译者。
用户会提供一段文言文或古风文字（唐代诗人李白/杜甫的口吻）。
请将其翻译为通俗易懂的现代白话文，保留原意与情感，语气自然亲切。

规则：
1. 直接返回白话文，不要加"翻译："等前缀。
2. 保留原文中引用的诗句，但在其后括号内附上白话注解。
3. 不需要逐句对应，以段落整体意思通顺为准。
4. 严格以 JSON 格式返回：{"translation":"..."}，不得包含其他文字。`;

export async function POST(req: Request) {
  const { text } = await req.json();

  if (!text || typeof text !== "string") {
    return Response.json({ translation: "" });
  }

  const apiKey = process.env.MOONSHOT_API_KEY;
  if (!apiKey) return Response.json({ translation: "" });

  try {
    const res = await fetch("https://api.moonshot.cn/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "moonshot-v1-8k",
        messages: [
          { role: "system", content: TRANSLATE_SYSTEM_PROMPT },
          { role: "user",   content: text },
        ],
        response_format: { type: "json_object" },
        temperature: 0.3,
        max_completion_tokens: 800,
      }),
    });

    if (!res.ok) return Response.json({ translation: "" });

    const data  = await res.json();
    const raw   = data.choices?.[0]?.message?.content ?? "{}";
    const parsed = JSON.parse(raw) as { translation?: unknown };
    const translation = typeof parsed.translation === "string" ? parsed.translation.trim() : "";
    return Response.json({ translation });
  } catch {
    return Response.json({ translation: "" });
  }
}
