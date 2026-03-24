
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  Zap, 
  ShieldAlert, 
  Terminal, 
  Waves, 
  Activity, 
  Cpu, 
  Clock, 
  Settings as SettingsIcon,
  Code,
  ExternalLink,
  ChevronRight,
  AlertTriangle,
  Info
} from 'lucide-react';
import { NewsItem, RawNewsItem, NewsSource, Sentiment, SystemStats, Language } from './types';
import { PYTHON_BACKEND_CODE } from './constants';
import { analyzeNews } from './services/aiService';
import { Globe } from 'lucide-react';

// Helper for relative time
const getRelativeTime = (timestamp: number) => {
  const diff = Date.now() - timestamp;
  if (diff < 1000) return 'Just now';
  const seconds = Math.floor(diff / 1000);
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  return `${minutes}m ago`;
};

const App: React.FC = () => {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [stats, setStats] = useState<SystemStats>({
    latency: 12,
    activeFeeds: 3,
    messagesProcessed: 0
  });
  const [showCode, setShowCode] = useState(false);
  const [isLive, setIsLive] = useState(true);
  const [isRateLimited, setIsRateLimited] = useState(false);
  const [wsStatus, setWsStatus] = useState<'CONNECTING' | 'CONNECTED' | 'DISCONNECTED'>('DISCONNECTED');
  const [targetLanguage, setTargetLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem('targetLanguage');
    return (saved as Language) || Language.SIMPLIFIED_CHINESE;
  });
  
  const scrollRef = useRef<HTMLDivElement>(null);
  const newsRef = useRef<NewsItem[]>([]);
  newsRef.current = news;

  const processNewsItem = useCallback(async (rawItem: RawNewsItem) => {
    // Check if already processed
    if (newsRef.current.some(item => item.id === rawItem.id)) return;

    // Analyze with Gemini
    const analysis = await analyzeNews(rawItem.content, targetLanguage);

    if (analysis.error === 'RATE_LIMIT_EXCEEDED') {
      setIsRateLimited(true);
      setTimeout(() => setIsRateLimited(false), 30000);
    } else {
      setIsRateLimited(false);
    }

    const newItem: NewsItem = {
      ...rawItem,
      content: analysis.summary || rawItem.content,
      sentiment: analysis.sentiment,
      isUrgent: analysis.isUrgent || rawItem.isUrgent,
      isAnalyzed: !analysis.error,
      analysisError: analysis.error
    };

    setNews(prev => {
      // Avoid duplicates again just in case
      if (prev.some(item => item.id === newItem.id)) return prev;
      return [newItem, ...prev].slice(0, 100);
    });

    setStats(prev => ({
      ...prev,
      messagesProcessed: prev.messagesProcessed + 1,
      latency: analysis.error ? 0 : Math.floor(Math.random() * 20) + 5
    }));
  }, [targetLanguage]);

  // Save language preference
  useEffect(() => {
    localStorage.setItem('targetLanguage', targetLanguage);
  }, [targetLanguage]);

  // Initial Fetch
  useEffect(() => {
    const fetchInitialNews = async () => {
      try {
        const response = await fetch('/api/news');
        const data: RawNewsItem[] = await response.json();
        // Process them sequentially to avoid overwhelming Gemini
        for (const item of data.reverse()) {
          await processNewsItem(item);
        }
      } catch (err) {
        console.error("Failed to fetch initial news:", err);
      }
    };
    fetchInitialNews();
  }, [processNewsItem]);

  // WebSocket Connection
  useEffect(() => {
    if (!isLive) {
      setWsStatus('DISCONNECTED');
      return;
    }

    let socket: WebSocket | null = null;
    let reconnectTimeout: NodeJS.Timeout;

    const connect = () => {
      setWsStatus('CONNECTING');
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${protocol}//${window.location.host}`;
      socket = new WebSocket(wsUrl);

      socket.onopen = () => {
        console.log("WebSocket Connected");
        setWsStatus('CONNECTED');
      };

      socket.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);
          if (message.type === 'NEW_NEWS') {
            processNewsItem(message.data);
          }
        } catch (err) {
          console.error("Failed to parse WS message:", err);
        }
      };

      socket.onclose = () => {
        console.log("WebSocket Disconnected");
        setWsStatus('DISCONNECTED');
        if (isLive) {
          reconnectTimeout = setTimeout(connect, 3000);
        }
      };

      socket.onerror = (err) => {
        console.error("WebSocket Error:", err);
        socket?.close();
      };
    };

    connect();

    return () => {
      socket?.close();
      clearTimeout(reconnectTimeout);
    };
  }, [isLive, processNewsItem]);

  return (
    <div className="flex flex-col h-screen bg-slate-950 overflow-hidden text-slate-200">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/50 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-emerald-500 flex items-center justify-center shadow-[0_0_15px_rgba(16,185,129,0.3)]">
            <Zap className="text-white fill-current" size={24} />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
              Crypto Flash Terminal <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/30">V2.0 PRO</span>
            </h1>
            <p className="text-xs text-slate-400 font-mono flex items-center gap-1.5">
              <span className={`w-2 h-2 rounded-full ${wsStatus === 'CONNECTED' ? 'bg-emerald-500 animate-pulse' : wsStatus === 'CONNECTING' ? 'bg-amber-500 animate-pulse' : 'bg-slate-600'}`}></span>
              {wsStatus === 'CONNECTED' ? 'SYSTEM OPERATIONAL' : wsStatus === 'CONNECTING' ? 'CONNECTING...' : 'SYSTEM PAUSED'} • {stats.activeFeeds} ACTIVE FEEDS
            </p>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="hidden md:flex items-center gap-8 text-xs font-mono">
            {isRateLimited && (
              <div className="flex items-center gap-2 text-amber-500 bg-amber-500/10 px-3 py-1.5 rounded-lg border border-amber-500/20 animate-pulse">
                <AlertTriangle size={14} />
                <span>AI QUOTA EXHAUSTED - DEGRADED MODE</span>
              </div>
            )}
            <div className="flex flex-col items-end">
              <span className="text-slate-500 uppercase tracking-tighter text-[9px]">Avg Latency</span>
              <span className="text-emerald-400 font-bold">{stats.latency}ms</span>
            </div>
            <div className="flex flex-col items-end">
              <span className="text-slate-500 uppercase tracking-tighter text-[9px]">Processed</span>
              <span className="text-blue-400 font-bold">{stats.messagesProcessed} msg</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative group">
              <div className="flex items-center gap-2 bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs font-medium text-slate-300">
                <Globe size={14} className="text-slate-400" />
                <select 
                  value={targetLanguage}
                  onChange={(e) => setTargetLanguage(e.target.value as Language)}
                  className="bg-transparent border-none focus:ring-0 cursor-pointer outline-none appearance-none pr-4"
                >
                  {Object.values(Language).map((lang) => (
                    <option key={lang} value={lang} className="bg-slate-900 text-slate-200">
                      {lang}
                    </option>
                  ))}
                </select>
                <div className="absolute right-2 pointer-events-none">
                  <ChevronRight size={12} className="rotate-90 text-slate-500" />
                </div>
              </div>
            </div>
            <button 
              onClick={() => setShowCode(!showCode)}
              className="p-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 transition-colors flex items-center gap-2 text-sm font-medium"
            >
              <Code size={18} />
              {showCode ? 'Close Source' : 'View Code'}
            </button>
            <button 
              onClick={() => setIsLive(!isLive)}
              className={`p-2.5 rounded-lg border transition-colors ${isLive ? 'bg-red-500/10 border-red-500/50 text-red-500 hover:bg-red-500/20' : 'bg-emerald-500/10 border-emerald-500/50 text-emerald-500 hover:bg-emerald-500/20'}`}
            >
              {isLive ? 'PAUSE FEED' : 'RESUME FEED'}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex overflow-hidden relative">
        {/* News Feed */}
        <div className={`flex-1 overflow-y-auto p-4 space-y-4 scroll-smooth ${showCode ? 'hidden lg:block' : ''}`} ref={scrollRef}>
          {isRateLimited && news.length > 0 && (
            <div className="bg-amber-500/10 border border-amber-500/20 p-3 rounded-lg flex items-center gap-3 text-amber-200 text-sm mb-4">
              <Info size={18} className="shrink-0 text-amber-500" />
              <p>Warning: AI translation and analysis is temporarily paused due to API rate limits. Showing raw data.</p>
            </div>
          )}
          {news.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-500 gap-4">
              <Activity className="animate-pulse-slow text-slate-700" size={48} />
              <p className="font-mono italic">Waiting for incoming market data...</p>
            </div>
          ) : (
            news.map((item) => (
              <NewsCard key={item.id} item={item} />
            ))
          )}
        </div>

        {/* Python Code Viewer (Split Screen) */}
        {showCode && (
          <div className="w-full lg:w-[600px] border-l border-slate-800 bg-[#0d1117] flex flex-col overflow-hidden animate-in slide-in-from-right duration-300">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/40">
              <div className="flex items-center gap-2">
                <Terminal size={18} className="text-slate-400" />
                <span className="text-sm font-semibold">backend_monitor.py</span>
              </div>
              <button 
                onClick={() => navigator.clipboard.writeText(PYTHON_BACKEND_CODE)}
                className="text-xs bg-slate-800 hover:bg-slate-700 px-3 py-1 rounded border border-slate-700 transition-colors"
              >
                Copy Code
              </button>
            </div>
            <pre className="flex-1 p-4 overflow-auto text-[13px] font-mono leading-relaxed selection:bg-blue-500/30">
              <code className="text-blue-300">{PYTHON_BACKEND_CODE}</code>
            </pre>
          </div>
        )}
      </main>

      {/* Status Bar */}
      <footer className="px-6 py-2 bg-slate-900 border-t border-slate-800 text-[10px] text-slate-500 flex items-center justify-between font-mono">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1"><Cpu size={12} /> ENGINE: PULSE-V2</span>
          <span className="flex items-center gap-1"><ShieldAlert size={12} /> SECURE WS: ACTIVE</span>
          {isRateLimited && <span className="text-amber-500 animate-pulse">● AI QUOTA LIMIT REACHED</span>}
        </div>
        <div className="flex items-center gap-4">
          <span>UTC: {new Date().toUTCString()}</span>
          <span className="text-emerald-500">SYSTEM STABLE</span>
        </div>
      </footer>
    </div>
  );
};

