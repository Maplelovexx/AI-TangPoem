export const runtime = "nodejs";

type Character = "libai" | "dufu";

export async function POST(req: Request) {
  const { text, character = "libai" } = (await req.json()) as {
    text?: string;
    character?: Character;
  };

  if (!text || typeof text !== "string") {
    return new Response(JSON.stringify({ error: "Missing text" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  // Fish Audio 需要标点来做自然断句，这里保留中英文标点，
  // 仅做轻量清洗：压缩空白、去掉多余空行和前后空格。
  const cleaned = text
    .replace(/\r/g, "")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .slice(0, 1000);

  const apiKey = process.env.FISH_AUDIO_API_KEY;
  const model = process.env.FISH_AUDIO_MODEL ?? "s2-pro";
  const referenceId =
    character === "dufu"
      ? process.env.FISH_VOICE_DUFU
      : process.env.FISH_VOICE_LIBAI;

  if (!apiKey) {
    return new Response(JSON.stringify({ error: "Missing FISH_AUDIO_API_KEY" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }

  if (!referenceId) {
    return new Response(
      JSON.stringify({
        error: character === "dufu" ? "Missing FISH_VOICE_DUFU" : "Missing FISH_VOICE_LIBAI",
      }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }

  let fishRes: Response;
  try {
    fishRes = await fetch("https://api.fish.audio/v1/tts", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        model,
      },
      body: JSON.stringify({
        text: cleaned,
        reference_id: referenceId,
        format: "mp3",
        sample_rate: 44100,
        mp3_bitrate: 128,
        latency: "balanced",
        normalize: true,
        temperature: 0.7,
        top_p: 0.7,
        prosody: {
          speed: 1,
          volume: 0,
          normalize_loudness: true,
        },
      }),
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return new Response(JSON.stringify({ error: "Fish Audio network error", detail: msg }), {
      status: 502,
      headers: { "Content-Type": "application/json" },
    });
  }

  if (!fishRes.ok || !fishRes.body) {
    const detail = await fishRes.text().catch(() => "");
    return new Response(
      JSON.stringify({
        error: `Fish Audio request failed (${fishRes.status})`,
        detail,
      }),
      { status: fishRes.status || 502, headers: { "Content-Type": "application/json" } }
    );
  }

  return new Response(fishRes.body, {
    headers: {
      "Content-Type": "audio/mpeg",
      "Cache-Control": "no-store",
    },
  });
}
