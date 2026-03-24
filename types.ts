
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

export enum Language {
  SIMPLIFIED_CHINESE = 'Simplified Chinese',
  TRADITIONAL_CHINESE = 'Traditional Chinese',
  ENGLISH = 'English',
  JAPANESE = 'Japanese',
  KOREAN = 'Korean',
  FRENCH = 'French',
  GERMAN = 'German',
  SPANISH = 'Spanish'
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
