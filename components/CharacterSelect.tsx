"use client";

import { useState } from "react";

export type Character = "libai" | "dufu";

interface CharacterSelectProps {
  onSelect: (character: Character) => void;
}

const characters = [
  {
    id: "libai" as Character,
    name: "李 白",
    title: "诗仙",
    dynasty: "大唐 · 开元年间",
    subtitle: "青莲居士 · 谪仙人",
    desc: "天生豪放不羁，剑胆琴心，嗜酒如命。\n纵横山河，吟咏自然，笑傲权贵。",
    poem: "天生我材必有用，千金散尽还复来。",
    poemSource: "《将进酒》",
    tags: ["浪漫主义", "豪放飘逸", "仙风道骨"],
    accent: "#c9a96e",
    accentDim: "rgba(201,169,110,0.12)",
    accentBorder: "rgba(201,169,110,0.5)",
  },
  {
    id: "dufu" as Character,
    name: "杜 甫",
    title: "诗圣",
    dynasty: "大唐 · 天宝年间",
    subtitle: "少陵野老 · 杜工部",
    desc: "忧国忧民，沉郁顿挫，一生颠沛流离。\n以诗为史，悲悯苍生，心系黎元。",
    poem: "烽火连三月，家书抵万金。",
    poemSource: "《春望》",
    tags: ["现实主义", "沉郁顿挫", "悲天悯人"],
    accent: "#8db4c8",
    accentDim: "rgba(141,180,200,0.12)",
    accentBorder: "rgba(141,180,200,0.5)",
  },
];

