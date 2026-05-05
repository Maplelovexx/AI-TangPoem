"use client";

import { useState } from "react";
import { Message } from "./MessageBubble";

export interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  createdAt: Date;
}

interface SidebarProps {
  conversations: Conversation[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onNew: () => void;
  onDelete: (id: string) => void;
  characterName: string;
  characterTitle: string;
  characterAccent: string;
  onSwitchCharacter: () => void;
}

function formatTime(date: Date) {
  const diff = Date.now() - date.getTime();
  const mins  = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days  = Math.floor(diff / 86400000);
  if (mins < 1)   return "片刻前";
  if (mins < 60)  return `${mins} 分前`;
  if (hours < 24) return `${hours} 时前`;
  return `${days} 日前`;
}

export default function Sidebar({ conversations, activeId, onSelect, onNew, onDelete, characterName, characterTitle, characterAccent, onSwitchCharacter }: SidebarProps) {
  const [hovered, setHovered] = useState<string | null>(null);

  return (
    <aside
      className="flex h-full w-56 shrink-0 flex-col transition-colors duration-300"
      style={{ background: "var(--th-sidebar)", borderRight: "1px solid var(--th-border)" }}
    >
      {/* 品牌 */}
      <div
        className="flex flex-col items-center gap-1 px-4 py-5"
        style={{ borderBottom: "1px solid var(--th-border)" }}
      >
        <span
          className="text-xl tracking-[0.3em]"
          style={{ color: characterAccent, fontFamily: "var(--font-brush)" }}
        >
          {characterName}
        </span>
        <span
          className="text-[10px] tracking-widest"
          style={{ color: "var(--th-text3)", fontFamily: "var(--font-serif)" }}
        >
          {characterTitle}
        </span>
        <button
          onClick={onSwitchCharacter}
          className="mt-2 rounded-lg px-3 py-1 text-[10px] tracking-widest transition-all"
          style={{
            color: "var(--th-text3)",
            border: "1px solid var(--th-divider)",
            fontFamily: "var(--font-serif)",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.color = characterAccent;
            e.currentTarget.style.borderColor = characterAccent;
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.color = "var(--th-text3)";
            e.currentTarget.style.borderColor = "var(--th-divider)";
          }}
        >
          切换诗人
        </button>
      </div>

      {/* 新建对话 */}
      <div className="px-3 pt-4">
        <button
          onClick={onNew}
          className="flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm transition-all"
          style={{
            border: "1px solid var(--th-border-s)",
            color: "var(--th-gold)",
            background: "var(--th-gold-dim)",
            fontFamily: "var(--font-serif)",
          }}
          onMouseEnter={(e) => (e.currentTarget.style.background = "var(--th-surface-h)")}
          onMouseLeave={(e) => (e.currentTarget.style.background = "var(--th-gold-dim)")}
        >
          <svg className="h-3.5 w-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 5v14M5 12h14" />
          </svg>
          创建新聊天
        </button>
      </div>

      {/* 分割线 */}
      <div className="mx-4 mt-4 mb-2" style={{ borderTop: "1px solid var(--th-divider)" }} />

      {/* 对话列表 */}
      <div className="flex-1 overflow-y-auto px-2 pb-2">
        {conversations.length === 0 ? (
          <p
            className="px-3 py-4 text-center text-xs"
            style={{ color: "var(--th-text3)", fontFamily: "var(--font-serif)" }}
          >
            尚无对话记录
          </p>
        ) : (
          <ul className="flex flex-col gap-1">
            {conversations.map((conv) => {
              const isActive = conv.id === activeId;
              const isHover  = hovered === conv.id;
              return (
                <li key={conv.id}>
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => onSelect(conv.id)}
                    onKeyDown={(e) => e.key === "Enter" && onSelect(conv.id)}
                    onMouseEnter={() => setHovered(conv.id)}
                    onMouseLeave={() => setHovered(null)}
                    className="group flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left transition-all"
                    style={{
                      border: isActive ? "1px solid var(--th-border-s)" : "1px solid transparent",
                      background: isActive ? "var(--th-surface-h)" : undefined,
                    }}
                  >
                    <div className="min-w-0 flex-1">
                      <p
                        className="truncate text-[13px] leading-snug"
                        style={{ color: isActive ? "var(--th-gold)" : "var(--th-text2)", fontFamily: "var(--font-serif)" }}
                      >
                        {conv.title}
                      </p>
                      <p
                        className="mt-0.5 text-[10px]"
                        style={{ color: "var(--th-text3)", fontFamily: "var(--font-serif)" }}
                      >
                        {formatTime(conv.createdAt)}
                      </p>
                    </div>

                    {(isHover || isActive) && (
                      <button
                        onClick={(e) => { e.stopPropagation(); onDelete(conv.id); }}
                        className="shrink-0 rounded-md p-0.5 transition-colors"
                        style={{ color: "var(--th-text3)" }}
                        title="删除此对话"
                      >
                        <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M18 6L6 18M6 6l12 12" />
                        </svg>
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* 底部 */}
      <div
        className="px-4 py-3 text-center"
        style={{ borderTop: "1px solid var(--th-divider)" }}
      >
        <p
          className="text-[10px] tracking-widest"
          style={{ color: "var(--th-text3)", fontFamily: "var(--font-serif)" }}
        >
          大唐 · 开元年间
        </p>
      </div>
    </aside>
  );
}
