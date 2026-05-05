"use client";

import BlurText from "./BlurText";

interface FeatureCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
}

function FeatureCard({ icon, title, description }: FeatureCardProps) {
  return (
    <div className="liquid-glass rounded-2xl p-6 flex flex-col gap-4">
      <div className="liquid-glass-strong rounded-full w-10 h-10 flex items-center justify-center text-white">
        {icon}
      </div>
      <div>
        <h4 className="text-white font-[Barlow] font-medium text-base mb-2">{title}</h4>
        <p className="text-white/60 font-[Barlow] font-light text-sm leading-relaxed">{description}</p>
      </div>
    </div>
  );
}

const features = [
  {
    icon: (
      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>
      </svg>
    ),
    title: "即刻响应",
    description: "流式输出，字字即见。无需等待，诗仙的回答如行云流水般涌现。",
  },
  {
    icon: (
      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="10"/><path d="M12 8v4l3 3"/>
      </svg>
    ),
    title: "历史还原",
    description: "深度训练的历史知识库，还原诗人真实的时代背景、人生经历与思想精髓。",
  },
  {
    icon: (
      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4L16.5 3.5z"/>
      </svg>
    ),
    title: "典故注释",
    description: "自动标注诗词引用与历史典故，帮你读懂言外之意，品味深层内涵。",
  },
  {
    icon: (
      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>
      </svg>
    ),
    title: "语音朗诵",
    description: "一键将诗人回复转为语音，古风音色，抑扬顿挫，还原吟诵之美。",
  },
];

export default function FeaturesGrid() {
  return (
    <section className="px-8 lg:px-16 py-24 max-w-7xl mx-auto">
      <div className="flex flex-col items-center text-center mb-14">
        <div className="liquid-glass rounded-full px-3.5 py-1 mb-6">
          <span className="text-white font-[Barlow] text-xs font-medium">为什么选择我们</span>
        </div>
        <h2 className="text-4xl md:text-5xl lg:text-6xl font-[Instrument_Serif] italic text-white tracking-tight leading-[0.9]">
          <BlurText text="差异所在，皆是匠心。" delay={80} animateBy="words" />
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {features.map((f) => (
          <FeatureCard key={f.title} {...f} />
        ))}
      </div>
    </section>
  );
}
