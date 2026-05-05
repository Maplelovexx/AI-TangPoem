import { ArrowUpRight } from "lucide-react";
import BlurText from "./BlurText";
import feature1 from "../assets/feature-1.gif";
import feature2 from "../assets/feature-2.gif";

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
      {/* Text */}
      <div className="flex-1 flex flex-col items-start gap-6">
        <h3 className="text-3xl md:text-4xl font-heading italic text-white leading-[1] tracking-tight">
          {title}
        </h3>
        <p className="text-white/60 font-body font-light text-sm md:text-base leading-relaxed max-w-md">
          {body}
        </p>
        <button className="liquid-glass-strong rounded-full px-5 py-2.5 flex items-center gap-2 text-white font-body font-medium text-sm hover:opacity-90 transition-opacity">
          {cta}
          <ArrowUpRight className="h-4 w-4" />
        </button>
      </div>

      {/* GIF */}
      <div className="flex-1 w-full">
        <div className="liquid-glass rounded-2xl overflow-hidden">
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
      {/* Header */}
      <div className="flex flex-col items-center text-center mb-20">
        <div className="liquid-glass rounded-full px-3.5 py-1 mb-6">
          <span className="text-white font-body text-xs font-medium">Capabilities</span>
        </div>
        <h2 className="text-4xl md:text-5xl lg:text-6xl font-heading italic text-white tracking-tight leading-[0.9]">
          <BlurText text="Pro features. Zero complexity." delay={80} animateBy="words" />
        </h2>
      </div>

      {/* Rows */}
      <div className="flex flex-col gap-24">
        <FeatureRow
          title="Designed to convert. Built to perform."
          body="Every pixel is intentional. Our AI studies what works across thousands of top sites—then builds yours to outperform them all."
          cta="Learn more"
          gif={feature1}
        />
        <FeatureRow
          title="It gets smarter. Automatically."
          body="Your site evolves on its own. AI monitors every click, scroll, and conversion—then optimizes in real time. No manual updates. Ever."
          cta="See how it works"
          gif={feature2}
          reverse
        />
      </div>
    </section>
  );
}
