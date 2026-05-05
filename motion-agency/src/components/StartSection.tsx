import { ArrowUpRight } from "lucide-react";
import BlurText from "./BlurText";
import { useHlsVideo } from "../hooks/useHlsVideo";

const HLS_URL = "https://stream.mux.com/9JXDljEVWYwWu01PUkAemafDugK89o01BR6zqJ3aS9u00A.m3u8";

export default function StartSection() {
  const videoRef = useHlsVideo(HLS_URL);

  return (
    <section className="relative overflow-hidden" style={{ minHeight: "700px" }}>
      {/* HLS video background */}
      <video
        ref={videoRef}
        autoPlay
        loop
        muted
        playsInline
        className="absolute inset-0 w-full h-full object-cover z-0"
      />

      {/* Top gradient fade */}
      <div
        className="absolute top-0 left-0 right-0 z-[1] pointer-events-none"
        style={{
          height: "200px",
          background: "linear-gradient(to bottom, black, transparent)",
        }}
      />

      {/* Bottom gradient fade */}
      <div
        className="absolute bottom-0 left-0 right-0 z-[1] pointer-events-none"
        style={{
          height: "200px",
          background: "linear-gradient(to top, black, transparent)",
        }}
      />

      {/* Content */}
      <div
        className="relative z-10 flex flex-col items-center text-center px-6 py-32"
        style={{ minHeight: "500px", justifyContent: "center" }}
      >
        <div className="liquid-glass rounded-full px-3.5 py-1 mb-8">
          <span className="text-white font-body text-xs font-medium">How It Works</span>
        </div>

        <h2 className="text-4xl md:text-5xl lg:text-6xl font-heading italic tracking-tight leading-[0.9] text-white mb-6 max-w-xl">
          <BlurText text="You dream it. We ship it." delay={80} animateBy="words" />
        </h2>

        <p className="text-white/60 font-body font-light text-sm md:text-base max-w-md mb-10">
          Share your vision. Our AI handles the rest—wireframes, design, code,
          launch. All in days, not quarters.
        </p>

        <button className="liquid-glass-strong rounded-full px-6 py-3 flex items-center gap-2 text-white font-body font-medium text-sm hover:opacity-90 transition-opacity">
          Get Started
          <ArrowUpRight className="h-4 w-4" />
        </button>
      </div>
    </section>
  );
}
