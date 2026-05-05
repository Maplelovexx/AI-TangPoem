"use client";

import { motion } from "motion/react";
import Link from "next/link";
import BlurText from "./BlurText";

const partners = ["李 白", "杜 甫"];

const ink = {
  primary:    "#1a0f05",
  secondary:  "rgba(26,15,5,0.62)",
  gold:       "#b8892a",
  goldDim:    "rgba(184,137,42,0.12)",
  goldBorder: "rgba(184,137,42,0.45)",
};

export default function Hero() {
  return (
    <section className="relative overflow-hidden" style={{ height: "1000px" }}>
      {/* 视频从顶部铺满，object-cover 自动裁切适配 */}
      <video
        autoPlay
        loop
        muted
        playsInline
        poster="/window.svg"
        className="absolute inset-0 w-full h-full object-cover z-0"
      >
        <source src="/GF-BG.mp4" type="video/mp4" />
      </video>

      {/* 极轻的暖色蒙层，只为提升文字对比，不形成色块 */}
      <div
        className="absolute inset-0 z-0 pointer-events-none"
        style={{ background: "rgba(235, 215, 175, 0.18)" }}
      />

      {/* 顶部渐变 — 自然融入，为导航栏区域略加对比 */}
      <div
        className="absolute top-0 left-0 right-0 z-0 pointer-events-none"
        style={{
          height: "180px",
          background: "linear-gradient(to bottom, rgba(20,10,0,0.28), transparent)",
        }}
      />

      {/* 底部渐变 — 过渡到黑色背景 */}
      <div
        className="absolute bottom-0 left-0 right-0 z-0 pointer-events-none"
        style={{
          height: "380px",
          background: "linear-gradient(to bottom, transparent, rgba(0,0,0,0.7) 60%, #000 100%)",
        }}
      />

      {/* Content */}
      <div
        className="relative z-10 flex flex-col items-center text-center px-6"
        style={{ paddingTop: "150px" }}
      >
        {/* Badge */}
        <div
          className="rounded-full px-1 py-1 flex items-center gap-2 mb-8"
          style={{ background: ink.goldDim, border: `1px solid ${ink.goldBorder}` }}
        >
          <span
            className="rounded-full px-3 py-1 text-xs font-semibold font-[Barlow]"
            style={{ background: ink.gold, color: "#fff8ee" }}
          >
            全新
          </span>
          <span className="text-sm font-[Barlow] pr-2" style={{ color: ink.gold }}>
            AI 驱动的大唐诗人对话体验
          </span>
        </div>

        {/* Heading */}
        <h1
          className="text-6xl md:text-7xl lg:text-[5.5rem] font-[Instrument_Serif] italic leading-[0.85] max-w-3xl tracking-[-2px] mb-6"
          style={{ color: ink.primary }}
        >
          <BlurText text="与千年诗仙 跨越时空对话" delay={100} animateBy="words" direction="bottom" />
        </h1>

        {/* Subtext */}
        <motion.p
          initial={{ filter: "blur(10px)", opacity: 0, y: 20 }}
          animate={{ filter: "blur(0px)", opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.6, ease: "easeOut" }}
          className="text-sm md:text-base font-[Barlow] font-light leading-relaxed max-w-md mb-8"
          style={{ color: ink.secondary }}
        >
          还原盛唐风华，以 AI 之力，让李白、杜甫重临人间。
          一问一答间，感受跨越千年的诗意。
        </motion.p>

        {/* CTA buttons */}
        <motion.div
          initial={{ filter: "blur(10px)", opacity: 0, y: 20 }}
          animate={{ filter: "blur(0px)", opacity: 1, y: 0 }}
          transition={{ delay: 1.1, duration: 0.6, ease: "easeOut" }}
          className="flex items-center gap-4"
        >
          <Link
            href="/chat"
            className="rounded-full px-5 py-2.5 flex items-center gap-2 font-[Barlow] font-medium text-sm transition-opacity hover:opacity-85"
            style={{ background: ink.gold, color: "#fff8ee", boxShadow: "0 2px 16px rgba(184,137,42,0.3)" }}
          >
            立即体验
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M7 17L17 7M17 7H7M17 7v10" />
            </svg>
          </Link>
          <a
            href="#how"
            className="flex items-center gap-2 font-[Barlow] font-medium text-sm transition-opacity hover:opacity-60"
            style={{ color: ink.primary }}
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" style={{ fill: ink.primary }}>
              <path d="M8 5v14l11-7z" />
            </svg>
            了解更多
          </a>
        </motion.div>

        {/* Partners bar */}
        <div className="flex flex-col items-center gap-6" style={{ marginTop: "80px" }}>
          <div
            className="rounded-full px-4 py-2"
            style={{ background: ink.goldDim, border: `1px solid ${ink.goldBorder}` }}
          >
            <span className="font-[Barlow] text-xs" style={{ color: ink.gold }}>
              目前已收录的大唐诗人
            </span>
          </div>
          <div className="flex items-center gap-12 md:gap-16">
            {partners.map((name) => (
              <span
                key={name}
                className="text-2xl md:text-3xl font-[Instrument_Serif] italic transition-opacity hover:opacity-100 cursor-default"
                style={{ color: ink.primary, opacity: 0.6 }}
              >
                {name}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
