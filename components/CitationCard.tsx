"use client";

import { useState } from "react";
import { Citation } from "@/app/api/cite/route";

interface CitationCardProps {
  citations: Citation[];
  isLoading: boolean;
}

export default function CitationCard({ citations, isLoading }: CitationCardProps) {
  const [expanded, setExpanded] = useState(true);
  const [openPoemIndex, setOpenPoemIndex] = useState<number | null>(null);
  const [poemTexts, setPoemTexts] = useState<Record<number, string>>({});
  const [loadingPoemIndex, setLoadingPoemIndex] = useState<number | null>(null);

  const togglePoem = async (citation: Citation, index: number) => {
    if (openPoemIndex === index) {
      setOpenPoemIndex(null);
      return;
    }

    setOpenPoemIndex(index);
    if (poemTexts[index] !== undefined) return;

    setLoadingPoemIndex(index);
    try {
      const res = await fetch("/api/poem", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          poem: citation.poem,
          author: citation.author,
          dynasty: citation.dynasty,
        }),
      });
      const data = await res.json();
      setPoemTexts((prev) => ({
        ...prev,
        [index]: typeof data.fullText === "string" ? data.fullText : "",
      }));
    } catch {
      setPoemTexts((prev) => ({ ...prev, [index]: "" }));
    } finally {
      setLoadingPoemIndex(null);
    }
  };

  if (isLoading) {
    return (
      <div
        className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs animate-pulse"
        style={{
          border: "1px solid var(--th-border)",
          color: "var(--th-text2)",
          background: "var(--th-surface)",
          fontFamily: "var(--font-serif)",
        }}
      >
        <svg className="h-3 w-3 animate-spin shrink-0" viewBox="0 0 24 24" fill="none">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
        </svg>
        正在考据诗句出处…
      </div>
    );
  }

  if (!citations || citations.length === 0) return null;

  return (
    <div
      className="w-full overflow-hidden rounded-2xl"
      style={{ border: "1px solid var(--th-border)", background: "var(--th-bubble-a-bg)", backdropFilter: "blur(4px)" }}
    >
      <button
        onClick={() => setExpanded((v) => !v)}
        className="flex w-full items-center justify-between px-4 py-3 text-left transition-colors"
        style={{ fontFamily: "var(--font-serif)" }}
      >
        <div className="flex items-center gap-2.5">
          <span className="text-sm" style={{ color: "var(--th-text2)" }}>📜</span>
          <span className="text-xs tracking-widest" style={{ color: "var(--th-text2)" }}>诗句考据</span>
          <span
            className="rounded-full px-2 py-0.5 text-[9px]"
            style={{ border: "1px solid var(--th-border)", color: "var(--th-text3)" }}
          >
            {citations.length} 处
          </span>
        </div>
        <svg
          className={`h-3.5 w-3.5 transition-transform duration-200 ${expanded ? "rotate-180" : ""}`}
          style={{ color: "var(--th-text3)" }}
          viewBox="0 0 24 24" fill="currentColor"
        >
          <path d="M7 10l5 5 5-5z"/>
        </svg>
      </button>

      {expanded && (
        <div style={{ borderTop: "1px solid var(--th-border)" }}>
          {citations.map((c, i) => (
            <div
              key={i}
              className="flex flex-col gap-2 px-4 py-3"
              style={{ borderTop: i > 0 ? "1px solid var(--th-divider)" : undefined }}
            >
              <button
                type="button"
                onClick={() => void togglePoem(c, i)}
                className="text-left text-sm leading-[1.9] transition-opacity hover:opacity-75"
                style={{ color: "var(--th-text)", fontFamily: "var(--font-serif)" }}
                title={`查看《${c.poem}》全文`}
              >
                <span style={{ color: "var(--th-text3)", marginRight: "4px" }}>「</span>
                {c.line}
                <span style={{ color: "var(--th-text3)", marginLeft: "4px" }}>」</span>
              </button>
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="rounded-lg px-2.5 py-0.5 text-[11px]"
                  style={{ border: "1px solid var(--th-border)", color: "var(--th-gold)", fontFamily: "var(--font-serif)" }}
                >
                  《{c.poem}》
                </span>
                <span className="text-[11px]" style={{ color: "var(--th-text3)", fontFamily: "var(--font-serif)" }}>
                  {c.dynasty} · {c.author}
                </span>
              </div>
              {c.context && (
                <p className="text-[11px] leading-relaxed italic" style={{ color: "var(--th-text3)", fontFamily: "var(--font-serif)" }}>
                  {c.context}
                </p>
              )}
              {openPoemIndex === i && (
                <div
                  className="rounded-xl px-3.5 py-3"
                  style={{ border: "1px solid var(--th-border)", background: "var(--th-surface)", fontFamily: "var(--font-serif)" }}
                >
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm" style={{ color: "var(--th-gold)" }}>《{c.poem}》</p>
                      <p className="text-[11px]" style={{ color: "var(--th-text3)" }}>
                        {c.dynasty} · {c.author}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setOpenPoemIndex(null)}
                      className="rounded-full px-2 py-1 text-[10px] transition-opacity hover:opacity-70"
                      style={{ border: "1px solid var(--th-border)", color: "var(--th-text3)" }}
                    >
                      收起
                    </button>
                  </div>
                  {loadingPoemIndex === i ? (
                    <div className="flex items-center gap-2 text-xs" style={{ color: "var(--th-text3)" }}>
                      <svg className="h-3 w-3 animate-spin shrink-0" viewBox="0 0 24 24" fill="none">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                      </svg>
                      正在查找全诗…
                    </div>
                  ) : poemTexts[i] ? (
                    <p className="whitespace-pre-wrap text-sm leading-[2]" style={{ color: "var(--th-text)" }}>
                      {poemTexts[i]}
                    </p>
                  ) : (
                    <p className="text-xs" style={{ color: "var(--th-text3)" }}>
                      暂无全文，可重新提问获取更多考据。
                    </p>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