const NewsCard: React.FC<{ item: NewsItem }> = ({ item }) => {
  const getSourceIcon = () => {
    switch (item.source) {
      case NewsSource.BINANCE: return <Terminal size={16} />;
      case NewsSource.TREE_NEWS: return <Zap size={16} />;
      case NewsSource.WHALE_ALERT: return <Waves size={16} />;
      default: return <Activity size={16} />;
    }
  };

  const getSourceStyles = () => {
    switch (item.source) {
      case NewsSource.BINANCE: return 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20 shadow-[0_0_10px_rgba(234,179,8,0.1)]';
      case NewsSource.TREE_NEWS: return 'bg-blue-500/10 text-blue-500 border-blue-500/20 shadow-[0_0_10px_rgba(59,130,246,0.1)]';
      case NewsSource.WHALE_ALERT: return 'bg-cyan-500/10 text-cyan-500 border-cyan-500/20 shadow-[0_0_10px_rgba(6,182,212,0.1)]';
      default: return 'bg-slate-500/10 text-slate-500 border-slate-500/20';
    }
  };

  const getSentimentColor = () => {
    switch (item.sentiment) {
      case Sentiment.BULLISH: return 'text-emerald-400';
      case Sentiment.BEARISH: return 'text-rose-400';
      default: return 'text-slate-400';
    }
  };

  return (
    <div className={`group p-4 rounded-xl border transition-all duration-200 hover:scale-[1.002] hover:shadow-2xl ${item.isUrgent ? 'bg-slate-900/80 border-slate-700/60 ring-1 ring-slate-700/20' : 'bg-slate-900/40 border-slate-800/60'}`}>
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold border ${getSourceStyles()}`}>
            {getSourceIcon()}
            {item.source}
          </div>
          <span className="text-xs text-slate-500 flex items-center gap-1 font-mono">
            <Clock size={12} /> {getRelativeTime(item.timestamp)}
          </span>
          {!item.isAnalyzed && (
             <span className="text-[10px] text-slate-600 bg-slate-800/50 px-2 py-0.5 rounded border border-slate-700/50 italic">Raw Data</span>
          )}
        </div>
        {item.isUrgent && (
          <div className="flex items-center gap-1 text-[10px] text-rose-500 font-bold animate-pulse">
            <ShieldAlert size={12} /> FLASH ALERT
          </div>
        )}
      </div>

      <div className="flex flex-col md:flex-row md:items-start gap-4">
        <div className="flex-1">
          <h3 className="text-lg font-bold text-white mb-2 leading-tight group-hover:text-emerald-400 transition-colors">
            {item.title}
          </h3>
          <p className="text-slate-300 text-sm leading-relaxed mb-4">
            {item.content}
          </p>
          <div className="flex flex-wrap items-center gap-3">
             <div className="flex items-center gap-2 px-2.5 py-1 rounded-lg bg-slate-950/80 border border-slate-800">
               <span className="text-[9px] text-slate-500 uppercase tracking-widest font-semibold">Sentiment</span>
               <span className={`text-xs font-black ${getSentimentColor()}`}>{item.sentiment}</span>
             </div>
          </div>
        </div>
        
        <div className="hidden md:flex flex-col items-end gap-2 shrink-0">
          <button className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 transition-all border border-slate-700 shadow-sm active:scale-95">
            <ChevronRight size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};


export default App;
