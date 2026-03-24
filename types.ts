
export enum NewsSource {
  BINANCE = 'BINANCE',
  TREE_NEWS = 'TREE_NEWS',
  WHALE_ALERT = 'WHALE_ALERT',
  SYSTEM = 'SYSTEM'
}

export enum Sentiment {
  BULLISH = 'BULLISH',
  BEARISH = 'BEARISH',
  NEUTRAL = 'NEUTRAL'
}

export interface RawNewsItem {
  id: string;
  source: string;
  title: string;
  content: string;
  timestamp: number;
  isUrgent: boolean;
}

export interface NewsItem extends RawNewsItem {
  sentiment: Sentiment;
  isAnalyzed: boolean;
  analysisError?: string | null;
}

export interface SystemStats {
  latency: number;
  activeFeeds: number;
  messagesProcessed: number;
}
