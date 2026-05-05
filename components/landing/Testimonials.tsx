"use client";

import BlurText from "./BlurText";

const testimonials = [
  {
    quote: '第一次和「李白」对话，他用《将进酒》的意境回答了我的问题，当场起鸡皮疙瘩。',
    name: '陈晓雨',
    role: '高中语文老师',
  },
  {
    quote: '帮孩子备考古诗词，这个工具太好用了。杜甫亲口解释「烽火连三月」，比任何参考书都生动。',
    name: '刘伟',
    role: '学生家长',
  },
  {
    quote: '我是写作者，用它找灵感。和诗仙聊了一晚上，次日写出了这两年最好的一篇文章。',
    name: '苏墨言',
    role: '自由撰稿人',
  },
];

export default function Testimonials() {
  return (
    <section className="px-8 lg:px-16 py-24 max-w-7xl mx-auto">
      <div className="flex flex-col items-center text-center mb-14">
        <div className="liquid-glass rounded-full px-3.5 py-1 mb-6">
          <span className="text-white font-[Barlow] text-xs font-medium">用户评价</span>
        </div>
        <h2 className="text-4xl md:text-5xl lg:text-6xl font-[Instrument_Serif] italic text-white tracking-tight leading-[0.9]">
          <BlurText text="听听他们怎么说。" delay={80} animateBy="words" />
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {testimonials.map(({ quote, name, role }) => (
          <div key={name} className="liquid-glass rounded-2xl p-8 flex flex-col gap-6">
            <p className="text-white/80 font-[Barlow] font-light text-sm italic leading-relaxed flex-1">
              "{quote}"
            </p>
            <div>
              <p className="text-white font-[Barlow] font-medium text-sm">{name}</p>
              <p className="text-white/50 font-[Barlow] font-light text-xs">{role}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
