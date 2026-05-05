# AI 李白 · 青莲居士

> 与唐代诗仙李白跨越千年的对话 —— 基于 Kimi AI 的历史人物仿真助手

## 技术栈

- **框架**: Next.js 14 (App Router)
- **样式**: Tailwind CSS + 古风自定义主题
- **LLM**: [Kimi API](https://platform.moonshot.ai) · `kimi-k2.5` 模型
- **TTS**: Edge TTS (`edge-tts-universal`) · 微软神经网络语音 `zh-CN-YunxiNeural`

## 功能特性

- 以唐代诗人李白的视角进行对话，文言文 + 古诗风格回复
- 流式输出，打字机效果逐字显示
- 每条回复自动生成语音并播放（男声朗读）
- 每条消息气泡带播放/暂停按钮，可手动重播
- 全局静音/开声切换
- 古风宣纸质感 UI 设计

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 配置 API Key

复制 `.env.local.example` 为 `.env.local`，并填入你的 Kimi API Key：

```bash
cp .env.local.example .env.local
```

然后编辑 `.env.local`：

```
MOONSHOT_API_KEY=your_moonshot_api_key_here
```

> 在 [Kimi 开放平台](https://platform.moonshot.ai/settings/api-keys) 获取 API Key。

### 3. 启动开发服务器

```bash
npm run dev
```

打开 [http://localhost:3000](http://localhost:3000) 即可开始与李白对话。

## 项目结构

```
├── app/
│   ├── layout.tsx           # 全局布局
│   ├── page.tsx             # 主聊天页面
│   ├── globals.css          # 古风样式 + Tailwind
│   └── api/
│       ├── chat/route.ts    # Kimi API 流式代理
│       └── tts/route.ts     # Edge TTS 语音合成
├── components/
│   ├── ChatWindow.tsx       # 聊天窗口
│   ├── MessageBubble.tsx    # 消息气泡（含语音播放）
│   └── ChatInput.tsx        # 输入框
├── lib/
│   └── libai-prompt.ts      # 李白角色 System Prompt
└── .env.local.example       # 环境变量模板
```

## 注意事项

- Edge TTS 使用微软在线服务，需要网络连接，无需额外 API Key
- TTS 音色为 `zh-CN-YunxiNeural`（青年男声），语速稍慢以模拟古风朗诵
- 模型使用 `kimi-k2.5`，支持 256K 上下文，对话历史会随着对话加长而增长

