export type Reason = 'not-configured' | 'rate-limited' | 'unavailable'
export type Instrument = { symbol: string; name: string }
export type Quote = { symbol: string; name: string; price: number; change: number; changePercent: number; currency: 'USD'; asOf: string; source: string }
export type NewsItem = { id: string; headline: string; source: string; url: string; category: string; publishedAt: string }
// Every provider adapter returns this shape, so the UI never depends on a specific provider.
export interface MarketProvider {
  id: string
  label: string
  getQuotes(items: Instrument[]): Promise<{ quotes: Quote[]; error?: Reason }>
  getNews(category: string): Promise<{ items: NewsItem[]; error?: Reason }>
}
export type Indicator = { id: string; label: string; value: number; unit: '%'; period: string; frequency: string; source: string }
