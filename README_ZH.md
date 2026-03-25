# 加密货币快讯终端 (Crypto Flash News Terminal)

一个高速实时的加密货币新闻聚合与监控仪表盘。该终端提供来自币安 (Binance)、Tree News 和 Whale Alert 等主要来源的即时更新，并结合 AI 驱动的情绪分析和多语言翻译功能。

## 🚀 功能特性

- **实时推送**: 通过 WebSockets 实现新闻的即时更新。
- **多 AI 供应商支持**: 可在 Google Gemini、OpenAI (GPT-4o) 或 Anthropic (Claude 3.5) 之间进行选择。
- **智能分析**: 自动进行情绪分析（看涨、看跌、中性）并提供一句话摘要。
- **多语言支持**: 支持简体中文、繁体中文、英语、日语、韩语、法语、德语和西班牙语。
- **交互式 UI**: 精美的终端风格仪表盘，包含系统状态、延迟监控和特定来源的样式。
- **来源集成**: 预配置了币安上币、Tree News 警报和鲸鱼转账 (Whale Alert) 的模拟模板。

## 🛠 技术栈

- **前端**: React 19, Vite, Tailwind CSS, Lucide React。
- **后端**: Express (Node.js), WebSocket (ws)。
- **AI 集成**: 
  - `@google/genai` (Gemini 客户端调用)
  - `openai` (服务端调用)
  - `@anthropic-ai/sdk` (服务端调用)

## ⚙️ 环境配置

应用程序使用环境变量来选择 AI 供应商和配置 API 密钥。请将 `.env.example` 复制为 `.env` 并填写相关信息。

### AI 供应商选择
将 `AI_PROVIDER` 设置为以下之一：
- `gemini` (默认)
- `openai`
- `anthropic`

### 配置密钥
| 变量名 | 描述 |
|----------|-------------|
| `GEMINI_API_KEY` | 您的 Google Gemini API 密钥 |
| `OPENAI_API_KEY` | 您的 OpenAI API 密钥 |
| `OPENAI_BASE_URL` | 自定义 OpenAI API 端点 (可选) |
| `ANTHROPIC_API_KEY` | 您的 Anthropic API 密钥 |
| `ANTHROPIC_BASE_URL` | 自定义 Anthropic API 端点 (可选) |

## 📦 安装与设置

1. **安装依赖**:
   ```bash
   npm install
   ```

2. **配置环境**:
   根据 `.env.example` 创建 `.env` 文件。

3. **运行开发服务器**:
   ```bash
   npm run dev
   ```

4. **生产环境构建**:
   ```bash
   npm run build
   npm start
   ```

## 📂 项目结构

- `/server.ts`: Express 服务器，处理 WebSockets、模拟新闻生成以及 OpenAI/Anthropic 的 AI 代理。
- `/services/aiService.ts`: 核心 AI 逻辑，根据配置将请求路由至客户端 Gemini 或后端 API。
- `/App.tsx`: React 主仪表盘组件。
- `/types.ts`: 新闻条目、AI 响应和语言的 TypeScript 定义。
- `/constants.tsx`: UI 常量和代码片段。

## 🛡 安全说明

- **Gemini**: 使用您的 `GEMINI_API_KEY` 直接从浏览器进行调用。
- **OpenAI/Anthropic**: 通过后端服务器进行代理调用，以确保您的 API 密钥对客户端隐藏。

## 📄 许可证

MIT
