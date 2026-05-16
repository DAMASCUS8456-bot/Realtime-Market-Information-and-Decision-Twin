// =========================================================================
// COUNTRY → INSTRUMENT MAPPING
// All equity/commodity symbols are US-traded ETFs queryable via Finnhub.
// All currency codes are ISO 4217 for the ExchangeRate API.
// =========================================================================

export const COUNTRY_TICKERS = {
  // ── AMERICAS ──────────────────────────────────────────────
  'United States of America': {
    currency: 'USD', // show DXY instead
    instruments: [
      { label: 'S&P 500', symbol: 'SPY', type: 'Index' },
      { label: 'Oil WTI', symbol: 'USO', type: 'Commodity' },
      { label: 'Gold', symbol: 'GLD', type: 'Commodity' },
    ]
  },
  'Brazil': {
    currency: 'BRL',
    instruments: [
      { label: 'MSCI Brazil', symbol: 'EWZ', type: 'Index' },
      { label: 'Soybeans', symbol: 'SOYB', type: 'Commodity' },
    ]
  },
  'Argentina': {
    currency: 'ARS',
    instruments: [
      { label: 'MSCI Argentina', symbol: 'ARGT', type: 'Index' },
      { label: 'Soybeans', symbol: 'SOYB', type: 'Commodity' },
    ]
  },
  'Canada': {
    currency: 'CAD',
    instruments: [
      { label: 'MSCI Canada', symbol: 'EWC', type: 'Index' },
      { label: 'Crude Oil', symbol: 'USO', type: 'Commodity' },
    ]
  },
  'Mexico': {
    currency: 'MXN',
    instruments: [
      { label: 'MSCI Mexico', symbol: 'EWW', type: 'Index' },
      { label: 'Silver', symbol: 'SLV', type: 'Commodity' },
    ]
  },
  'Chile': {
    currency: 'CLP',
    instruments: [
      { label: 'MSCI Chile', symbol: 'ECH', type: 'Index' },
      { label: 'Copper', symbol: 'CPER', type: 'Commodity' },
    ]
  },
  'Colombia': {
    currency: 'COP',
    instruments: [
      { label: 'MSCI Colombia', symbol: 'GXG', type: 'Index' },
      { label: 'Crude Oil', symbol: 'USO', type: 'Commodity' },
    ]
  },
  'Peru': {
    currency: 'PEN',
    instruments: [
      { label: 'MSCI Peru', symbol: 'EPU', type: 'Index' },
      { label: 'Copper', symbol: 'CPER', type: 'Commodity' },
    ]
  },

  // ── EUROPE ────────────────────────────────────────────────
  'United Kingdom': {
    currency: 'GBP',
    instruments: [
      { label: 'MSCI UK', symbol: 'EWU', type: 'Index' },
      { label: 'Brent Crude', symbol: 'BNO', type: 'Commodity' },
    ]
  },
  'Germany': {
    currency: 'EUR',
    instruments: [
      { label: 'MSCI Germany', symbol: 'EWG', type: 'Index' },
    ]
  },
  'France': {
    currency: 'EUR',
    instruments: [
      { label: 'MSCI France', symbol: 'EWQ', type: 'Index' },
    ]
  },
  'Italy': {
    currency: 'EUR',
    instruments: [
      { label: 'MSCI Italy', symbol: 'EWI', type: 'Index' },
    ]
  },
  'Spain': {
    currency: 'EUR',
    instruments: [
      { label: 'MSCI Spain', symbol: 'EWP', type: 'Index' },
    ]
  },
  'Netherlands': {
    currency: 'EUR',
    instruments: [
      { label: 'MSCI Netherlands', symbol: 'EWN', type: 'Index' },
    ]
  },
  'Switzerland': {
    currency: 'CHF',
    instruments: [
      { label: 'MSCI Switzerland', symbol: 'EWL', type: 'Index' },
    ]
  },
  'Sweden': {
    currency: 'SEK',
    instruments: [
      { label: 'MSCI Sweden', symbol: 'EWD', type: 'Index' },
    ]
  },
  'Norway': {
    currency: 'NOK',
    instruments: [
      { label: 'Global X Norway', symbol: 'NORW', type: 'Index' },
      { label: 'Brent Crude', symbol: 'BNO', type: 'Commodity' },
    ]
  },
  'Poland': {
    currency: 'PLN',
    instruments: [
      { label: 'MSCI Poland', symbol: 'EPOL', type: 'Index' },
    ]
  },
  'Turkey': {
    currency: 'TRY',
    instruments: [
      { label: 'MSCI Turkey', symbol: 'TUR', type: 'Index' },
      { label: 'Gold', symbol: 'GLD', type: 'Commodity' },
    ]
  },
  'Russia': {
    currency: 'RUB',
    instruments: [
      { label: 'Natural Gas', symbol: 'UNG', type: 'Commodity' },
      { label: 'Brent Crude', symbol: 'BNO', type: 'Commodity' },
    ]
  },
  'Austria': {
    currency: 'EUR',
    instruments: [
      { label: 'MSCI Austria', symbol: 'EWO', type: 'Index' },
    ]
  },
  'Belgium': {
    currency: 'EUR',
    instruments: [
      { label: 'Eurozone', symbol: 'VGK', type: 'Index' },
    ]
  },
  'Ireland': {
    currency: 'EUR',
    instruments: [
      { label: 'MSCI Ireland', symbol: 'EIRL', type: 'Index' },
    ]
  },
  'Finland': {
    currency: 'EUR',
    instruments: [
      { label: 'Eurozone', symbol: 'VGK', type: 'Index' },
    ]
  },
  'Denmark': {
    currency: 'DKK',
    instruments: [
      { label: 'Eurozone', symbol: 'VGK', type: 'Index' },
    ]
  },
  'Portugal': {
    currency: 'EUR',
    instruments: [
      { label: 'Eurozone', symbol: 'VGK', type: 'Index' },
    ]
  },
  'Greece': {
    currency: 'EUR',
    instruments: [
      { label: 'MSCI Greece', symbol: 'GREK', type: 'Index' },
    ]
  },
  'Romania': {
    currency: 'RON',
    instruments: [
      { label: 'EM Europe', symbol: 'VGK', type: 'Index' },
    ]
  },
  'Ukraine': {
    currency: 'UAH',
    instruments: [
      { label: 'Wheat', symbol: 'WEAT', type: 'Commodity' },
    ]
  },

  // ── ASIA ──────────────────────────────────────────────────
  'Japan': {
    currency: 'JPY',
    instruments: [
      { label: 'MSCI Japan', symbol: 'EWJ', type: 'Index' },
    ]
  },
  'China': {
    currency: 'CNY',
    instruments: [
      { label: 'MSCI China', symbol: 'MCHI', type: 'Index' },
      { label: 'Copper', symbol: 'CPER', type: 'Commodity' },
    ]
  },
  'India': {
    currency: 'INR',
    instruments: [
      { label: 'MSCI India', symbol: 'INDA', type: 'Index' },
      { label: 'Gold', symbol: 'GLD', type: 'Commodity' },
    ]
  },
  'South Korea': {
    currency: 'KRW',
    instruments: [
      { label: 'MSCI S. Korea', symbol: 'EWY', type: 'Index' },
    ]
  },
  'Taiwan': {
    currency: 'TWD',
    instruments: [
      { label: 'MSCI Taiwan', symbol: 'EWT', type: 'Index' },
    ]
  },
  'Indonesia': {
    currency: 'IDR',
    instruments: [
      { label: 'MSCI Indonesia', symbol: 'EIDO', type: 'Index' },
      { label: 'Coal', symbol: 'KOL', type: 'Commodity' },
    ]
  },
  'Malaysia': {
    currency: 'MYR',
    instruments: [
      { label: 'MSCI Malaysia', symbol: 'EWM', type: 'Index' },
    ]
  },
  'Thailand': {
    currency: 'THB',
    instruments: [
      { label: 'MSCI Thailand', symbol: 'THD', type: 'Index' },
    ]
  },
  'Philippines': {
    currency: 'PHP',
    instruments: [
      { label: 'MSCI Philippines', symbol: 'EPHE', type: 'Index' },
    ]
  },
  'Vietnam': {
    currency: 'VND',
    instruments: [
      { label: 'VanEck Vietnam', symbol: 'VNM', type: 'Index' },
      { label: 'Coffee', symbol: 'JO', type: 'Commodity' },
    ]
  },
  'Pakistan': {
    currency: 'PKR',
    instruments: [
      { label: 'MSCI Pakistan', symbol: 'PAK', type: 'Index' },
      { label: 'Cotton', symbol: 'BAL', type: 'Commodity' },
    ]
  },
  'Bangladesh': {
    currency: 'BDT',
    instruments: [
      { label: 'FM Frontier', symbol: 'FM', type: 'Index' },
    ]
  },
  'Sri Lanka': {
    currency: 'LKR',
    instruments: [
      { label: 'FM Frontier', symbol: 'FM', type: 'Index' },
    ]
  },

  // ── MIDDLE EAST ───────────────────────────────────────────
  'Saudi Arabia': {
    currency: 'SAR',
    instruments: [
      { label: 'MSCI Saudi', symbol: 'KSA', type: 'Index' },
      { label: 'Crude Oil', symbol: 'USO', type: 'Commodity' },
    ]
  },
  'United Arab Emirates': {
    currency: 'AED',
    instruments: [
      { label: 'MSCI UAE', symbol: 'UAE', type: 'Index' },
      { label: 'Crude Oil', symbol: 'USO', type: 'Commodity' },
    ]
  },
  'Israel': {
    currency: 'ILS',
    instruments: [
      { label: 'MSCI Israel', symbol: 'EIS', type: 'Index' },
    ]
  },
  'Qatar': {
    currency: 'QAR',
    instruments: [
      { label: 'MSCI Qatar', symbol: 'QAT', type: 'Index' },
      { label: 'Natural Gas', symbol: 'UNG', type: 'Commodity' },
    ]
  },
  'Kuwait': {
    currency: 'KWD',
    instruments: [
      { label: 'Crude Oil', symbol: 'USO', type: 'Commodity' },
    ]
  },
  'Iran': {
    currency: 'IRR',
    instruments: [
      { label: 'Crude Oil', symbol: 'USO', type: 'Commodity' },
    ]
  },
  'Iraq': {
    currency: 'IQD',
    instruments: [
      { label: 'Crude Oil', symbol: 'USO', type: 'Commodity' },
    ]
  },

  // ── AFRICA ────────────────────────────────────────────────
  'South Africa': {
    currency: 'ZAR',
    instruments: [
      { label: 'MSCI S. Africa', symbol: 'EZA', type: 'Index' },
      { label: 'Gold', symbol: 'GLD', type: 'Commodity' },
    ]
  },
  'Nigeria': {
    currency: 'NGN',
    instruments: [
      { label: 'Africa ETF', symbol: 'AFK', type: 'Index' },
      { label: 'Brent Crude', symbol: 'BNO', type: 'Commodity' },
    ]
  },
  'Egypt': {
    currency: 'EGP',
    instruments: [
      { label: 'MSCI Egypt', symbol: 'EGPT', type: 'Index' },
    ]
  },
  'Kenya': {
    currency: 'KES',
    instruments: [
      { label: 'Africa ETF', symbol: 'AFK', type: 'Index' },
      { label: 'Coffee', symbol: 'JO', type: 'Commodity' },
    ]
  },
  'Ghana': {
    currency: 'GHS',
    instruments: [
      { label: 'Africa ETF', symbol: 'AFK', type: 'Index' },
      { label: 'Gold', symbol: 'GLD', type: 'Commodity' },
    ]
  },
  'Angola': {
    currency: 'AOA',
    instruments: [
      { label: 'Brent Crude', symbol: 'BNO', type: 'Commodity' },
    ]
  },
  'Ethiopia': {
    currency: 'ETB',
    instruments: [
      { label: 'Coffee', symbol: 'JO', type: 'Commodity' },
    ]
  },
  'Tanzania': {
    currency: 'TZS',
    instruments: [
      { label: 'Gold', symbol: 'GLD', type: 'Commodity' },
    ]
  },
  'Namibia': {
    currency: 'NAD',
    instruments: [
      { label: 'MSCI S. Africa', symbol: 'EZA', type: 'Index' },
      { label: 'Uranium', symbol: 'URA', type: 'Commodity' },
      { label: 'Gold', symbol: 'GLD', type: 'Commodity' },
    ]
  },
  'Morocco': {
    currency: 'MAD',
    instruments: [
      { label: 'Africa ETF', symbol: 'AFK', type: 'Index' },
    ]
  },
  'Tunisia': {
    currency: 'TND',
    instruments: [
      { label: 'Africa ETF', symbol: 'AFK', type: 'Index' },
    ]
  },
  'Algeria': {
    currency: 'DZD',
    instruments: [
      { label: 'Natural Gas', symbol: 'UNG', type: 'Commodity' },
    ]
  },
  'Libya': {
    currency: 'LYD',
    instruments: [
      { label: 'Crude Oil', symbol: 'USO', type: 'Commodity' },
    ]
  },

  // ── OCEANIA ───────────────────────────────────────────────
  'Australia': {
    currency: 'AUD',
    instruments: [
      { label: 'MSCI Australia', symbol: 'EWA', type: 'Index' },
      { label: 'Gold', symbol: 'GLD', type: 'Commodity' },
    ]
  },
  'New Zealand': {
    currency: 'NZD',
    instruments: [
      { label: 'MSCI Australia', symbol: 'EWA', type: 'Index' },
    ]
  },
};

