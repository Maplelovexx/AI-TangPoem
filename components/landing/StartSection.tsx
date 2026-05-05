"use client";

import Link from "next/link";
import BlurText from "./BlurText";
import HlsVideo from "./HlsVideo";

const HLS_URL = "https://stream.mux.com/9JXDljEVWYwWu01PUkAemafDugK89o01BR6zqJ3aS9u00A.m3u8";

export default function StartSection() {
  return (
    <section id="how" className="relative overflow-hidden" style={{ minHeight: "700px" }}>
      <HlsVideo
        src={HLS_URL}
        className="absolute inset-0 w-full h-full object-cover z-0"
      />

      {/* Top gradient */}
      <div
        className="absolute top-0 left-0 right-0 z-[1] pointer-events-none"
        style={{ height: "200px", background: "linear-gradient(to bottom, black, transparent)" }}
      />
      {/* Bottom gradient */}
      <div
        className="absolute bottom-0 left-0 right-0 z-[1] pointer-events-none"
        style={{ height: "200px", background: "linear-gradient(to top, black, transparent)" }}
      />

      <div
        className="relative z-10 flex flex-col items-center text-center px-6 py-32"
        style={{ minHeight: "500px", justifyContent: "center" }}
      >
        <div className="liquid-glass rounded-full px-3.5 py-1 mb-8">
          <span className="text-white font-[Barlow] text-xs font-medium">使用流程</span>
        </div>

        <h2 className="text-4xl md:text-5xl lg:text-6xl font-[Instrument_Serif] italic tracking-tight leading-[0.9] text-white mb-6 max-w-xl">
          <BlurText text="你心中有诗，我来作答。" delay={80} animateBy="words" />
        </h2>

        <p className="text-white/60 font-[Barlow] font-light text-sm md:text-base max-w-md mb-10">
          选择诗人，开口提问，AI 以盛唐口吻即刻回应。
          配乐朗诵，典故注释，沉浸感受大唐风华。
        </p>

        <Link
          href="/chat"
          className="liquid-glass-strong rounded-full px-6 py-3 flex items-center gap-2 text-white font-[Barlow] font-medium text-sm hover:opacity-90 transition-opacity"
        >
          开始对话
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M7 17L17 7M17 7H7M17 7v10" />
          </svg>
        </Link>
      </div>
    </section>
  );
}
