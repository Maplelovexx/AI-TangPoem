import { motion } from "motion/react";
import { ArrowUpRight, Play } from "lucide-react";
import BlurText from "./BlurText";

const partners = ["Stripe", "Vercel", "Linear", "Notion", "Figma"];

export default function Hero() {
  return (
    <section className="relative overflow-visible" style={{ height: "1000px" }}>
      {/* Background video */}
      <video
        autoPlay
        loop
        muted
        playsInline
        poster="/images/hero_bg.jpeg"
        className="absolute left-0 w-full h-auto object-contain z-0"
        style={{ top: "20%" }}
      >
        <source
          src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260307_083826_e938b29f-a43a-41ec-a153-3d4730578ab8.mp4"
          type="video/mp4"
        />
      </video>

      {/* Dark overlay */}
      <div className="absolute inset-0 bg-black/5 z-0 pointer-events-none" />

      {/* Bottom gradient fade */}
      <div
        className="absolute bottom-0 left-0 right-0 z-0 pointer-events-none"
        style={{
          height: "300px",
          background: "linear-gradient(to bottom, transparent, black)",
        }}
      />

      {/* Content */}
      <div
        className="relative z-10 flex flex-col items-center text-center px-6"
        style={{ paddingTop: "150px" }}
      >
        {/* Badge */}
        <div className="liquid-glass rounded-full px-1 py-1 flex items-center gap-2 mb-8">
          <span className="bg-white text-black rounded-full px-3 py-1 text-xs font-semibold font-body">
            New
          </span>
          <span className="text-white/80 text-sm font-body pr-2">
            Introducing AI-powered web design.
          </span>
        </div>

        {/* Heading */}
        <h1
          className="text-6xl md:text-7xl lg:text-[5.5rem] font-heading italic text-white leading-[0.85] max-w-2xl tracking-[-4px] mb-6"
        >
          <BlurText
            text="The Website Your Brand Deserves"
            delay={100}
            animateBy="words"
            direction="bottom"
          />
        </h1>

        {/* Subtext */}
        <motion.p
          initial={{ filter: "blur(10px)", opacity: 0, y: 20 }}
          animate={{ filter: "blur(0px)", opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.6, ease: "easeOut" }}
          className="text-sm md:text-base text-white font-body font-light leading-tight max-w-md mb-8"
        >
          Stunning design. Blazing performance. Built by AI, refined by experts.
          This is web design, wildly reimagined.
        </motion.p>

        {/* CTA buttons */}
        <motion.div
          initial={{ filter: "blur(10px)", opacity: 0, y: 20 }}
          animate={{ filter: "blur(0px)", opacity: 1, y: 0 }}
          transition={{ delay: 1.1, duration: 0.6, ease: "easeOut" }}
          className="flex items-center gap-4"
        >
          <button className="liquid-glass-strong rounded-full px-5 py-2.5 flex items-center gap-2 text-white font-body font-medium text-sm hover:opacity-90 transition-opacity">
            Get Started
            <ArrowUpRight className="h-4 w-4" />
          </button>
          <button className="flex items-center gap-2 text-white font-body font-medium text-sm hover:opacity-70 transition-opacity">
            <Play className="h-4 w-4 fill-white" />
            Watch the Film
          </button>
        </motion.div>

        {/* Partners bar */}
        <div className="mt-auto pt-16 pb-8 flex flex-col items-center gap-6" style={{ marginTop: "80px" }}>
          <div className="liquid-glass rounded-full px-4 py-2">
            <span className="text-white/60 font-body text-xs">
              Trusted by the teams behind
            </span>
          </div>
          <div className="flex items-center gap-12 md:gap-16">
            {partners.map((name) => (
              <span
                key={name}
                className="text-2xl md:text-3xl font-heading italic text-white opacity-80 hover:opacity-100 transition-opacity cursor-default"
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