export default function CharacterSelect({ onSelect }: CharacterSelectProps) {
  const [hovered, setHovered] = useState<Character | null>(null);
  const [selected, setSelected] = useState<Character | null>(null);

  const handleSelect = (id: Character) => {
    setSelected(id);
    setTimeout(() => onSelect(id), 360);
  };

  return (
    <div
      className="relative flex h-screen w-full flex-col items-center justify-center overflow-hidden"
      style={{ background: "#0a0805" }}
    >
      {/* 背景图 */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: "url('/bg2.jpg')",
          backgroundSize: "cover",
          backgroundPosition: "center",
          opacity: 0.18,
        }}
      />
      {/* 渐变遮罩 */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(10,8,5,0.3) 0%, rgba(10,8,5,0.85) 100%)",
        }}
      />

      {/* 内容 */}
      <div className="relative z-10 flex w-full max-w-4xl flex-col items-center px-6">
        {/* 标题 */}
        <div className="mb-10 flex flex-col items-center gap-2">
          <p
            className="text-xs tracking-[0.5em]"
            style={{ color: "rgba(201,169,110,0.5)", fontFamily: "var(--font-serif)" }}
          >
            大 唐 诗 苑
          </p>
          <h1
            className="text-4xl tracking-[0.6em]"
            style={{ color: "#f0e6cf", fontFamily: "var(--font-brush)" }}
          >
            选择诗人
          </h1>
          <div
            className="mt-1 h-px w-24"
            style={{ background: "linear-gradient(to right, transparent, rgba(201,169,110,0.5), transparent)" }}
          />
          <p
            className="mt-1 text-xs tracking-widest"
            style={{ color: "rgba(240,230,207,0.35)", fontFamily: "var(--font-serif)" }}
          >
            与大唐诗人对话，感受盛世风华
          </p>
        </div>

        {/* 两张卡片 */}
        <div className="flex w-full flex-col gap-5 sm:flex-row sm:gap-6">
          {characters.map((c) => {
            const isHover = hovered === c.id;
            const isSelected = selected === c.id;
            return (
              <button
                key={c.id}
                onClick={() => handleSelect(c.id)}
                onMouseEnter={() => setHovered(c.id)}
                onMouseLeave={() => setHovered(null)}
                className="group relative flex flex-1 flex-col items-center gap-4 rounded-2xl px-8 py-8 text-left transition-all duration-300"
                style={{
                  border: `1px solid ${isHover || isSelected ? c.accentBorder : "rgba(240,230,207,0.1)"}`,
                  background: isHover || isSelected ? c.accentDim : "rgba(255,255,255,0.02)",
                  transform: isSelected ? "scale(0.97)" : isHover ? "translateY(-4px)" : "none",
                  boxShadow: isHover || isSelected
                    ? `0 8px 32px rgba(0,0,0,0.4), 0 0 0 1px ${c.accentBorder}`
                    : "none",
                }}
              >
                {/* 名号竖排 */}
                <div className="flex flex-col items-center gap-1">
                  <span
                    className="text-4xl tracking-[0.25em]"
                    style={{ color: c.accent, fontFamily: "var(--font-brush)" }}
                  >
                    {c.name}
                  </span>
                  <span
                    className="mt-1 rounded-full px-3 py-0.5 text-[11px] tracking-widest"
                    style={{
                      color: c.accent,
                      border: `1px solid ${c.accentBorder}`,
                      background: c.accentDim,
                      fontFamily: "var(--font-serif)",
                    }}
                  >
                    {c.title}
                  </span>
                </div>

                {/* 朝代 & 别号 */}
                <div className="flex flex-col items-center gap-0.5">
                  <span
                    className="text-[11px] tracking-widest"
                    style={{ color: "rgba(240,230,207,0.4)", fontFamily: "var(--font-serif)" }}
                  >
                    {c.dynasty}
                  </span>
                  <span
                    className="text-[11px] tracking-wider"
                    style={{ color: "rgba(240,230,207,0.3)", fontFamily: "var(--font-serif)" }}
                  >
                    {c.subtitle}
                  </span>
                </div>

                {/* 分割线 */}
                <div
                  className="w-full"
                  style={{ height: "1px", background: `linear-gradient(to right, transparent, ${c.accentBorder}, transparent)` }}
                />

                {/* 简介 */}
                <p
                  className="text-center text-[13px] leading-relaxed"
                  style={{ color: "rgba(240,230,207,0.6)", fontFamily: "var(--font-serif)", whiteSpace: "pre-line" }}
                >
                  {c.desc}
                </p>

                {/* 诗句 */}
                <div
                  className="w-full rounded-xl px-4 py-3 text-center"
                  style={{ background: "rgba(0,0,0,0.2)", border: `1px solid ${c.accentDim}` }}
                >
                  <p
                    className="text-[13px] leading-relaxed"
                    style={{ color: c.accent, fontFamily: "var(--font-brush)" }}
                  >
                    {c.poem}
                  </p>
                  <p
                    className="mt-1 text-[10px] tracking-widest"
                    style={{ color: "rgba(240,230,207,0.3)", fontFamily: "var(--font-serif)" }}
                  >
                    —— {c.poemSource}
                  </p>
                </div>

                {/* 标签 */}
                <div className="flex flex-wrap justify-center gap-2">
                  {c.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full px-2.5 py-0.5 text-[10px] tracking-wider"
                      style={{
                        color: "rgba(240,230,207,0.45)",
                        border: "1px solid rgba(240,230,207,0.12)",
                        fontFamily: "var(--font-serif)",
                      }}
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                {/* 进入提示 */}
                <div
                  className="mt-1 flex items-center gap-1.5 text-[11px] tracking-widest transition-opacity duration-200"
                  style={{
                    color: c.accent,
                    fontFamily: "var(--font-serif)",
                    opacity: isHover || isSelected ? 1 : 0,
                  }}
                >
                  <span>{isSelected ? "进入中……" : "点击与之对话"}</span>
                  {!isSelected && (
                    <svg className="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M5 12h14M12 5l7 7-7 7" />
                    </svg>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* 底部装饰 */}
        <p
          className="mt-10 text-[10px] tracking-[0.4em]"
          style={{ color: "rgba(240,230,207,0.2)", fontFamily: "var(--font-serif)" }}
        >
          大唐 · 开元天宝年间
        </p>
      </div>
    </div>
  );
}
