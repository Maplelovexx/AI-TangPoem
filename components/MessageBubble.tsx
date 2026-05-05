"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import CitationCard from "./CitationCard";
import { Citation } from "@/app/api/cite/route";

export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  audioUrl?: string;
  audioSegments?: (string | undefined)[];  // 流式 TTS 分段 blob URLs
  isStreaming?: boolean;
  citations?: Citation[];
  isCiting?: boolean;
  translation?: string;      // 现代白话文翻译
  isTranslating?: boolean;   // 正在翻译中
}

interface MessageBubbleProps {
  message: Message;
  isMuted: boolean;
  character?: "libai" | "dufu";
  onTranslate?: (id: string) => void;
}

const ASSISTANT_META = {
  libai: { name: "李 白", avatar: "/LiBai.jpg", accent: "var(--th-gold)" },
  dufu:  { name: "杜 甫", avatar: "/DuFu.jpg",  accent: "#8db4c8" },
};

export default function MessageBubble({ message, isMuted, character = "libai", onTranslate }: MessageBubbleProps) {
  const isUser = message.role === "user";
  const assistant = ASSISTANT_META[character];
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoadingAudio, setIsLoadingAudio] = useState(false);
  const [showTranslation, setShowTranslation] = useState(false);

  // ── 单音频 ref（手动朗诵 / 完整 TTS 兜底）─────────────────────
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // ── 分段队列 refs（流式 TTS）──────────────────────────────────
  const segAudioRef     = useRef<HTMLAudioElement | null>(null);
  const segNextRef      = useRef(0);       // 下一段要播放的索引
  const isSegActiveRef  = useRef(false);   // 当前是否正在播放某段
  const latestSegsRef   = useRef<(string | undefined)[]>([]);
  const isMutedRef      = useRef(isMuted);
  useEffect(() => { isMutedRef.current = isMuted; }, [isMuted]);

  // 静音时暂停所有音频
  useEffect(() => {
    if (!isMuted) return;
    audioRef.current?.pause();
    segAudioRef.current?.pause();
    isSegActiveRef.current = false;
    setIsPlaying(false);
  }, [isMuted]);

  // ── 稳定的分段播放函数（读 ref，不依赖 stale closure）──────────
  const playSegQueue = useCallback(() => {
    if (isMutedRef.current) return;
    const segs = latestSegsRef.current;
    const idx  = segNextRef.current;
    if (idx >= segs.length || !segs[idx]) {
      isSegActiveRef.current = false;
      setIsPlaying(false);
      return;
    }
    segNextRef.current++;
    const url = segs[idx]!;
    if (segAudioRef.current) segAudioRef.current.pause();
    const audio = new Audio(url);
    segAudioRef.current   = audio;
    isSegActiveRef.current = true;
    setIsPlaying(true);
    audio.onended = playSegQueue;
    audio.onerror = () => { isSegActiveRef.current = false; setIsPlaying(false); };
    audio.play().catch(() => { isSegActiveRef.current = false; setIsPlaying(false); });
  }, []);

  // 新分段到达时自动触发播放
  useEffect(() => {
    const segs = message.audioSegments ?? [];
    latestSegsRef.current = segs;
    if (isMuted || segs.length === 0) return;
    const idx = segNextRef.current;
    if (!isSegActiveRef.current && idx < segs.length && segs[idx]) {
      playSegQueue();
    }
  }, [message.audioSegments, isMuted, playSegQueue]);

  // ── 单音频辅助（兜底）─────────────────────────────────────────
  const playAudio = (url: string) => {
    if (audioRef.current) audioRef.current.pause();
    const audio = new Audio(url);
    audioRef.current = audio;
    audio.onplay  = () => setIsPlaying(true);
    audio.onended = () => setIsPlaying(false);
    audio.onpause = () => setIsPlaying(false);
    audio.onerror = () => setIsPlaying(false);
    audio.play().catch(() => setIsPlaying(false));
  };

  // 旧 audioUrl 自动播放（无分段时兜底）
  useEffect(() => {
    if (message.audioUrl && !isMuted && !message.isStreaming && !message.audioSegments?.some(Boolean)) {
      playAudio(message.audioUrl);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [message.audioUrl]);

  // ── 朗诵按钮逻辑 ──────────────────────────────────────────────
  const hasSegments = message.audioSegments?.some(Boolean) ?? false;

  const handlePlayPause = async () => {
    if (hasSegments) {
      if (isPlaying) {
        segAudioRef.current?.pause();
        isSegActiveRef.current = false;
        setIsPlaying(false);
      } else {
        // 重新从头播放所有分段
        segNextRef.current = 0;
        playSegQueue();
      }
      return;
    }
    // 兜底：无分段时手动触发全文 TTS
    if (isPlaying && audioRef.current) { audioRef.current.pause(); return; }
    if (message.audioUrl) { playAudio(message.audioUrl); return; }
    setIsLoadingAudio(true);
    try {
      const res = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: message.content, character }),
      });
      if (res.ok) playAudio(URL.createObjectURL(await res.blob()));
    } finally {
      setIsLoadingAudio(false);
    }
  };

  return (
    <div className={`mb-7 flex gap-3 message-enter ${isUser ? "flex-row-reverse" : "flex-row"}`}>
      {/* 头像 */}
      {!isUser ? (
        <div
          className="mt-1 h-11 w-11 shrink-0 overflow-hidden rounded-full shadow-lg"
          style={{ border: "2px solid var(--th-border-s)" }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={assistant.avatar} alt={assistant.name} className="h-full w-full object-cover object-top" />
        </div>
      ) : (
        <div
          className="mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-lg"
          style={{ border: "1px solid var(--th-border)", background: "var(--th-surface)", color: "var(--th-text3)", fontFamily: "var(--font-brush)" }}
        >
          客
        </div>
      )}

      <div className={`flex min-w-0 max-w-[82%] flex-col gap-1.5 ${isUser ? "items-end" : "items-start"}`}>
        {/* 角色标签 */}
        <span
          className="px-1 text-xs tracking-widest"
          style={{ color: isUser ? "var(--th-text3)" : assistant.accent, fontFamily: "var(--font-brush)" }}
        >
          {isUser ? "来访者" : assistant.name}
        </span>

        {/* 气泡 */}
        <div
          className="rounded-2xl px-5 py-4 text-[15px] leading-[1.9] shadow-md"
          style={{
            borderRadius: isUser ? "1rem 1rem 0.25rem 1rem" : "1rem 1rem 1rem 0.25rem",
            background: isUser ? "var(--th-bubble-u-bg)" : "var(--th-bubble-a-bg)",
            border: `1px solid ${isUser ? "var(--th-bubble-u-bd)" : "var(--th-bubble-a-bd)"}`,
            color: "var(--th-text)",
            fontFamily: "var(--font-serif)",
            backdropFilter: "blur(4px)",
          }}
        >
          <p className="whitespace-pre-wrap">
            {message.content}
            {message.isStreaming && (
              <span
                className="ml-1 inline-block h-[15px] w-[2px] animate-pulse align-middle"
                style={{ background: "var(--th-gold)" }}
              />
            )}
          </p>

          {!isUser && !message.isStreaming && (
            <div className="mt-3 flex items-center gap-3 pt-3" style={{ borderTop: "1px solid var(--th-border)" }}>
              {/* 朗诵按钮 */}
              <button
                onClick={handlePlayPause}
                disabled={isLoadingAudio}
                className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs transition-all disabled:opacity-40"
                style={{
                  border: "1px solid var(--th-border-s)",
                  color: "var(--th-gold)",
                  background: "var(--th-gold-dim)",
                  fontFamily: "var(--font-serif)",
                }}
              >
                {isLoadingAudio ? (
                  <svg className="h-3 w-3 animate-spin" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                  </svg>
                ) : isPlaying ? (
                  <svg className="h-3 w-3" viewBox="0 0 24 24" fill="currentColor"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>
                ) : (
                  <svg className="h-3 w-3" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
                )}
                <span>{isLoadingAudio ? "生成中…" : isPlaying ? "暂停" : "朗诵"}</span>
              </button>

              {/* 译文按钮 */}
              {onTranslate && (
                <button
                  onClick={() => {
                    setShowTranslation((v) => !v);
                    if (!message.translation && !message.isTranslating) {
                      onTranslate(message.id);
                    }
                  }}
                  className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs transition-all"
                  style={{
                    border: `1px solid ${showTranslation ? "var(--th-border-s)" : "var(--th-border)"}`,
                    color: showTranslation ? "var(--th-text2)" : "var(--th-text3)",
                    background: showTranslation ? "var(--th-surface)" : "transparent",
                    fontFamily: "var(--font-serif)",
                  }}
                >
                  {message.isTranslating ? (
                    <svg className="h-3 w-3 animate-spin" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                    </svg>
                  ) : (
                    <svg className="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M3 5h12M9 3v2m-5.447 8.265a7.001 7.001 0 0 0 1.357 1.609M21 21l-6-6m-2 2.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0z"/>
                    </svg>
                  )}
                  <span>{message.isTranslating ? "翻译中…" : "译"}</span>
                </button>
              )}

              {isPlaying && (
                <span className="flex items-end gap-0.5 h-4">
                  {[0.4, 0.7, 1, 0.7, 0.4].map((s, i) => (
                    <span
                      key={i}
                      className="inline-block w-0.5 animate-bounce rounded-full"
                      style={{ height: `${s * 14}px`, background: "var(--th-gold)", animationDelay: `${i * 0.09}s` }}
                    />
                  ))}
                </span>
              )}
            </div>
          )}

          {/* 白话文译文面板 */}
          {!isUser && showTranslation && (message.translation || message.isTranslating) && (
            <div
              className="mt-3 rounded-xl px-4 py-3"
              style={{
                background: "var(--th-surface)",
                border: "1px solid var(--th-border)",
                fontFamily: "var(--font-serif)",
              }}
            >
              <div className="mb-1.5 flex items-center gap-1.5">
                <span className="text-[10px] tracking-widest" style={{ color: "var(--th-text3)" }}>白话译文</span>
                <span
                  className="rounded-full px-1.5 py-px text-[9px]"
                  style={{ border: "1px solid var(--th-border)", color: "var(--th-text3)" }}
                >
                  现代汉语
                </span>
              </div>
              {message.isTranslating ? (
                <div className="flex items-center gap-2 text-xs" style={{ color: "var(--th-text3)" }}>
                  <svg className="h-3 w-3 animate-spin shrink-0" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                  </svg>
                  正在翻译…
                </div>
              ) : (
                <p
                  className="text-sm leading-[1.9] whitespace-pre-wrap"
                  style={{ color: "var(--th-text2)" }}
                >
                  {message.translation}
                </p>
              )}
            </div>
          )}
        </div>

        {!isUser && (message.isCiting || (message.citations && message.citations.length > 0)) && (
          <CitationCard citations={message.citations ?? []} isLoading={!!message.isCiting} />
        )}
      </div>
    </div>
  );
}
