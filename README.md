# Crypto Flash News Terminal

A high-speed real-time cryptocurrency news aggregator and monitor dashboard. This terminal provides instant updates from major sources like Binance, Tree News, and Whale Alert, with AI-powered sentiment analysis and multi-language translation.

## 🚀 Features

- **Real-time Feed**: Instant news updates via WebSockets.
- **Multi-AI Provider Support**: Choose between Google Gemini, OpenAI (GPT-4o), or Anthropic (Claude 3.5).
- **Intelligent Analysis**: Automatic sentiment analysis (Bullish, Bearish, Neutral) and 1-sentence summaries.
- **Multi-Language Support**: Supports Simplified Chinese, Traditional Chinese, English, Japanese, Korean, French, German, and Spanish.
- **Interactive UI**: A sleek, terminal-style dashboard with system stats, latency monitoring, and source-specific styling.
- **Source Integration**: Pre-configured mock templates for Binance listings, Tree News alerts, and Whale Alert transfers.

## 🛠 Tech Stack

- **Frontend**: React 19, Vite, Tailwind CSS, Lucide React.
- **Backend**: Express (Node.js), WebSocket (ws).
- **AI Integration**: 
  - `@google/genai` (Client-side for Gemini)
  - `openai` (Server-side)
  - `@anthropic-ai/sdk` (Server-side)

## ⚙️ Environment Configuration

The application uses environment variables for AI provider selection and API keys. Copy `.env.example` to `.env` and fill in your details.

### AI Provider Selection
Set `AI_PROVIDER` to one of the following:
- `gemini` (Default)
- `openai`
- `anthropic`

### Configuration Keys
| Variable | Description |
|----------|-------------|
| `GEMINI_API_KEY` | Your Google Gemini API Key |
| `OPENAI_API_KEY` | Your OpenAI API Key |
| `OPENAI_BASE_URL` | Custom OpenAI API endpoint (optional) |
| `ANTHROPIC_API_KEY` | Your Anthropic API Key |
| `ANTHROPIC_BASE_URL` | Custom Anthropic API endpoint (optional) |

## 📦 Installation & Setup

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Configure Environment**:
   Create a `.env` file based on `.env.example`.

3. **Run Development Server**:
   ```bash
   npm run dev
   ```

4. **Build for Production**:
   ```bash
   npm run build
   npm start
   ```

## 📂 Project Structure

- `/server.ts`: Express server handling WebSockets, mock news generation, and AI proxying for OpenAI/Anthropic.
- `/services/aiService.ts`: Core AI logic that routes requests to either client-side Gemini or the backend API.
- `/App.tsx`: Main React dashboard component.
- `/types.ts`: TypeScript definitions for news items, AI responses, and languages.
- `/constants.tsx`: UI constants and code snippets.

## 🛡 Security Note

- **Gemini**: Calls are made directly from the browser using your `GEMINI_API_KEY`.
- **OpenAI/Anthropic**: Calls are proxied through the backend server to keep your API keys hidden from the client.

## 📄 License

MIT