// =========================================================================
// PROGRAMMATIC FALLBACK GENERATOR
// For any country not in the explicit map above
// =========================================================================

// ISO3 country code → ISO 4217 currency code
const ISO_TO_CURRENCY = {
  'AFG':'AFN','ALB':'ALL','DZA':'DZD','AGO':'AOA','ARG':'ARS','ARM':'AMD',
  'AZE':'AZN','BHR':'BHD','BGD':'BDT','BLR':'BYN','BEN':'XOF','BTN':'BTN',
  'BOL':'BOB','BIH':'BAM','BWA':'BWP','BRA':'BRL','BRN':'BND','BGR':'BGN',
  'BFA':'XOF','BDI':'BIF','KHM':'KHR','CMR':'XAF','CAN':'CAD','CPV':'CVE',
  'CAF':'XAF','TCD':'XAF','CHL':'CLP','CHN':'CNY','COL':'COP','COG':'XAF',
  'COD':'CDF','CRI':'CRC','CIV':'XOF','HRV':'EUR','CUB':'CUP','CYP':'EUR',
  'CZE':'CZK','DNK':'DKK','DJI':'DJF','DOM':'DOP','ECU':'USD','EGY':'EGP',
  'SLV':'USD','GNQ':'XAF','ERI':'ERN','EST':'EUR','SWZ':'SZL','ETH':'ETB',
  'FIN':'EUR','FRA':'EUR','GAB':'XAF','GMB':'GMD','GEO':'GEL','DEU':'EUR',
  'GHA':'GHS','GRC':'EUR','GTM':'GTQ','GIN':'GNF','GNB':'XOF','GUY':'GYD',
  'HTI':'HTG','HND':'HNL','HUN':'HUF','ISL':'ISK','IND':'INR','IDN':'IDR',
  'IRN':'IRR','IRQ':'IQD','IRL':'EUR','ISR':'ILS','ITA':'EUR','JAM':'JMD',
  'JPN':'JPY','JOR':'JOD','KAZ':'KZT','KEN':'KES','KWT':'KWD','KGZ':'KGS',
  'LAO':'LAK','LVA':'EUR','LBN':'LBP','LSO':'LSL','LBR':'LRD','LBY':'LYD',
  'LTU':'EUR','LUX':'EUR','MDG':'MGA','MWI':'MWK','MYS':'MYR','MLI':'XOF',
  'MRT':'MRU','MUS':'MUR','MEX':'MXN','MDA':'MDL','MNG':'MNT','MNE':'EUR',
  'MAR':'MAD','MOZ':'MZN','MMR':'MMK','NAM':'NAD','NPL':'NPR','NLD':'EUR',
  'NZL':'NZD','NIC':'NIO','NER':'XOF','NGA':'NGN','PRK':'KPW','MKD':'MKD',
  'NOR':'NOK','OMN':'OMR','PAK':'PKR','PAN':'PAB','PNG':'PGK','PRY':'PYG',
  'PER':'PEN','PHL':'PHP','POL':'PLN','PRT':'EUR','QAT':'QAR','ROU':'RON',
  'RUS':'RUB','RWA':'RWF','SAU':'SAR','SEN':'XOF','SRB':'RSD','SLE':'SLE',
  'SGP':'SGD','SVK':'EUR','SVN':'EUR','SOM':'SOS','ZAF':'ZAR','KOR':'KRW',
  'SSD':'SSP','ESP':'EUR','LKA':'LKR','SDN':'SDG','SUR':'SRD','SWE':'SEK',
  'CHE':'CHF','SYR':'SYP','TWN':'TWD','TJK':'TJS','TZA':'TZS','THA':'THB',
  'TLS':'USD','TGO':'XOF','TTO':'TTD','TUN':'TND','TUR':'TRY','TKM':'TMT',
  'UGA':'UGX','UKR':'UAH','ARE':'AED','GBR':'GBP','USA':'USD','URY':'UYU',
  'UZB':'UZS','VEN':'VES','VNM':'VND','YEM':'YER','ZMB':'ZMW','ZWE':'ZWL',
};

