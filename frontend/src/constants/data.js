export const TICKER_ITEMS = [
  { label: 'S&P', value: '5,284', change: '+0.4%', positive: true },
  { label: 'NASDAQ', value: '18,421', change: '+0.6%', positive: true },
  { label: 'KSE-100', value: '79,340', change: '−1.2%', positive: false },
  { label: 'DAX', value: '18,092', change: '+0.2%', positive: true },
  { label: 'USD/PKR', value: '278.4', change: '0', positive: null },
];

export const OVERVIEW_METRICS = [
  { label: 'US GDP growth', value: '2.4%', subValue: 'Expansion regime', positive: true },
  { label: 'US CPI Inflation', value: '3.2%', subValue: 'Above 2% target', positive: false },
  { label: 'Pakistan PMI', value: '47.1', subValue: 'Contraction signal', positive: false },
  { label: 'Economies in crisis', value: '3', subValue: '+1 from last cycle', positive: false },
];

export const COMMODITIES_DATA = [
  { name: 'Oil WTI', value: '$82.1', change: '+1.1%', positive: true, sparkline: [78, 80, 85, 82, 81, 83, 82.1] },
  { name: 'Gold', value: '$2,341', change: '+0.5%', positive: true, sparkline: [2300, 2320, 2310, 2330, 2341] },
  { name: 'Natural Gas', value: '$2.84', change: '−1.9%', positive: false, sparkline: [3.1, 3.0, 2.9, 2.85, 2.84] },
  { name: 'Wheat', value: '$5.92', change: '+0.3%', positive: true, sparkline: [5.8, 5.85, 5.9, 5.91, 5.92] },
];

export const MACRO_INDICATORS = [
  { label: 'Fed rate', value: '5.25%' },
  { label: 'ECB rate', value: '4.50%' },
  { label: 'SBP rate', value: '22.0%' },
  { label: 'US Unemployment', value: '3.9%' },
  { label: 'BTC sentiment', value: 'Neutral', isTag: true },
];

export const NEWS_SENTIMENT = [
  { source: 'Reuters', time: '12 min ago', title: '"Fed signals prolonged higher rates..."', sentiment: 'Bearish' },
  { source: 'Bloomberg', time: '38 min ago', title: '"Pakistan IMF tranche approved..."', sentiment: 'Bullish' },
];


export const SHOCKS = [
  {
    id: 'fed_hike',
    label: 'Fed rate hike +75bps',
    cascade: { SP500: -12.4, NASDAQ: -18.1, USDPKR: -8.2, Gold: 4.1, Bonds: 6.2 }
  },
  {
    id: 'china_gdp',
    label: 'China GDP below 4%',
    cascade: { SP500: -8.1, NASDAQ: -10.2, USDPKR: -5.1, Gold: 2.8, Bonds: 3.1 }
  },
  {
    id: 'oil_spike',
    label: 'Oil spike to $140',
    cascade: { SP500: -6.4, NASDAQ: -7.8, USDPKR: -11.2, Gold: 8.4, Bonds: 1.2 }
  },
  {
    id: 'pak_imf',
    label: 'Pakistan IMF tranche delayed',
    cascade: { SP500: -1.1, NASDAQ: -0.9, USDPKR: -22.4, Gold: 0.8, Bonds: 0.4 }
  },
  {
    id: 'bank_fail',
    label: 'US bank failure contagion',
    cascade: { SP500: -15.2, NASDAQ: -19.8, USDPKR: -6.8, Gold: 11.2, Bonds: 9.4 }
  }
];

export const REASONING_STEPS = {
  US: {
    steps: [
      { step: 1, label: 'DATA INGESTION', text: 'Observing US yield curve: 2Y at 4.89%, 10Y at 4.21%. Inversion of -68bps. Historical analog: pre-2008 inversion of -51bps.' },
      { step: 2, label: 'PATTERN MATCH', text: 'Matches 2007 Q3 pre-recession indicators. PMI at 48.9, credit tightening detected in lending data.' },
      { step: 3, label: 'VERDICT', text: 'US recession probability elevated. Timeframe estimate: 9-14 months. Trigger: unemployment crossing 4.5%.' }
    ],
    recession: 72,
    softLanding: 21,
    stagflation: 7,
    pattern: '2007 Q3',
    confidence: 72
  },
  // Keep others or simplify for the demo
};

