"use client";

import { useRef, useState, useEffect, KeyboardEvent } from "react";

interface ChatInputProps {
  onSend: (text: string) => void;
  disabled: boolean;
}

type RecordState = "idle" | "listening" | "unsupported";

declare global {
  interface Window {
    SpeechRecognition: typeof SpeechRecognition;
    webkitSpeechRecognition: typeof SpeechRecognition;
  }
}

export default function ChatInput({ onSend, disabled }: ChatInputProps) {
  const [value, setValue] = useState("");
  const [recordState, setRecordState] = useState<RecordState>("idle");
  const [speechHint, setSpeechHint] = useState<string | null>(null);
  // 语音识别中累积的最终文字（与键盘输入 value 分开）
  const [voiceText, setVoiceText] = useState("");
  const [interimText, setInterimText] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  // 用 ref 在 onend 回调中读取最新的 voiceText（避免闭包陈旧值）
  const voiceTextRef = useRef("");

  useEffect(() => {
    const SR = window.SpeechRecognition ?? window.webkitSpeechRecognition;
    if (!SR) setRecordState("unsupported");
  }, []);

  const handleSend = () => {
    const trimmed = value.trim();
    if (!trimmed || disabled) return;
    onSend(trimmed);
    setValue("");
    if (textareaRef.current) textareaRef.current.style.height = "auto";
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  const handleInput = () => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 180)}px`;
  };

  // 取消录音：丢弃已录内容，不发送
  const cancelListening = () => {
    voiceTextRef.current = ""; // 先清空，让 onend 拿到空文字不触发发送
    setVoiceText("");
    setInterimText("");
    recognitionRef.current?.stop();
    recognitionRef.current = null;
    setRecordState("idle");
  };

  // 停止录音并发送：不清空文字，由 onend 读取后发送
  const stopAndSend = () => {
    setInterimText("");
    recognitionRef.current?.stop();
    // onend 会自动触发，读取 voiceTextRef.current 后发送
  };

  const toggleListening = () => {
    if (recordState === "unsupported") return;
    if (recordState === "listening") { stopAndSend(); return; }
    setSpeechHint(null);

    const SR = window.SpeechRecognition ?? window.webkitSpeechRecognition;
    const recognition = new SR();
    recognition.lang = "zh-CN";
    recognition.interimResults = true;
    // 关闭 continuous：说完停顿后自动结束，触发 onend 自动发送
    recognition.continuous = false;

    // 重置语音文字
    voiceTextRef.current = "";
    setVoiceText("");
    setInterimText("");

    recognition.onstart = () => setRecordState("listening");

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let interim = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const t = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          voiceTextRef.current += t;
          setVoiceText(voiceTextRef.current);
          setInterimText("");
        } else {
          interim += t;
        }
      }
      if (interim) setInterimText(interim);
    };

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      // 浏览器语音识别依赖在线服务，network 错误通常不是业务后端问题。
      if (event.error === "network") {
        voiceTextRef.current = "";
        setVoiceText("");
        setInterimText("");
        recognitionRef.current = null;
        setRecordState("unsupported");
        setSpeechHint("当前网络环境无法连接浏览器语音服务，请稍后重试或改用键盘输入。");
        return;
      }
      if (event.error !== "aborted") {
        setSpeechHint(`语音输入不可用（${event.error}），请重试或改用键盘输入。`);
      }
      cancelListening();
    };

    recognition.onend = () => {
      setRecordState("idle");
      setInterimText("");
      const text = voiceTextRef.current.trim();
      voiceTextRef.current = "";
      setVoiceText("");
      // 识别到内容则自动发送
      if (text && !disabled) {
        onSend(text);
      }
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  const isListening   = recordState === "listening";
  const isUnsupported = recordState === "unsupported";
  // 语音时展示语音内容；普通时展示键盘输入内容
  const displayValue  = isListening ? (voiceText + interimText) : value;

  return (
    <div
      className="shrink-0 transition-colors duration-300"
      style={{ borderTop: "1px solid var(--th-border)", background: "var(--th-bg)", fontFamily: "var(--font-serif)" }}
    >
      {/* 语音监听提示 */}
      {isListening && (
        <div
          className="flex items-center gap-2 px-5 py-2"
          style={{ borderBottom: "1px solid var(--th-border)" }}
        >
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full" style={{ background: "var(--th-gold)", opacity: 0.6 }} />
            <span className="relative inline-flex h-2 w-2 rounded-full" style={{ background: "var(--th-gold)" }} />
          </span>
          <span className="text-xs" style={{ color: "var(--th-gold)" }}>
            正在聆听，说完自动发送
            {interimText && <span className="ml-2" style={{ color: "var(--th-text3)" }}>{interimText}</span>}
          </span>
          <button
            onClick={cancelListening}
            className="ml-auto text-xs underline underline-offset-2"
            style={{ color: "var(--th-text2)" }}
          >
            取消
          </button>
        </div>
      )}
      {speechHint && !isListening && (
        <div
          className="px-5 py-2 text-xs"
          style={{ borderBottom: "1px solid var(--th-border)", color: "var(--th-text2)" }}
        >
          {speechHint}
        </div>
      )}

      {/* 输入区 */}
      <div className="mx-auto w-full max-w-3xl px-4 py-4 sm:px-6">
        <div
          className="flex items-end gap-3 rounded-2xl px-4 py-3 transition-all"
          style={{
            border: "1px solid var(--th-input-bd)",
            background: "var(--th-input-bg)",
          }}
        >
          <textarea
            ref={textareaRef}
            value={displayValue}
            onChange={(e) => { if (!isListening) setValue(e.target.value); }}
            onInput={handleInput}
            onKeyDown={handleKeyDown}
            disabled={disabled}
            rows={1}
            placeholder={isListening ? "请开口吟诵，待吾聆听…" : "有何疑问，但说无妨……"}
            className="flex-1 resize-none bg-transparent text-[15px] leading-relaxed focus:outline-none disabled:opacity-50"
            style={{
              minHeight: "28px",
              color: "var(--th-text)",
              fontFamily: "var(--font-serif)",
            }}
            readOnly={isListening}
          />

          <div className="flex shrink-0 items-center gap-2 pb-0.5">
            {!isUnsupported && (
              <button
                onClick={toggleListening}
                disabled={disabled}
                title={isListening ? "停止录音" : "语音输入"}
                className="flex h-9 w-9 items-center justify-center rounded-xl transition-all disabled:opacity-40"
                style={{ color: isListening ? "var(--th-gold)" : "var(--th-text3)", background: isListening ? "var(--th-gold-dim)" : "transparent" }}
              >
                {isListening ? (
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor"><path d="M6 6h12v12H6z"/></svg>
                ) : (
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm-1-9c0-.55.45-1 1-1s1 .45 1 1v6c0 .55-.45 1-1 1s-1-.45-1-1V5zm6 6c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z"/>
                  </svg>
                )}
              </button>
            )}

            <button
              onClick={handleSend}
              disabled={disabled || !value.trim()}
              className="flex h-9 items-center gap-1.5 rounded-xl px-4 text-sm font-medium shadow-md transition-all disabled:opacity-40 disabled:cursor-not-allowed"
              style={{
                background: "var(--th-btn-bg)",
                color: "var(--th-btn-text)",
                fontFamily: "var(--font-serif)",
              }}
            >
              {disabled ? (
                <>
                  <svg className="h-3.5 w-3.5 animate-spin" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                  </svg>
                  <span>思考中</span>
                </>
              ) : (
                <>
                  <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>
                  <span>发送</span>
                </>
              )}
            </button>
          </div>
        </div>

        <p className="mt-2 text-center text-[10px] tracking-widest" style={{ color: "var(--th-text3)", fontFamily: "var(--font-serif)" }}>
          Enter 发送 · Shift+Enter 换行
        </p>
      </div>
    </div>
  );
}