// Top-export commodity fallback by country name
const EXPORT_COMMODITIES = {
  'Bolivia':     { label: 'Natural Gas', symbol: 'UNG' },
  'Paraguay':    { label: 'Soybeans', symbol: 'SOYB' },
  'Uruguay':     { label: 'Soybeans', symbol: 'SOYB' },
  'Ecuador':     { label: 'Crude Oil', symbol: 'USO' },
  'Venezuela':   { label: 'Crude Oil', symbol: 'USO' },
  'Trinidad and Tobago': { label: 'Natural Gas', symbol: 'UNG' },
  'Jamaica':     { label: 'Gold', symbol: 'GLD' },
  'Zambia':      { label: 'Copper', symbol: 'CPER' },
  'Zimbabwe':    { label: 'Gold', symbol: 'GLD' },
  'Botswana':    { label: 'Gold', symbol: 'GLD' },
  'Mozambique':  { label: 'Coal', symbol: 'KOL' },
  'Uganda':      { label: 'Coffee', symbol: 'JO' },
  'Rwanda':      { label: 'Coffee', symbol: 'JO' },
  'Senegal':     { label: 'Gold', symbol: 'GLD' },
  'Mali':        { label: 'Gold', symbol: 'GLD' },
  'Sudan':       { label: 'Gold', symbol: 'GLD' },
  'Myanmar':     { label: 'Natural Gas', symbol: 'UNG' },
  'Cambodia':    { label: 'Gold', symbol: 'GLD' },
  'Mongolia':    { label: 'Copper', symbol: 'CPER' },
  'Kazakhstan':  { label: 'Crude Oil', symbol: 'USO' },
  'Uzbekistan':  { label: 'Gold', symbol: 'GLD' },
  'Turkmenistan':{ label: 'Natural Gas', symbol: 'UNG' },
  'Azerbaijan':  { label: 'Crude Oil', symbol: 'USO' },
  'Georgia':     { label: 'Copper', symbol: 'CPER' },
  'Oman':        { label: 'Crude Oil', symbol: 'USO' },
  'Bahrain':     { label: 'Crude Oil', symbol: 'USO' },
  'Jordan':      { label: 'Gold', symbol: 'GLD' },
};

