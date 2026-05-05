export const runtime = "nodejs";

export interface Citation {
  line: string;       // 引用的诗句原文
  poem: string;       // 诗歌题目
  author: string;     // 作者
  dynasty: string;    // 朝代
  context: string;    // 该诗句的背景简介（一句话）
}

const CITE_SYSTEM_PROMPT = `你是一位专精唐诗宋词的文学考据学者。
你的任务是：从用户提供的文言文段落中，识别所有被引用或化用的古诗词句，并返回每句的出处信息。

规则：
1. 只提取真实存在于历史文献中的古诗词句（包括直接引用和明显化用）。
2. 若文中无诗句引用，返回空数组。
3. 不要捏造、猜测不确定的出处。
4. 每条记录必须包含以下字段：
   - line: 引用的诗句（原文，去除前后的引号或标点）
   - poem: 该诗句所出自的诗歌/词牌题目
   - author: 作者姓名
   - dynasty: 朝代（如"唐"、"宋"）
   - context: 该诗句的背景或意境简介，不超过30字
5. 严格以 JSON 格式返回，格式为：{"citations": [...]}，不得包含任何其他文字。`;

export async function POST(req: Request) {
  const { text } = await req.json();

  if (!text || typeof text !== "string") {
    return Response.json({ citations: [] });
  }

  const apiKey = process.env.MOONSHOT_API_KEY;
  if (!apiKey) {
    return Response.json({ citations: [] });
  }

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
          { role: "system", content: CITE_SYSTEM_PROMPT },
          { role: "user", content: `请从以下段落中提取古诗词引用：\n\n${text}` },
        ],
        response_format: { type: "json_object" },
        temperature: 0.1,
        max_completion_tokens: 800,
      }),
    });

    if (!res.ok) {
      return Response.json({ citations: [] });
    }

    const data = await res.json();
    const raw = data.choices?.[0]?.message?.content ?? "{}";

    let parsed: { citations?: Citation[] } = {};
    try {
      parsed = JSON.parse(raw);
    } catch {
      return Response.json({ citations: [] });
    }

    const citations: Citation[] = Array.isArray(parsed.citations)
      ? parsed.citations
          .filter((c) => c.line && c.poem && c.author && c.dynasty && c.context)
          .map((c) => ({
            line: String(c.line).trim(),
            poem: String(c.poem).trim(),
            author: String(c.author).trim(),
            dynasty: String(c.dynasty).trim(),
            context: String(c.context).trim(),
          }))
      : [];

    return Response.json({ citations });
  } catch {
    return Response.json({ citations: [] });
  }
}
