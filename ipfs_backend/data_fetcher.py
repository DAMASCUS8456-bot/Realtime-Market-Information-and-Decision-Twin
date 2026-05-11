"""
Market Data Fetcher
Pulls data from multiple APIs every 15 minutes
"""

import os
import requests
import yfinance as yf
from datetime import datetime, timedelta
from dotenv import load_dotenv
import logging

load_dotenv()

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class DataFetcher:
    """Fetches market data from various APIs"""
    
    def __init__(self):
        self.alpha_vantage_key = os.getenv('ALPHA_VANTAGE_API_KEY')
        self.marketstack_key = os.getenv('MARKETSTACK_API_KEY')
        self.finnhub_key = os.getenv('FINNHUB_API_KEY')
        self.fred_key = os.getenv('FRED_API_KEY')
        self.bls_key = os.getenv('BLS_API_KEY')
        self.newsapi_key = os.getenv('NEWSAPI_KEY')
        self.exchangerate_key = os.getenv('EXCHANGERATE_API_KEY')
        self.coincap_key = os.getenv('COINCAP_API_KEY')
        
        # Setup session for yfinance to avoid blocks
        self.session = requests.Session()
        self.session.headers.update({
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        })
        
    def fetch_stock_data(self, ticker='SPY'):
        """Fetch US stock market data"""
        try:
            logger.info(f"Fetching stock data for {ticker}...")
            # Try yfinance first
            data = yf.download(ticker, period='5d', progress=False)
            
            if data is None or data.empty:
                logger.warning(f"yfinance failed for {ticker}, trying Alpha Vantage...")
                url = f"https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol={ticker}&apikey={self.alpha_vantage_key}"
                resp = requests.get(url, timeout=10)
                json_data = resp.json().get('Global Quote', {})
                if json_data:
                    return {
                        'ticker': ticker,
                        'timestamp': datetime.now().isoformat(),
                        'price': float(json_data.get('05. price', 0)),
                        'open': float(json_data.get('02. open', 0)),
                        'high': float(json_data.get('03. high', 0)),
                        'low': float(json_data.get('04. low', 0)),
                        'volume': int(json_data.get('06. volume', 0))
                    }
                return None
            
            latest = data.iloc[-1]
            
            # Handle both Series and scalar values
            close = float(latest['Close'].item()) if hasattr(latest['Close'], 'item') else float(latest['Close'])
            open_price = float(latest['Open'].item()) if hasattr(latest['Open'], 'item') else float(latest['Open'])
            high = float(latest['High'].item()) if hasattr(latest['High'], 'item') else float(latest['High'])
            low = float(latest['Low'].item()) if hasattr(latest['Low'], 'item') else float(latest['Low'])
            volume = int(latest['Volume'].item()) if hasattr(latest['Volume'], 'item') else int(latest['Volume'])
            
            return {
                'ticker': ticker,
                'timestamp': datetime.now().isoformat(),
                'price': close,
                'open': open_price,
                'high': high,
                'low': low,
                'volume': volume
            }
        except Exception as e:
            logger.error(f"Error fetching stock data: {str(e)}")
            return None

    def fetch_major_indices(self):
        """Fetch major market indices"""
        try:
            logger.info("Fetching major market indices...")
            indices = {
                '^GSPC': 'S&P 500',
                '^IXIC': 'NASDAQ',
                '^GDAXI': 'DAX',
                '^FTSE': 'FTSE 100',
                '^N225': 'Nikkei 225'
            }
            
            results = {}
            for ticker, name in indices.items():
                try:
                    data = yf.download(ticker, period='5d', progress=False)
                    if data is None or data.empty:
                        continue
                    latest = data.iloc[-1]
                    
                    close = float(latest['Close'].item()) if hasattr(latest['Close'], 'item') else float(latest['Close'])
                    open_price = float(latest['Open'].item()) if hasattr(latest['Open'], 'item') else float(latest['Open'])
                    
                    results[name] = {
                        'ticker': ticker,
                        'price': close,
                        'change': float((close - open_price) / open_price * 100)
                    }
                except Exception as e:
                    logger.warning(f"Could not fetch {name}: {str(e)}")
                    
            return results
        except Exception as e:
            logger.error(f"Error fetching indices: {str(e)}")
            return {}

    def fetch_forex_data(self):
        """Fetch forex data from ExchangeRate API"""
        try:
            logger.info("Fetching forex data...")
            url = f"https://v6.exchangerate-api.com/v6/{self.exchangerate_key}/latest/USD"
            response = requests.get(url, timeout=10)
            response.raise_for_status()
            
            data = response.json()
            if data.get('result') == 'success':
                rates = data.get('conversion_rates', {})
                return {
                    'timestamp': datetime.now().isoformat(),
                    'base': 'USD',
                    'key_rates': {
                        'EUR': rates.get('EUR'),
                        'GBP': rates.get('GBP'),
                        'JPY': rates.get('JPY'),
                        'PKR': rates.get('PKR'),
                        'CNY': rates.get('CNY')
                    }
                }
            return None
        except Exception as e:
            logger.error(f"Error fetching forex data: {str(e)}")
            return None

    def fetch_commodities(self):
        """Fetch commodity prices"""
        try:
            logger.info("Fetching commodity data...")
            commodities = {
                'GC=F': 'Gold',
                'CL=F': 'Oil WTI',
                'BZ=F': 'Brent',
                'ZW=F': 'Wheat'
            }
            
            results = {}
            for ticker, name in commodities.items():
                try:
                    data = yf.download(ticker, period='5d', progress=False)
                    if data is None or data.empty:
                        continue
                    latest = data.iloc[-1]
                    
                    close = float(latest['Close'].item()) if hasattr(latest['Close'], 'item') else float(latest['Close'])
                    open_price = float(latest['Open'].item()) if hasattr(latest['Open'], 'item') else float(latest['Open'])
                    
                    results[name] = {
                        'ticker': ticker,
                        'price': close,
                        'change': float((close - open_price) / open_price * 100)
                    }
                except Exception as e:
                    logger.warning(f"Could not fetch {name}: {str(e)}")
                    
            return results
        except Exception as e:
            logger.error(f"Error fetching commodities: {str(e)}")
            return {}

    def fetch_news(self, query='market economy'):
        """Fetch latest financial news"""
        try:
            logger.info("Fetching financial news...")
            url = 'https://newsapi.org/v2/everything'
            params = {
                'q': query,
                'apiKey': self.newsapi_key,
                'sortBy': 'publishedAt',
                'language': 'en',
                'pageSize': 10
            }
            
            response = requests.get(url, params=params, timeout=10)
            response.raise_for_status()
            
            data = response.json()
            articles = []
            for article in data.get('articles', [])[:5]:  # Top 5 articles
                articles.append({
                    'title': article.get('title'),
                    'description': article.get('description'),
                    'source': article.get('source', {}).get('name'),
                    'published': article.get('publishedAt'),
                    'url': article.get('url')
                })
            
            return {
                'timestamp': datetime.now().isoformat(),
                'articles': articles
            }
        except Exception as e:
            logger.error(f"Error fetching news: {str(e)}")
            return None

    def fetch_crypto_data(self):
        """Fetch crypto sentiment data from CoinCap (with CoinGecko fallback)"""
        try:
            logger.info("Fetching crypto data from CoinCap...")
            url = 'https://api.coincap.io/v2/assets/?limit=10'
            response = requests.get(url, timeout=10)
            response.raise_for_status()
            
            data = response.json()
            cryptos = []
            for asset in data.get('data', []):
                cryptos.append({
                    'name': asset.get('name'),
                    'symbol': asset.get('symbol'),
                    'price': float(asset.get('priceUsd', 0)),
                    'change_24h': float(asset.get('changePercent24Hr', 0))
                })
            
            return {
                'timestamp': datetime.now().isoformat(),
                'top_cryptos': cryptos
            }
        except Exception as e:
            logger.warning(f"CoinCap failed: {str(e)}. Trying CoinGecko...")
            try:
                url = 'https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=10&page=1'
                response = requests.get(url, timeout=10)
                response.raise_for_status()
                data = response.json()
                
                cryptos = []
                for coin in data:
                    cryptos.append({
                        'name': coin.get('name'),
                        'symbol': coin.get('symbol').upper(),
                        'price': float(coin.get('current_price', 0)),
                        'change_24h': float(coin.get('price_change_percentage_24h', 0))
                    })
                return {
                    'timestamp': datetime.now().isoformat(),
                    'top_cryptos': cryptos
                }
            except Exception as e2:
                logger.error(f"Error fetching crypto data from all sources: {str(e2)}")
                return None

    def fetch_economic_data(self):
        """Fetch real economic indicators from World Bank API"""
        try:
            logger.info("Fetching economic indicators from World Bank...")
            countries = {
                'USA': 'US', 'Germany': 'DE', 'France': 'FR', 'UK': 'GB',
                'China': 'CN', 'Japan': 'JP', 'India': 'IN', 'Pakistan': 'PK', 'Brazil': 'BR'
            }
            indicators = {
                'GDP_Growth': 'NY.GDP.MKTP.KD.ZG',
                'Inflation': 'FP.CPI.TOTL.ZG',
                'Unemployment': 'SL.UEM.TOTL.ZS',
                'Interest_Rate': 'FR.INR.LEND',
                'FDI_Inflow': 'BX.KLT.DINV.WD.GD.ZS',
                'Current_Account': 'BN.CAB.XOKA.GD.ZS',
                'Debt_to_GNI': 'DT.DOD.DECT.GN.ZS',
                'Reserves_Months': 'FI.RES.TOTL.MO'
            }
            
            results = {}
            for country_name, code in countries.items():
                country_results = {}
                for ind_name, ind_code in indicators.items():
                    try:
                        # Fetch last 5 years to ensure we get a non-null value
                        url = f"https://api.worldbank.org/v2/country/{code}/indicator/{ind_code}?format=json&per_page=5"
                        resp = requests.get(url, timeout=10)
                        data = resp.json()
                        if len(data) > 1 and data[1]:
                            # Find first non-null value
                            val = next((item.get('value') for item in data[1] if item.get('value') is not None), None)
                            if val is not None:
                                country_results[ind_name] = round(float(val), 2)
                    except Exception as e:
                        logger.debug(f"Error fetching {ind_name} for {country_name}: {e}")
                        continue
                if country_results:
                    results[country_name] = country_results
            
            return {
                'timestamp': datetime.now().isoformat(),
                'countries': results
            }
        except Exception as e:
            logger.error(f"Error fetching economic data: {str(e)}")
            return None

    def fetch_all_data(self):
        """Fetch all market data in one call"""
        try:
            logger.info("=" * 60)
            logger.info("STARTING COMPREHENSIVE DATA FETCH")
            logger.info(f"Timestamp: {datetime.now().isoformat()}")
            logger.info("=" * 60)
            
            market_data = {
                'timestamp': datetime.now().isoformat(),
                'stock_market': self.fetch_stock_data('SPY'),
                'major_indices': self.fetch_major_indices(),
                'forex': self.fetch_forex_data(),
                'commodities': self.fetch_commodities(),
                'news': self.fetch_news(),
                'crypto': self.fetch_crypto_data(),
                'economic': self.fetch_economic_data()
            }
            
            logger.info("Data fetch completed successfully")
            return market_data
            
        except Exception as e:
            logger.error(f"Error in fetch_all_data: {str(e)}")
            return None


if __name__ == "__main__":
    fetcher = DataFetcher()
    data = fetcher.fetch_all_data()
    
    import json
    print("\n" + json.dumps(data, indent=2, default=str))
