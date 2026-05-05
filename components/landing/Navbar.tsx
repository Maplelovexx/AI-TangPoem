"use client";

import Link from "next/link";

const navLinks = ["首页"];

const ink = {
  primary:   "#1a0f05",
  secondary: "rgba(26,15,5,0.6)",
  gold:      "#b8892a",
};

export default function Navbar() {
  return (
    <nav className="fixed top-4 left-0 right-0 z-50 px-8 lg:px-16 py-3 flex items-center justify-between">
      {/* Logo — 完全透明，直接叠在视频上 */}
      <div className="flex items-center gap-2">
        <div
          className="h-8 w-8 rounded-full flex items-center justify-center"
          style={{ background: ink.gold }}
        >
          <span className="font-[Instrument_Serif] italic text-sm font-bold" style={{ color: "#fff8ee" }}>诗</span>
        </div>
        <span className="font-[Instrument_Serif] italic text-lg" style={{ color: ink.primary }}>大唐诗苑</span>
      </div>

      {/* Center pill — 透明毛玻璃，自动吸取视频色 */}
      <div
        className="hidden md:flex items-center rounded-full px-1.5 py-1 gap-0.5"
        style={{
          background: "rgba(255,255,255,0.12)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          border: "1px solid rgba(255,255,255,0.2)",
        }}
      >
        {navLinks.map((link) => (
          <a
            key={link}
            href="#"
            className="px-3 py-2 text-sm font-medium font-[Barlow] rounded-full transition-opacity hover:opacity-70"
            style={{ color: ink.secondary }}
          >
            {link}
          </a>
        ))}
        <Link
          href="/chat"
          className="flex items-center gap-1 rounded-full px-3.5 py-1.5 text-sm font-[Barlow] font-medium transition-opacity hover:opacity-85"
          style={{ background: ink.gold, color: "#fff8ee" }}
        >
          开始使用
          <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M7 17L17 7M17 7H7M17 7v10" />
          </svg>
        </Link>
      </div>

      {/* Mobile CTA */}
      <Link
        href="/chat"
        className="md:hidden flex items-center gap-1 rounded-full px-3.5 py-1.5 text-sm font-[Barlow] font-medium"
        style={{ background: ink.gold, color: "#fff8ee" }}
      >
        开始使用
      </Link>
    </nav>
  );
}
