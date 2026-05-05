export const runtime = "nodejs";

const POEM_SYSTEM_PROMPT = `你是一位严谨的古典文学资料员。
用户会提供诗歌题目、作者和朝代。请返回该作品最通行的完整原文。

规则：
1. 只返回真实作品原文，不要编造。
2. 如果同题作品较多，以作者和朝代匹配。
3. 若无法确定，返回空字符串。
4. 严格以 JSON 格式返回：{"fullText":"..."}，不得包含其他文字。`;

const normalize = (value: string) => value.replace(/[《》\s]/g, "");

const KNOWN_POEMS: Record<string, string> = {
  "李白::静夜思": "床前明月光，\n疑是地上霜。\n举头望明月，\n低头思故乡。",
  "李白::望庐山瀑布": "日照香炉生紫烟，\n遥看瀑布挂前川。\n飞流直下三千尺，\n疑是银河落九天。",
  "李白::早发白帝城": "朝辞白帝彩云间，\n千里江陵一日还。\n两岸猿声啼不住，\n轻舟已过万重山。",
  "李白::赠汪伦": "李白乘舟将欲行，\n忽闻岸上踏歌声。\n桃花潭水深千尺，\n不及汪伦送我情。",
  "李白::月下独酌": "花间一壶酒，\n独酌无相亲。\n举杯邀明月，\n对影成三人。\n月既不解饮，\n影徒随我身。\n暂伴月将影，\n行乐须及春。\n我歌月徘徊，\n我舞影零乱。\n醒时同交欢，\n醉后各分散。\n永结无情游，\n相期邈云汉。",
  "杜甫::春望": "国破山河在，\n城春草木深。\n感时花溅泪，\n恨别鸟惊心。\n烽火连三月，\n家书抵万金。\n白头搔更短，\n浑欲不胜簪。",
  "杜甫::登高": "风急天高猿啸哀，\n渚清沙白鸟飞回。\n无边落木萧萧下，\n不尽长江滚滚来。\n万里悲秋常作客，\n百年多病独登台。\n艰难苦恨繁霜鬓，\n潦倒新停浊酒杯。",
  "杜甫::蜀相": "丞相祠堂何处寻，\n锦官城外柏森森。\n映阶碧草自春色，\n隔叶黄鹂空好音。\n三顾频烦天下计，\n两朝开济老臣心。\n出师未捷身先死，\n长使英雄泪满襟。",
  "杜甫::旅夜书怀": "细草微风岸，\n危樯独夜舟。\n星垂平野阔，\n月涌大江流。\n名岂文章著，\n官应老病休。\n飘飘何所似，\n天地一沙鸥。",
  "杜甫::闻官军收河南河北": "剑外忽传收蓟北，\n初闻涕泪满衣裳。\n却看妻子愁何在，\n漫卷诗书喜欲狂。\n白日放歌须纵酒，\n青春作伴好还乡。\n即从巴峡穿巫峡，\n便下襄阳向洛阳。",
};

export async function POST(req: Request) {
  const { poem, author, dynasty } = await req.json();

  if (!poem || !author || typeof poem !== "string" || typeof author !== "string") {
    return Response.json({ fullText: "" });
  }

  const knownText = KNOWN_POEMS[`${normalize(author)}::${normalize(poem)}`];
  if (knownText) {
    return Response.json({ fullText: knownText });
  }

  const apiKey = process.env.MOONSHOT_API_KEY;
  if (!apiKey) {
    return Response.json({ fullText: "" });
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
          { role: "system", content: POEM_SYSTEM_PROMPT },
          { role: "user", content: `题目：《${poem}》\n作者：${author}\n朝代：${dynasty ?? ""}` },
        ],
        response_format: { type: "json_object" },
        temperature: 0.1,
        max_completion_tokens: 1200,
      }),
    });

    if (!res.ok) {
      return Response.json({ fullText: "" });
    }

    const data = await res.json();
    const raw = data.choices?.[0]?.message?.content ?? "{}";
    const parsed = JSON.parse(raw) as { fullText?: unknown };
    const fullText = typeof parsed.fullText === "string" ? parsed.fullText.trim() : "";

    return Response.json({ fullText });
  } catch {
    return Response.json({ fullText: "" });
  }
}
