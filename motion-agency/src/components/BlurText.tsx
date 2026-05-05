import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";

interface BlurTextProps {
  text: string;
  className?: string;
  delay?: number;
  animateBy?: "words" | "letters";
  direction?: "bottom" | "top";
}

export default function BlurText({
  text,
  className = "",
  delay = 100,
  animateBy = "words",
  direction = "bottom",
}: BlurTextProps) {
  const [inView, setInView] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  const elements = animateBy === "words" ? text.split(" ") : text.split("");
  const yFrom = direction === "bottom" ? 50 : -50;

  return (
    <span ref={ref} className={`inline-block ${className}`}>
      {elements.map((el, i) => (
        <motion.span
          key={i}
          initial={{ filter: "blur(10px)", opacity: 0, y: yFrom }}
          animate={
            inView
              ? { filter: "blur(0px)", opacity: 1, y: 0 }
              : { filter: "blur(10px)", opacity: 0, y: yFrom }
          }
          transition={{
            delay: (i * delay) / 1000,
            duration: 0.7,
            ease: [0.25, 0.4, 0.25, 1],
          }}
          className="inline-block"
          style={{ marginRight: animateBy === "words" ? "0.25em" : undefined }}
        >
          {el}
        </motion.span>
      ))}
    </span>
  );
}
