import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Li Bai · AI",
  description: "与唐代诗仙李白跨越千年的对话 — 基于 Kimi AI 的历史人物仿真助手",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" className="h-full" suppressHydrationWarning>
      <body className="h-full">{children}</body>
    </html>
  );
}