export const PREDICTIONS = [
  {
    id: 'pred_1',
    type: 'MARKET CRASH',
    text: 'S&P drawdown >20% within 6 months',
    confidence: 72,
    timeframe: '6 mo',
    cid: 'Qm3fXaK...a12c',
    reasoning_chain: 'The 2Y-10Y spread remains deeply inverted at -68 basis points. Historical precedent shows 100% of such inversions preceded US recessions within 18 months.'
  },
  {
    id: 'pred_2',
    type: 'CURRENCY CRISIS',
    text: 'PKR devaluation event in 60 days',
    confidence: 58,
    timeframe: '60 d',
    cid: 'Qm7kbPR...b34d',
    reasoning_chain: 'FX reserves improved but external debt rollover risks on $8B 2025 maturities create significant pressure.'
  },
  {
    id: 'pred_3',
    type: 'COMMODITY CYCLE',
    text: 'Oil above $100 within 90 days',
    confidence: 44,
    timeframe: '90 d',
    cid: 'Qm2xLnQ...c89e',
    reasoning_chain: 'OPEC+ continuing voluntary cuts combined with Middle East escalation risk.'
  },
  {
    id: 'pred_4',
    type: 'INFLATION REGIME',
    text: 'EU stagflation scenario by Q4 2026',
    confidence: 61,
    timeframe: 'Q4',
    cid: 'Qm9pMwT...d55f',
    reasoning_chain: 'Eurozone manufacturing PMI at 49.8 (contraction) while services inflation remains sticky.'
  }
];


export const IPFS_ENTRIES = [
  {
    timestamp: '2026-05-09 14:32',
    type: 'Market crash',
    preview: 'S&P drawdown >20% in 6mo · 72% conf',
    cid: 'Qm3fXaK...a12c',
    verified: true
  },
  {
    timestamp: '2026-05-09 14:17',
    type: 'Inflation',
    preview: 'EU stagflation Q4 2026 · 61% conf',
    cid: 'Qm7kbPR...b34d',
    verified: true
  },
  {
    timestamp: '2026-05-09 14:01',
    type: 'Currency',
    preview: 'PKR devaluation 60 days · 58% conf',
    cid: 'Qm2xLnQ...c89e',
    verified: true
  },
  {
    timestamp: '2026-05-09 13:45',
    type: 'Commodity',
    preview: 'Oil >$100 in 90 days · 44% conf',
    cid: 'Qm9pMwT...d55f',
    verified: true
  }
];


export const BACKTEST_EVENTS = [
  { name: '2008 Financial Crisis', value: '75%', status: 'Pass', meta: '55% min / 65% goal' },
  { name: 'COVID Crash 2020', value: 'Pass', status: 'Pass', meta: '<30d' },
  { name: 'Pakistan IMF 2023', value: 'Direction correct', status: 'Pass', meta: '' },
  { name: 'SVB Collapse 2023', value: 'Within 2 weeks', status: 'Pass', meta: '' },
  { name: 'Turkish Lira 2021', value: 'Direction correct', status: 'Pass', meta: '' },
];

export const LIVE_METRICS = {
  directional_accuracy: 68,
  reasoning_consistency: 91,
  data_freshness: 12,
  ipfs_retrieval: 100,
  paper_trading_pnl: 47200,
  uptime: 99.2
};


export const CONTAGION_NODES = [
  { id: 'US', label: 'USA', x: 150, y: 200, radius: 45, regime: 'peak', gdp: 27000 },
  { id: 'EU', label: 'EU', x: 400, y: 180, radius: 40, regime: 'contraction', gdp: 19000 },
  { id: 'China', label: 'China', x: 600, y: 220, radius: 42, regime: 'contraction', gdp: 17000 },
  { id: 'JP', label: 'Japan', x: 700, y: 150, radius: 28, regime: 'expansion', gdp: 4000 },
  { id: 'IN', label: 'India', x: 550, y: 350, radius: 25, regime: 'expansion', gdp: 3700 },
  { id: 'PK', label: 'Pakistan', x: 480, y: 320, radius: 15, regime: 'crisis', gdp: 400 },
  { id: 'BR', label: 'Brazil', x: 300, y: 420, radius: 20, regime: 'recovery', gdp: 1800 },
  { id: 'MX', label: 'Mexico', x: 200, y: 320, radius: 18, regime: 'expansion', gdp: 1200 }
];

export const CONTAGION_EDGES = [
  { from: 'US', to: 'EU', weight: 0.85, type: 'trade' },
  { from: 'US', to: 'China', weight: 0.82, type: 'trade' },
  { from: 'US', to: 'MX', weight: 0.75, type: 'trade' },
  { from: 'EU', to: 'China', weight: 0.68, type: 'trade' },
  { from: 'China', to: 'JP', weight: 0.72, type: 'supply' },
  { from: 'China', to: 'IN', weight: 0.65, type: 'trade' },
  { from: 'US', to: 'BR', weight: 0.60, type: 'finance' },
  { from: 'EU', to: 'IN', weight: 0.55, type: 'trade' },
  { from: 'US', to: 'IN', weight: 0.62, type: 'tech' },
  { from: 'PK', to: 'US', weight: 0.45, type: 'remit' }
];
