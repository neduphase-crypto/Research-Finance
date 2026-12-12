import { finnhub } from './finnhub'
import type { Instrument, MarketProvider } from './types'

// To swap providers, write another adapter that implements MarketProvider and select it here.
export const provider: MarketProvider = finnhub

// Free Finnhub plans cover US-listed symbols, so indices and commodities are shown through ETFs and labelled as ETFs.
export const WATCH: Instrument[] = [
  { symbol: 'SPY', name: 'S&P 500 (SPDR ETF)' },
  { symbol: 'QQQ', name: 'Nasdaq-100 (Invesco ETF)' },
  { symbol: 'DIA', name: 'Dow Jones (SPDR ETF)' },
  { symbol: 'IWM', name: 'Russell 2000 (iShares ETF)' },
  { symbol: 'GLD', name: 'Gold (SPDR Gold Shares ETF)' },
  { symbol: 'USO', name: 'Crude oil (US Oil Fund ETF)' },
  { symbol: 'AAPL', name: 'Apple' },
  { symbol: 'MSFT', name: 'Microsoft' },
  { symbol: 'NVDA', name: 'NVIDIA' },
]

export const NEWS_TABS = [
  { id: 'general', label: 'General markets' },
  { id: 'forex', label: 'Forex' },
  { id: 'merger', label: 'Mergers & corporate' },
  { id: 'crypto', label: 'Crypto' },
]

export const REASONS = {
  'not-configured': 'Market data is not configured yet.',
  'rate-limited': 'The data provider is busy. Please try again shortly.',
  unavailable: 'Market data is temporarily unavailable.',
} as const

export const fmtTime = (iso: string) => iso.slice(0, 16).replace('T', ' ') + ' UTC'
