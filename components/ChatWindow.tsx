"use client";

import { useEffect, useRef } from "react";
import MessageBubble, { Message } from "./MessageBubble";

interface ChatWindowProps {
  messages: Message[];
  isMuted: boolean;
  character?: "libai" | "dufu";
  onTranslate?: (id: string) => void;
  onAskQuestion?: (q: string) => void;
}

const charWelcome = {
  libai: {
    icon: "🌕",
    title: "举杯邀明月",
    desc: "对影成三人。\n向李白发问，与诗仙跨越千年对话。",
    questions: ["你最得意的诗是哪首？", "谈谈饮酒之道", "与杜甫如何相识？", "长安城是何模样？"],
    accent: "#c9a96e",
  },
  dufu: {
    icon: "🍃",
    title: "烽火连三月",
    desc: "家书抵万金。\n向杜甫发问，与诗圣共话盛世与离乱。",
    questions: ["安史之乱时你身在何处？", "谈谈你与李白的情谊", "草堂生活如何？", "何为忧国忧民？"],
    accent: "#8db4c8",
  },
};

export default function ChatWindow({ messages, isMuted, character = "libai", onTranslate, onAskQuestion }: ChatWindowProps) {
  const welcome = charWelcome[character];
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <div className="relative flex-1 overflow-hidden">
      {/* 水墨山水背景图（<img> 方式，兼容性最佳） */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/window.svg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover"
        style={{ opacity: "var(--th-bg-img-opacity)" as string }}
      />
      {/* 主题自适应蒙版 */}
      <div
        className="absolute inset-0"
        style={{ background: "var(--th-bg-overlay)" }}
      />

      {/* 内容层 */}
      <div className="relative z-10 h-full overflow-y-auto">
        {messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-6 px-6 text-center">
            <div className="animate-float text-5xl select-none">{welcome.icon}</div>
            <div className="max-w-sm space-y-3">
              <h2
                className="text-2xl tracking-[0.3em]"
                style={{ color: welcome.accent, fontFamily: "var(--font-brush)" }}
              >
                {welcome.title}
              </h2>
              <p
                className="text-sm leading-relaxed"
                style={{ color: "var(--th-text2)", fontFamily: "var(--font-serif)", whiteSpace: "pre-line" }}
              >
                {welcome.desc}
              </p>
              <div className="flex flex-wrap justify-center gap-2 pt-2">
                {welcome.questions.map((q) => (
                  <button
                    key={q}
                    onClick={() => onAskQuestion?.(q)}
                    className="rounded-full px-3 py-1 text-[11px] transition-all hover:opacity-80 active:scale-95"
                    style={{
                      border: `1px solid ${welcome.accent}55`,
                      color: "var(--th-text3)",
                      fontFamily: "var(--font-serif)",
                      background: "transparent",
                      cursor: onAskQuestion ? "pointer" : "default",
                    }}
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6">
            {messages.map((msg) => (
              <MessageBubble key={msg.id} message={msg} isMuted={isMuted} character={character} onTranslate={onTranslate} />
            ))}
          </div>
        )}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}
