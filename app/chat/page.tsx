"use client";

import { useState, useCallback, useRef } from "react";
import ChatWindow from "@/components/ChatWindow";
import ChatInput from "@/components/ChatInput";
import Sidebar, { Conversation } from "@/components/Sidebar";
import { Message } from "@/components/MessageBubble";
import CharacterSelect, { Character } from "@/components/CharacterSelect";

let counter = 0;
const genId = () => `${++counter}-${Date.now()}`;

function makeConversation(messages: Message[] = []): Conversation {
  return {
    id: genId(),
    title: "新对话",
    messages,
    createdAt: new Date(),
  };
}

export default function Home() {
  const [character, setCharacter] = useState<Character | null>(null);
  const [conversations, setConversations] = useState<Conversation[]>([
    makeConversation(),
  ]);
  const [activeId, setActiveId] = useState<string>(conversations[0].id);
  const [isLoading, setIsLoading] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const toggleTheme = () => setTheme((t) => (t === "dark" ? "light" : "dark"));

  // 选择角色时重置对话列表
  const handleSelectCharacter = useCallback((c: Character) => {
    const fresh = makeConversation();
    setConversations([fresh]);
    setActiveId(fresh.id);
    setCharacter(c);
  }, []);

  const activeConv = conversations.find((c) => c.id === activeId) ?? conversations[0];
  const activeMessages = activeConv?.messages ?? [];

  const updateMessages = useCallback(
    (id: string, updater: (prev: Message[]) => Message[]) => {
      setConversations((convs) =>
        convs.map((c) =>
          c.id === id ? { ...c, messages: updater(c.messages) } : c
        )
      );
    },
    []
  );

  const setTitle = useCallback((id: string, title: string) => {
    setConversations((convs) =>
      convs.map((c) => (c.id === id ? { ...c, title } : c))
    );
  }, []);

  // ── 翻译 ───────────────────────────────────────────────────────────
  const UNCLEAR_PATTERNS = /看不懂|不懂|什么意思|啥意思|能解释|解释一下|翻译|白话|说人话|听不明白|不明白/;

  const triggerTranslate = useCallback(async (msgId: string, convId: string) => {
    const conv = conversations.find((c) => c.id === convId);
    const msg  = conv?.messages.find((m) => m.id === msgId);
    if (!msg || msg.translation || msg.isTranslating) return;

    updateMessages(convId, (prev) =>
      prev.map((m) => m.id === msgId ? { ...m, isTranslating: true } : m)
    );

    try {
      const res  = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: msg.content }),
      });
      const data = await res.json();
      updateMessages(convId, (prev) =>
        prev.map((m) =>
          m.id === msgId
            ? { ...m, isTranslating: false, translation: data.translation ?? "" }
            : m
        )
      );
    } catch {
      updateMessages(convId, (prev) =>
        prev.map((m) => m.id === msgId ? { ...m, isTranslating: false } : m)
      );
    }
  }, [conversations, updateMessages]);

  const handleTranslate = useCallback((msgId: string) => {
    triggerTranslate(msgId, activeId);
  }, [triggerTranslate, activeId]);
  // ───────────────────────────────────────────────────────────────────

  const fetchTTS = useCallback(async (text: string, speaker: Character): Promise<string | undefined> => {
    try {
      const res = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, character: speaker }),
      });
      if (!res.ok) return undefined;
      const blob = await res.blob();
      return URL.createObjectURL(blob);
    } catch {
      return undefined;
    }
  }, []);

  const sendMessage = useCallback(
    async (userText: string) => {
      if (isLoading) return;

      const convId = activeId;
      const userMsgId = `msg-${genId()}`;
      const assistantMsgId = `msg-${genId()}`;

      // 检测用户是否表达不理解 → 自动翻译上一条助手消息
      if (UNCLEAR_PATTERNS.test(userText)) {
        const lastAssistant = [...activeMessages].reverse().find((m) => m.role === "assistant");
        if (lastAssistant && !lastAssistant.translation && !lastAssistant.isTranslating) {
          void triggerTranslate(lastAssistant.id, convId);
        }
      }

      const userMsg: Message = { id: userMsgId, role: "user", content: userText };
      const assistantMsg: Message = {
        id: assistantMsgId,
        role: "assistant",
        content: "",
        isStreaming: true,
      };

      updateMessages(convId, (prev) => [...prev, userMsg, assistantMsg]);
      setIsLoading(true);

      // Use first user message as conversation title
      setConversations((convs) =>
        convs.map((c) => {
          if (c.id !== convId) return c;
          const isFirst = c.messages.length === 0;
          return isFirst
            ? { ...c, title: userText.slice(0, 40) || "新对话" }
            : c;
        })
      );

      const history = [
        ...activeMessages.map((m) => ({ role: m.role, content: m.content })),
        { role: "user" as const, content: userText },
      ];

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messages: history, character }),
        });

        if (!res.ok || !res.body) {
          let errText = "请求失败，请稍后重试";
          try {
            const errJson = await res.json();
            if (typeof errJson?.error === "string" && errJson.error) {
              errText = errJson.error;
            }
          } catch { /* keep fallback */ }
          updateMessages(convId, (prev) =>
            prev.map((m) =>
              m.id === assistantMsgId
                ? { ...m, content: `Error: ${errText}`, isStreaming: false }
                : m
            )
          );
          return;
        }

        // ── 流式 TTS 分段设置 ──────────────────────────────────────
        const MAX_TTS_SEGS = 5;
        let ttsBuffer = "";
        let ttsSegCount = 0;

        const extractFirstSentence = (text: string): { sentence: string; rest: string } | null => {
          const MIN_LEN = 25;
          for (let i = MIN_LEN; i < text.length; i++) {
            if (/[。！？\n]/.test(text[i])) {
              const s = text.slice(0, i + 1).trim();
              if (s.length >= MIN_LEN) return { sentence: s, rest: text.slice(i + 1) };
            }
          }
          return null;
        };

        const dispatchTtsSeg = (segText: string, segIdx: number): void => {
          void fetchTTS(segText, character!).then(url => {
            if (!url) return;
            updateMessages(convId, msgs => msgs.map(m => {
              if (m.id !== assistantMsgId) return m;
              const segs: (string | undefined)[] = [...(m.audioSegments ?? [])];
              while (segs.length <= segIdx) segs.push(undefined);
              segs[segIdx] = url;
              return { ...m, audioSegments: segs };
            }));
          });
        };
        // ───────────────────────────────────────────────────────────

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let fullContent = "";
        let buffer = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";

          for (const line of lines) {
            if (!line.startsWith("data: ")) continue;
            const data = line.slice(6).trim();
            if (data === "[DONE]") continue;
            try {
              const json = JSON.parse(data);
              const delta = json.choices?.[0]?.delta?.content;
              if (delta) {
                fullContent += delta;
                updateMessages(convId, (prev) =>
                  prev.map((m) =>
                    m.id === assistantMsgId
                      ? { ...m, content: fullContent }
                      : m
                  )
                );
                // 流式 TTS：每凑够一个句子就立即触发
                if (!isMuted && ttsSegCount < MAX_TTS_SEGS) {
                  ttsBuffer += delta;
                  const ex = extractFirstSentence(ttsBuffer);
                  if (ex) {
                    dispatchTtsSeg(ex.sentence, ttsSegCount++);
                    ttsBuffer = ex.rest;
                  }
                }
              }
            } catch { /* skip malformed */ }
          }
        }

        // 流式结束后冲刷剩余 TTS 缓冲
        if (!isMuted && ttsSegCount < MAX_TTS_SEGS && ttsBuffer.trim().length > 10) {
          dispatchTtsSeg(ttsBuffer.trim(), ttsSegCount++);
        }

        updateMessages(convId, (prev) =>
          prev.map((m) =>
            m.id === assistantMsgId
              ? { ...m, isStreaming: false, isCiting: true }
              : m
          )
        );

        if (fullContent) {
          // TTS 已在流式期间分段并发触发，此处只等待 cite
          const citeRes = await fetch("/api/cite", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ text: fullContent }),
          })
            .then((r) => r.json())
            .catch(() => ({ citations: [] }));

          updateMessages(convId, (prev) =>
            prev.map((m) =>
              m.id === assistantMsgId
                ? {
                    ...m,
                    isCiting: false,
                    citations: citeRes.citations ?? [],
                  }
                : m
            )
          );
        }
      } catch (err) {
        const errMsg = err instanceof Error ? err.message : "Unknown error";
        updateMessages(convId, (prev) =>
          prev.map((m) =>
            m.id === assistantMsgId
              ? { ...m, content: `Network error: ${errMsg}`, isStreaming: false }
              : m
          )
        );
      } finally {
        setIsLoading(false);
      }
    },
    [isLoading, activeId, activeMessages, isMuted, fetchTTS, updateMessages, character]
  );

  const handleNew = useCallback(() => {
    const conv = makeConversation();
    setConversations((prev) => [conv, ...prev]);
    setActiveId(conv.id);
  }, []);

  const handleDelete = useCallback(
    (id: string) => {
      setConversations((prev) => {
        const next = prev.filter((c) => c.id !== id);
        if (next.length === 0) {
          const fresh = makeConversation();
          setActiveId(fresh.id);
          return [fresh];
        }
        if (id === activeId) {
          setActiveId(next[0].id);
        }
        return next;
      });
    },
    [activeId]
  );

  if (!character) {
    return <CharacterSelect onSelect={handleSelectCharacter} />;
  }

  const charInfo = {
    libai: { name: "李 白", title: "诗仙", accent: "#c9a96e" },
    dufu:  { name: "杜 甫", title: "诗圣", accent: "#8db4c8" },
  }[character];

  return (
    <div data-theme={theme} className="flex h-screen overflow-hidden" style={{ background: "var(--th-bg)", color: "var(--th-text)" }}>
      {/* Left sidebar */}
      <Sidebar
        conversations={conversations}
        activeId={activeId}
        onSelect={setActiveId}
        onNew={handleNew}
        onDelete={handleDelete}
        characterName={charInfo.name}
        characterTitle={charInfo.title}
        characterAccent={charInfo.accent}
        onSwitchCharacter={() => setCharacter(null)}
      />

      {/* Main chat area */}
      <div
        className="flex flex-1 flex-col min-w-0 relative"
        style={{
          backgroundImage: "url('/bg2.jpg')",
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
        }}
      >
        {/* 半透明遮罩，保证内容可读性 */}
        <div
          className="pointer-events-none absolute inset-0 z-0"
          style={{ background: "var(--th-bg-overlay)" }}
        />
        {/* Top bar */}
        <header
          className="relative z-10 flex shrink-0 items-center justify-between px-6 py-3"
          style={{ borderBottom: "1px solid var(--th-border)", background: "var(--th-bg-overlay)", fontFamily: "var(--font-serif)" }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <span
              className="shrink-0 text-xs tracking-widest"
              style={{ color: charInfo.accent, fontFamily: "var(--font-brush)" }}
            >
              {charInfo.name}
            </span>
            <span className="shrink-0 text-xs" style={{ color: "var(--th-text3)" }}>·</span>
            <span
              className="truncate text-sm max-w-[360px]"
              style={{ color: "var(--th-text2)", fontFamily: "var(--font-brush)" }}
              title={activeConv?.title}
            >
              {activeConv?.title ?? "—"}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {isLoading && (
              <span className="text-xs" style={{ color: "var(--th-text3)", fontFamily: "var(--font-brush)" }}>
                思考中…
              </span>
            )}
            {/* 主题切换 */}
            <button
              onClick={toggleTheme}
              className="flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs transition-all"
              style={{ borderColor: "var(--th-border)", color: "var(--th-text2)", background: "var(--th-surface)" }}
              title={theme === "dark" ? "切换浅色" : "切换深色"}
            >
              {theme === "dark" ? (
                <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 3a9 9 0 100 18 9 9 0 000-18zM12 7a5 5 0 110 10A5 5 0 0112 7z"/>
                  <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" stroke="currentColor" strokeWidth="1.5" fill="none"/>
                </svg>
              ) : (
                <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M21 12.79A9 9 0 1111.21 3a7 7 0 009.79 9.79z"/>
                </svg>
              )}
              <span style={{ fontFamily: "var(--font-serif)" }}>{theme === "dark" ? "浅色" : "深色"}</span>
            </button>
            {/* 静音 */}
            <button
              onClick={() => setIsMuted((v) => !v)}
              className="rounded-lg border px-3 py-1.5 text-xs transition-all"
              style={{ borderColor: "var(--th-border)", color: "var(--th-text2)", background: "var(--th-surface)", fontFamily: "var(--font-serif)" }}
              title={isMuted ? "开启声音" : "静音"}
            >
              {isMuted ? "声音：关" : "声音：开"}
            </button>
          </div>
        </header>

        {/* Messages */}
        <div className="relative z-10 flex flex-1 flex-col min-h-0">
          <ChatWindow messages={activeMessages} isMuted={isMuted} character={character} onTranslate={handleTranslate} onAskQuestion={sendMessage} />
        </div>

        {/* Input */}
        <div className="relative z-10">
          <ChatInput onSend={sendMessage} disabled={isLoading} />
        </div>
      </div>
    </div>
  );
}
