"use client";

import HlsVideo from "./HlsVideo";

const HLS_URL = "https://stream.mux.com/NcU3HlHeF7CUL86azTTzpy3Tlb00d6iF3BmCdFslMJYM.m3u8";

const stats = [
  { value: "2", label: "位诗人" },
  { value: "1000+", label: "首诗词" },
  { value: "98%", label: "用户好评" },
  { value: "0", label: "元起步" },
];

export default function Stats() {
  return (
    <section className="relative overflow-hidden py-32 px-8 lg:px-16">
      <HlsVideo
        src={HLS_URL}
        className="absolute inset-0 w-full h-full object-cover z-0"
        style={{ filter: "saturate(0)" }}
      />
      <div
        className="absolute top-0 left-0 right-0 z-[1] pointer-events-none"
        style={{ height: "200px", background: "linear-gradient(to bottom, black, transparent)" }}
      />
      <div
        className="absolute bottom-0 left-0 right-0 z-[1] pointer-events-none"
        style={{ height: "200px", background: "linear-gradient(to top, black, transparent)" }}
      />

      <div className="relative z-10 max-w-5xl mx-auto">
        <div className="liquid-glass rounded-3xl p-12 md:p-16">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-10 md:gap-6">
            {stats.map(({ value, label }) => (
              <div key={label} className="flex flex-col items-center text-center gap-2">
                <span className="text-4xl md:text-5xl lg:text-6xl font-[Instrument_Serif] italic text-white">
                  {value}
                </span>
                <span className="text-white/60 font-[Barlow] font-light text-sm">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
