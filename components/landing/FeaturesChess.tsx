"use client";

import Link from "next/link";
import BlurText from "./BlurText";

interface FeatureRowProps {
  title: string;
  body: string;
  cta: string;
  gif: string;
  reverse?: boolean;
}

function FeatureRow({ title, body, cta, gif, reverse }: FeatureRowProps) {
  return (
    <div
      className={`flex flex-col md:flex-row items-center gap-12 lg:gap-20 ${
        reverse ? "md:flex-row-reverse" : ""
      }`}
    >
      <div className="flex-1 flex flex-col items-start gap-6">
        <h3 className="text-3xl md:text-4xl font-[Instrument_Serif] italic text-white leading-[1] tracking-tight">
          {title}
        </h3>
        <p className="text-white/60 font-[Barlow] font-light text-sm md:text-base leading-relaxed max-w-md">
          {body}
        </p>
        <Link
          href="/chat"
          className="liquid-glass-strong rounded-full px-5 py-2.5 flex items-center gap-2 text-white font-[Barlow] font-medium text-sm hover:opacity-90 transition-opacity"
        >
          {cta}
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M7 17L17 7M17 7H7M17 7v10" />
          </svg>
        </Link>
      </div>

      <div className="flex-1 w-full">
        <div className="liquid-glass rounded-2xl overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={gif}
            alt={title}
            className="w-full h-auto object-cover block"
            style={{ maxHeight: "380px" }}
          />
        </div>
      </div>
    </div>
  );
}

export default function FeaturesChess() {
  return (
    <section className="px-8 lg:px-16 py-24 max-w-7xl mx-auto">
      <div className="flex flex-col items-center text-center mb-20">
        <div className="liquid-glass rounded-full px-3.5 py-1 mb-6">
          <span className="text-white font-[Barlow] text-xs font-medium">核心功能</span>
        </div>
        <h2 className="text-4xl md:text-5xl lg:text-6xl font-[Instrument_Serif] italic text-white tracking-tight leading-[0.9]">
          <BlurText text="专业功能，极简体验。" delay={80} animateBy="words" />
        </h2>
      </div>

      <div className="flex flex-col gap-24">
        <FeatureRow
          title="沉浸式对话，感受盛唐气象。"
          body="AI 以第一人称还原诗人口吻，融合历史典故、诗词引用，每一次回答都是一次穿越。"
          cta="立即体验"
          gif="/DH-BG.png"
        />
        <FeatureRow
          title="配乐朗诵，声临其境。"
          body="每段回复均可语音朗诵，搭配古风配乐，让文字有了温度，让诗意有了声音。"
          cta="感受一下"
          gif="/KS-BG.png"
          reverse
        />
      </div>
    </section>
  );
}