/**
 * Returns instrument config for any country. 
 * Uses explicit map first, then builds a programmatic fallback.
 */
export const getCountryTickers = (countryName, countryIso) => {
  // 1. Exact match
  if (COUNTRY_TICKERS[countryName]) {
    return COUNTRY_TICKERS[countryName];
  }

  // 2. Build fallback
  const fallback = { currency: null, instruments: [] };

  // Currency
  if (countryIso && ISO_TO_CURRENCY[countryIso]) {
    fallback.currency = ISO_TO_CURRENCY[countryIso];
  }

  // Commodity from export profile
  const exportCommodity = EXPORT_COMMODITIES[countryName];
  if (exportCommodity) {
    fallback.instruments.push({ ...exportCommodity, type: 'Commodity' });
  }

  // Always add Gold + Oil as universal economic indicators if nothing else
  if (fallback.instruments.length === 0) {
    fallback.instruments.push({ label: 'Gold (Reserve)', symbol: 'GLD', type: 'Commodity' });
    fallback.instruments.push({ label: 'Brent Crude', symbol: 'BNO', type: 'Commodity' });
  }

  // Add Emerging Markets ETF as index proxy
  fallback.instruments.unshift({ label: 'Emerging Markets', symbol: 'EEM', type: 'Index' });

  return fallback;
};
