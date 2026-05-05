"use client";

import Link from "next/link";
import HlsVideo from "./HlsVideo";
import BlurText from "./BlurText";

const HLS_URL = "https://stream.mux.com/8wrHPCX2dC3msyYU9ObwqNdm00u3ViXvOSHUMRYSEe5Q.m3u8";

export default function CtaFooter() {
  return (
    <section className="relative overflow-hidden">
      <HlsVideo
        src={HLS_URL}
        className="absolute inset-0 w-full h-full object-cover z-0"
      />
      <div
        className="absolute top-0 left-0 right-0 z-[1] pointer-events-none"
        style={{ height: "200px", background: "linear-gradient(to bottom, black, transparent)" }}
      />
      <div
        className="absolute bottom-0 left-0 right-0 z-[1] pointer-events-none"
        style={{ height: "200px", background: "linear-gradient(to top, black, transparent)" }}
      />

      <div className="relative z-10 flex flex-col items-center text-center px-8 lg:px-16 pt-40 pb-12">
        <h2 className="text-5xl md:text-6xl lg:text-7xl font-[Instrument_Serif] italic text-white leading-[0.85] max-w-2xl mb-8">
          <BlurText text="与诗仙的对话，从这里开始。" delay={80} animateBy="words" />
        </h2>

        <p className="text-white/70 font-[Barlow] font-light text-sm md:text-base max-w-md mb-10">
          选择李白或杜甫，开启你的专属诗意之旅。
          完全免费，无需注册，即刻出发。
        </p>

        <div className="flex items-center gap-4 flex-wrap justify-center">
          <Link
            href="/chat"
            className="liquid-glass-strong rounded-full px-6 py-3 flex items-center gap-2 text-white font-[Barlow] font-medium text-sm hover:opacity-90 transition-opacity"
          >
            选择诗人
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M7 17L17 7M17 7H7M17 7v10" />
            </svg>
          </Link>
          <Link
            href="/chat"
            className="bg-white text-black rounded-full px-6 py-3 font-[Barlow] font-medium text-sm hover:bg-white/90 transition-colors"
          >
            立即体验
          </Link>
        </div>

        {/* Footer bar */}
        <div className="mt-32 pt-8 border-t border-white/10 w-full flex items-center justify-between flex-wrap gap-4">
          <span className="text-white/40 text-xs font-[Barlow]">
            © 2026 大唐诗苑. All rights reserved.
          </span>
          <div className="flex items-center gap-6">
            {["隐私政策", "使用条款", "联系我们"].map((link) => (
              <a
                key={link}
                href="#"
                className="text-white/40 text-xs font-[Barlow] hover:text-white/70 transition-colors"
              >
                {link}
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
