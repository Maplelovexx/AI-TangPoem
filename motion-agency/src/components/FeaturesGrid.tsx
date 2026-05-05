import { Zap, Palette, BarChart3, Shield } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import BlurText from "./BlurText";

interface FeatureCardProps {
  icon: LucideIcon;
  title: string;
  description: string;
}

function FeatureCard({ icon: Icon, title, description }: FeatureCardProps) {
  return (
    <div className="liquid-glass rounded-2xl p-6 flex flex-col gap-4">
      <div className="liquid-glass-strong rounded-full w-10 h-10 flex items-center justify-center">
        <Icon className="h-4 w-4 text-white" />
      </div>
      <div>
        <h4 className="text-white font-body font-medium text-base mb-2">{title}</h4>
        <p className="text-white/60 font-body font-light text-sm leading-relaxed">
          {description}
        </p>
      </div>
    </div>
  );
}

const features = [
  {
    icon: Zap,
    title: "Days, Not Months",
    description:
      "Concept to launch at a pace that redefines fast. Because waiting isn't a strategy.",
  },
  {
    icon: Palette,
    title: "Obsessively Crafted",
    description:
      "Every detail considered. Every element refined. Design so precise, it feels inevitable.",
  },
  {
    icon: BarChart3,
    title: "Built to Convert",
    description:
      "Layouts informed by data. Decisions backed by performance. Results you can measure.",
  },
  {
    icon: Shield,
    title: "Secure by Default",
    description:
      "Enterprise-grade protection comes standard. SSL, DDoS mitigation, compliance. All included.",
  },
];

export default function FeaturesGrid() {
  return (
    <section className="px-8 lg:px-16 py-24 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col items-center text-center mb-14">
        <div className="liquid-glass rounded-full px-3.5 py-1 mb-6">
          <span className="text-white font-body text-xs font-medium">Why Us</span>
        </div>
        <h2 className="text-4xl md:text-5xl lg:text-6xl font-heading italic text-white tracking-tight leading-[0.9]">
          <BlurText text="The difference is everything." delay={80} animateBy="words" />
        </h2>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {features.map((f) => (
          <FeatureCard key={f.title} {...f} />
        ))}
      </div>
    </section>
  );
}
