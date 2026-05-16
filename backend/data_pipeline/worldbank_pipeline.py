"""
RMIDT Data Fetcher - Real-time Economic Data Pipeline
Fetches from multiple sources and stores in PostgreSQL
Runs every 15 minutes via scheduler
"""

import os
import sys
import json
import logging
from datetime import datetime, timedelta
from dotenv import load_dotenv
import psycopg2
from psycopg2.extras import execute_values
import yfinance as yf
import requests
from textblob import TextBlob

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler('data_fetcher.log'),
        logging.StreamHandler(sys.stdout)
    ]
)
logger = logging.getLogger(__name__)

# Load environment variables
load_dotenv()

# Database connection
DATABASE_URL = os.getenv('DATABASE_URL', 'postgresql://user:password@localhost:5432/rmidt_db')
FRED_API_KEY = os.getenv('FRED_API_KEY')
EXCHANGERATE_API_KEY = os.getenv('EXCHANGERATE_API_KEY')
NEWSDATA_API_KEY = os.getenv('NEWSDATA_API_KEY')
FINNHUB_API_KEY = os.getenv('FINNHUB_API_KEY')
ALPHA_VANTAGE_API_KEY = os.getenv('ALPHA_VANTAGE_API_KEY')

# Statistics tracker
stats = {
    'market_data': 0,
    'macro_data': 0,
    'forex_data': 0,
    'news_data': 0,
    'crypto_data': 0,
    'errors': []
}


class DataFetcher:
    """Wrapper class for data fetching functions"""
    
    def __init__(self):
        create_tables()

    def fetch_all_data(self):
        """Fetch all data and return a combined dictionary"""
        try:
            # 1. Run all fetchers to update the DB
            run_all_fetchers()
            
            # 2. Try to get the latest combined data from the DB
            db_data = get_dashboard_data_from_db()
            if db_data:
                return db_data
                
            # 3. Last resort fallback
            return get_live_data_no_db()
        except Exception as e:
            logger.error(f"Error in fetch_all_data: {e}")
            return get_live_data_no_db()


def get_db_connection():
    """Create PostgreSQL connection"""
    try:
        conn = psycopg2.connect(DATABASE_URL)
        return conn
    except Exception as e:
        logger.error(f"Database connection error: {e}")
        return None


def create_tables():
    """Create tables if they don't exist"""
    conn = get_db_connection()
    if not conn:
        logger.error("Cannot create tables - no database connection")
        return False

    try:
        cursor = conn.cursor()

        # Market Data table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS market_data (
                id SERIAL PRIMARY KEY,
                symbol VARCHAR(50) NOT NULL,
                price DECIMAL(15, 4),
                change_pct DECIMAL(10, 4),
                volume BIGINT,
                timestamp TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                UNIQUE(symbol, timestamp)
            )
        """)

        # Macro Data table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS macro_data (
                id SERIAL PRIMARY KEY,
                series_id VARCHAR(50) NOT NULL,
                series_name VARCHAR(200),
                value DECIMAL(15, 4),
                frequency VARCHAR(20),
                timestamp TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                UNIQUE(series_id, timestamp)
            )
        """)

        # Forex Data table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS forex_data (
                id SERIAL PRIMARY KEY,
                pair VARCHAR(10) NOT NULL,
                rate DECIMAL(15, 6),
                base_currency VARCHAR(3),
                timestamp TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                UNIQUE(pair, timestamp)
            )
        """)

        # News Data table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS news_data (
                id SERIAL PRIMARY KEY,
                title VARCHAR(500),
                source VARCHAR(200),
                sentiment_score DECIMAL(5, 2),
                sentiment_label VARCHAR(20),
                url TEXT,
                published_at TIMESTAMP,
                category VARCHAR(50),
                timestamp TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                UNIQUE(title, published_at)
            )
        """)

        # Crypto Data table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS crypto_data (
                id SERIAL PRIMARY KEY,
                coin VARCHAR(50) NOT NULL,
                price_usd DECIMAL(15, 2),
                market_cap BIGINT,
                change_24h DECIMAL(10, 4),
                timestamp TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                UNIQUE(coin, timestamp)
            )
        """)

        # Create indexes for better query performance
        cursor.execute("CREATE INDEX IF NOT EXISTS idx_market_data_symbol ON market_data(symbol)")
        cursor.execute("CREATE INDEX IF NOT EXISTS idx_market_data_timestamp ON market_data(timestamp)")
        cursor.execute("CREATE INDEX IF NOT EXISTS idx_macro_data_series ON macro_data(series_id)")
        cursor.execute("CREATE INDEX IF NOT EXISTS idx_forex_pair ON forex_data(pair)")
        cursor.execute("CREATE INDEX IF NOT EXISTS idx_news_published ON news_data(published_at)")
        cursor.execute("CREATE INDEX IF NOT EXISTS idx_crypto_coin ON crypto_data(coin)")

        conn.commit()
        logger.info(" Database tables created/verified")
        return True

    except Exception as e:
        logger.error(f"Error creating tables: {e}")
        return False
    finally:
        cursor.close()
        conn.close()


def upsert_market_data(data_list):
    """Upsert market data into PostgreSQL"""
    if not data_list:
        return 0

    conn = get_db_connection()
    if not conn:
        return 0

    try:
        cursor = conn.cursor()

        # Data format: (symbol, price, change_pct, volume, timestamp)
        query = """
            INSERT INTO market_data (symbol, price, change_pct, volume, timestamp)
            VALUES %s
            ON CONFLICT (symbol, timestamp) DO UPDATE SET
                price = EXCLUDED.price,
                change_pct = EXCLUDED.change_pct,
                volume = EXCLUDED.volume
        """

        execute_values(cursor, query, data_list, template=None, fetch=False)
        conn.commit()
        logger.info(f" Inserted {len(data_list)} market data records")
        return len(data_list)

    except Exception as e:
        logger.error(f"Error inserting market data: {e}")
        stats['errors'].append(f"Market data: {str(e)}")
        return 0
    finally:
        cursor.close()
        conn.close()


def upsert_macro_data(data_list):
    """Upsert macro data into PostgreSQL"""
    if not data_list:
        return 0

    conn = get_db_connection()
    if not conn:
        return 0

    try:
        cursor = conn.cursor()

        query = """
            INSERT INTO macro_data (series_id, series_name, value, frequency, timestamp)
            VALUES %s
            ON CONFLICT (series_id, timestamp) DO UPDATE SET
                value = EXCLUDED.value
        """

        execute_values(cursor, query, data_list, template=None, fetch=False)
        conn.commit()
        logger.info(f" Inserted {len(data_list)} macro data records")
        return len(data_list)

    except Exception as e:
        logger.error(f"Error inserting macro data: {e}")
        stats['errors'].append(f"Macro data: {str(e)}")
        return 0
    finally:
        cursor.close()
        conn.close()


def upsert_forex_data(data_list):
    """Upsert forex data into PostgreSQL"""
    if not data_list:
        return 0

    conn = get_db_connection()
    if not conn:
        return 0

    try:
        cursor = conn.cursor()

        query = """
            INSERT INTO forex_data (pair, rate, base_currency, timestamp)
            VALUES %s
            ON CONFLICT (pair, timestamp) DO UPDATE SET
                rate = EXCLUDED.rate
        """

        execute_values(cursor, query, data_list, template=None, fetch=False)
        conn.commit()
        logger.info(f" Inserted {len(data_list)} forex data records")
        return len(data_list)

    except Exception as e:
        logger.error(f"Error inserting forex data: {e}")
        stats['errors'].append(f"Forex data: {str(e)}")
        return 0
    finally:
        cursor.close()
        conn.close()


def upsert_news_data(data_list):
    """Upsert news data into PostgreSQL"""
    if not data_list:
        return 0

    conn = get_db_connection()
    if not conn:
        return 0

    try:
        cursor = conn.cursor()

        query = """
            INSERT INTO news_data (title, source, sentiment_score, sentiment_label, url, published_at, category)
            VALUES %s
            ON CONFLICT (title, published_at) DO UPDATE SET
                sentiment_score = EXCLUDED.sentiment_score,
                sentiment_label = EXCLUDED.sentiment_label
        """

        execute_values(cursor, query, data_list, template=None, fetch=False)
        conn.commit()
        logger.info(f" Inserted {len(data_list)} news records")
        return len(data_list)

    except Exception as e:
        logger.error(f"Error inserting news data: {e}")
        stats['errors'].append(f"News data: {str(e)}")
        return 0
    finally:
        cursor.close()
        conn.close()


def upsert_crypto_data(data_list):
    """Upsert crypto data into PostgreSQL"""
    if not data_list:
        return 0

    conn = get_db_connection()
    if not conn:
        return 0

    try:
        cursor = conn.cursor()

        query = """
            INSERT INTO crypto_data (coin, price_usd, market_cap, change_24h, timestamp)
            VALUES %s
            ON CONFLICT (coin, timestamp) DO UPDATE SET
                price_usd = EXCLUDED.price_usd,
                market_cap = EXCLUDED.market_cap,
                change_24h = EXCLUDED.change_24h
        """

        execute_values(cursor, query, data_list, template=None, fetch=False)
        conn.commit()
        logger.info(f" Inserted {len(data_list)} crypto records")
        return len(data_list)

    except Exception as e:
        logger.error(f"Error inserting crypto data: {e}")
        stats['errors'].append(f"Crypto data: {str(e)}")
        return 0
    finally:
        cursor.close()
        conn.close()


def fetch_yfinance():
    """Fetch stock market data from yfinance"""
    logger.info(" Fetching yfinance data...")

    symbols = [
        "^GSPC",      # S&P 500
        "^IXIC",      # NASDAQ
        "^GDAXI",     # DAX
        "^KSE100",    # KSE-100
        "^N225",      # Nikkei
        "^FTSE",      # FTSE
        "GC=F",       # Gold
        "CL=F",       # Oil WTI
        "BZ=F",       # Brent Oil
        "ZW=F",       # Wheat
        "USDPKR=X",   # USD to PKR
        "EURUSD=X",   # EUR to USD
        "USDJPY=X"    # USD to JPY
    ]

    data_list = []
    timestamp = datetime.now()

    try:
        for symbol in symbols:
            try:
                ticker = yf.Ticker(symbol)
                hist = ticker.history(period='1d')

                if not hist.empty:
                    last_row = hist.iloc[-1]
                    price = float(last_row['Close'])

                    # Calculate change percentage
                    if len(hist) > 1:
                        prev_close = float(hist.iloc[-2]['Close'])
                        change_pct = ((price - prev_close) / prev_close * 100) if prev_close != 0 else 0
                    else:
                        change_pct = 0

                    volume = int(last_row.get('Volume', 0))

                    data_list.append((symbol, price, change_pct, volume, timestamp))
                    logger.debug(f"  {symbol}: ${price:.2f} ({change_pct:+.2f}%)")
                
                # FALLBACK: Try Alpha Vantage if yfinance failed for this symbol
                elif ALPHA_VANTAGE_API_KEY:
                    logger.info(f"  Attempting Alpha Vantage fallback for {symbol}...")
                    # Map yfinance symbols to Alpha Vantage (e.g., ^GSPC -> SPY)
                    av_symbol = symbol.replace('^', '')
                    if av_symbol == 'GSPC': av_symbol = 'SPY'
                    if av_symbol == 'IXIC': av_symbol = 'QQQ'
                    
                    av_url = f"https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol={av_symbol}&apikey={ALPHA_VANTAGE_API_KEY}"
                    av_resp = requests.get(av_url, timeout=10)
                    if av_resp.status_code == 200:
                        av_data = av_resp.json().get("Global Quote", {})
                        if av_data:
                            price = float(av_data.get("05. price", 0))
                            change_pct = float(av_data.get("10. change percent", "0%").replace('%', ''))
                            volume = int(av_data.get("06. volume", 0))
                            if price > 0:
                                data_list.append((symbol, price, change_pct, volume, timestamp))
                                logger.info(f"  Alpha Vantage Success: {symbol} at ${price}")

            except Exception as e:
                logger.warning(f"   {symbol}: {str(e)}")
                continue

        stats['market_data'] += upsert_market_data(data_list)
        logger.info(f" YFinance: {len(data_list)} records fetched")

    except Exception as e:
        logger.error(f"Fatal error in fetch_yfinance: {e}")
        stats['errors'].append(f"YFinance: {str(e)}")


def fetch_fred():
    """Fetch macro indicators from FRED API"""
    logger.info(" Fetching FRED macro data...")

    if not FRED_API_KEY:
        logger.warning(" FRED_API_KEY not set in .env")
        return

    series_ids = {
        'A191RL1Q225SBEA': 'Real GDP Growth',
        'CPIAUCSL': 'Inflation Rate',
        'UNRATE': 'Unemployment Rate',
        'FEDFUNDS': 'Fed Funds Rate',
    }

    data_list = []
    timestamp = datetime.now()

    try:
        for series_id, series_name in series_ids.items():
            try:
                # Use units=pc1 for percentage change from a year ago
                units = "pc1" if series_id in ['CPIAUCSL'] else "lin"
                url = f"https://api.stlouisfed.org/fred/series/observations?series_id={series_id}&api_key={FRED_API_KEY}&file_type=json&units={units}"
                
                response = requests.get(url, timeout=10)
                response.raise_for_status()

                result = response.json()
                if 'observations' in result and result['observations']:
                    # Get the most recent valid observation
                    valid_obs = [obs for obs in result['observations'] if obs['value'] != '.']
                    if valid_obs:
                        last_obs = valid_obs[-1]
                        value = float(last_obs['value'])
                        
                        # Store using the standard labels the dashboard expects
                        db_id = series_id
                        if series_id == 'A191RL1Q225SBEA': db_id = 'GDP'
                        if series_id == 'CPIAUCSL': db_id = 'CPIAUCSL'
                        
                        data_list.append((db_id, series_name, value, 'monthly', timestamp))
                        logger.info(f"  {series_name}: {value}%")

            except Exception as e:
                logger.warning(f"   {series_id}: {str(e)}")
                continue

        stats['macro_data'] += upsert_macro_data(data_list)
        logger.info(f" FRED: {len(data_list)} percentage records fetched")

    except Exception as e:
        logger.error(f"Fatal error in fetch_fred: {e}")
        stats['errors'].append(f"FRED: {str(e)}")


def fetch_forex():
    """Fetch forex rates from ExchangeRate-API"""
    logger.info(" Fetching forex data...")

    if not EXCHANGERATE_API_KEY:
        logger.warning(" EXCHANGERATE_API_KEY not set in .env - skipping")
        return

    pairs = [
        ('USD', 'PKR'),
        ('USD', 'EUR'),
        ('USD', 'CNY'),
        ('USD', 'GBP'),
        ('USD', 'JPY'),
        ('USD', 'SAR'),
        ('USD', 'AED'),
        ('EUR', 'USD')
    ]

    data_list = []
    timestamp = datetime.now()

    try:
        for base, target in pairs:
            try:
                url = f"https://v6.exchangerate-api.com/v6/{EXCHANGERATE_API_KEY}/latest/{base}"
                response = requests.get(url, timeout=10)
                response.raise_for_status()

                result = response.json()
                if 'conversion_rates' in result:
                    rate = result['conversion_rates'].get(target)
                    if rate:
                        pair = f"{base}{target}"
                        data_list.append((pair, rate, base, timestamp))
                        logger.debug(f"  {pair}: {rate}")

            except Exception as e:
                logger.warning(f"   {base}{target}: {str(e)}")
                continue

        stats['forex_data'] += upsert_forex_data(data_list)
        logger.info(f" Forex: {len(data_list)} records fetched")

    except Exception as e:
        logger.error(f"Fatal error in fetch_forex: {e}")
        stats['errors'].append(f"Forex: {str(e)}")


def analyze_sentiment(text):
    """Analyze sentiment of text using TextBlob"""
    try:
        if not text:
            return 0.0, 'neutral'

        blob = TextBlob(text)
        polarity = blob.sentiment.polarity  # -1 to 1

        if polarity > 0.1:
            label = 'positive'
        elif polarity < -0.1:
            label = 'negative'
        else:
            label = 'neutral'

        return round(polarity, 2), label

    except Exception as e:
        logger.warning(f"Sentiment analysis error: {e}")
        return 0.0, 'neutral'


def fetch_world_bank():
    """Fetch global economic data from World Bank API"""
    logger.info(" Fetching World Bank global data...")
    
    countries = {
        'CHN': 'China',
        'IND': 'India',
        'PAK': 'Pakistan',
        'DEU': 'Germany',
        'BRA': 'Brazil',
        'FRA': 'France',
        'USA': 'USA'
    }
    
    indicators = {
        'NY.GDP.MKTP.KD.ZG': 'GDP_Growth',
        'FP.CPI.TOTL.ZG': 'Inflation',
        'SL.UEM.TOTL.ZS': 'Unemployment'
    }
    
    data_list = []
    timestamp = datetime.now()
    
    try:
        for code, country_name in countries.items():
            for ind_id, ind_name in indicators.items():
                try:
                    url = f"https://api.worldbank.org/v2/country/{code}/indicator/{ind_id}?format=json&mrnev=1"
                    response = requests.get(url, timeout=10)
                    if response.status_code == 200:
                        res_json = response.json()
                        if len(res_json) > 1 and res_json[1]:
                            value = res_json[1][0].get('value')
                            if value:
                                # We'll store these in macro_data with a country-specific ID
                                db_id = f"{code}_{ind_name}"
                                data_list.append((db_id, f"{country_name} {ind_name}", value, 'annual', timestamp))
                                logger.info(f"  {country_name} {ind_name}: {value:.2f}%")
                except Exception as e:
                    logger.warning(f"   Error fetching WB data for {code} {ind_name}: {e}")
                    
        stats['macro_data'] += upsert_macro_data(data_list)
        logger.info(f" World Bank: {len(data_list)} global records fetched")
    except Exception as e:
        logger.error(f"Fatal error in fetch_world_bank: {e}")

def fetch_news():
    """Fetch financial news from NewsData.io"""
    logger.info(" Fetching news data...")

    if not NEWSDATA_API_KEY:
        logger.warning(" NEWSDATA_API_KEY not set in .env - skipping news fetch")
        return

    data_list = []
    timestamp = datetime.now()

    try:
        url = "https://newsdata.io/api/1/news"
        params = {
            'apikey': NEWSDATA_API_KEY,
            'q': 'economy OR finance OR market OR crisis',
            'language': 'en',
            'country': 'us,pk,cn',
            'sort': 'latest',
            'limit': 30
        }

        response = requests.get(url, params=params, timeout=15)
        response.raise_for_status()

        result = response.json()

        if 'results' in result:
            for article in result['results'][:20]:  # Limit to 20 articles
                try:
                    title = article.get('title', '')
                    source = article.get('source_id', 'unknown')
                    url = article.get('link', '')
                    published_at = article.get('pubDate', timestamp)
                    category = article.get('category', ['general'])[0] if article.get('category') else 'general'

                    sentiment_score, sentiment_label = analyze_sentiment(title)

                    # Parse published_at if it's a string
                    if isinstance(published_at, str):
                        try:
                            published_at = datetime.fromisoformat(published_at.replace('Z', '+00:00'))
                        except:
                            published_at = timestamp

                    data_list.append((title, source, sentiment_score, sentiment_label, url, published_at, category))
                    logger.debug(f"  {title[:60]}... ({sentiment_label}: {sentiment_score})")

                except Exception as e:
                    logger.warning(f"   Error processing article: {e}")
                    continue

        stats['news_data'] += upsert_news_data(data_list)
        logger.info(f" News: {len(data_list)} articles fetched")

    except Exception as e:
        logger.error(f"Fatal error in fetch_news: {e}")
        stats['errors'].append(f"News: {str(e)}")


def fetch_finnhub_news():
    """Fetch financial news from Finnhub"""
    logger.info(" Fetching Finnhub news...")

    if not FINNHUB_API_KEY:
        logger.warning(" FINNHUB_API_KEY not set in .env - skipping Finnhub news")
        return

    data_list = []
    timestamp = datetime.now()

    try:
        url = "https://finnhub.io/api/v1/news"
        params = {
            'category': 'general',
            'token': FINNHUB_API_KEY
        }

        response = requests.get(url, params=params, timeout=10)
        response.raise_for_status()

        articles = response.json()

        for article in articles[:15]:  # Limit to 15 articles
            try:
                title = article.get('headline', '')
                source = article.get('source', 'finnhub')
                url = article.get('url', '')
                published_at_unix = article.get('datetime', 0)

                # Convert Unix timestamp to datetime
                published_at = datetime.fromtimestamp(published_at_unix) if published_at_unix else timestamp

                sentiment_score, sentiment_label = analyze_sentiment(title)

                data_list.append((title, source, sentiment_score, sentiment_label, url, published_at, 'finance'))
                logger.debug(f"  {title[:60]}... ({sentiment_label}: {sentiment_score})")

            except Exception as e:
                logger.warning(f"   Error processing Finnhub article: {e}")
                continue

        stats['news_data'] += upsert_news_data(data_list)
        logger.info(f" Finnhub News: {len(data_list)} articles fetched")

    except Exception as e:
        logger.error(f"Fatal error in fetch_finnhub_news: {e}")
        stats['errors'].append(f"Finnhub News: {str(e)}")


def fetch_crypto():
    """Fetch crypto data from CoinGecko (no API key required)"""
    logger.info(" Fetching crypto data...")

    coins = ['bitcoin', 'ethereum', 'ripple', 'cardano', 'solana']
    data_list = []
    timestamp = datetime.now()

    try:
        # Fetch all coins in one request for efficiency
        url = "https://api.coingecko.com/api/v3/simple/price"
        params = {
            'ids': ','.join(coins),
            'vs_currencies': 'usd',
            'include_market_cap': 'true',
            'include_24hr_change': 'true'
        }

        response = requests.get(url, params=params, timeout=10)
        response.raise_for_status()

        result = response.json()

        for coin in coins:
            try:
                if coin in result:
                    coin_data = result[coin]
                    price_usd = coin_data.get('usd')
                    market_cap = coin_data.get('usd_market_cap')
                    change_24h = coin_data.get('usd_24h_change')

                    if price_usd:
                        data_list.append((coin.upper(), price_usd, market_cap, change_24h, timestamp))
                        logger.debug(f"  {coin.upper()}: ${price_usd:,.2f} ({change_24h:+.2f}% 24h)")

            except Exception as e:
                logger.warning(f"   {coin}: {str(e)}")
                continue

        stats['crypto_data'] += upsert_crypto_data(data_list)
        logger.info(f" Crypto: {len(data_list)} coins fetched")

    except Exception as e:
        logger.error(f"Fatal error in fetch_crypto: {e}")
        stats['errors'].append(f"Crypto: {str(e)}")


def fetch_gdelt():
    """Fetch geopolitical events from GDELT (no API key required)"""
    logger.info(" Fetching GDELT geopolitical events...")

    # Note: GDELT API is free but complex. This is a simplified version.
    # For production, consider using python-gdelt library

    logger.info(" GDELT integration requires advanced setup - skipping for now")
    logger.info("   To enable: pip install python-gdelt and configure GDELT_API_KEY")


def run_all_fetchers():
    """Master function to run all data fetchers"""
    logger.info("=" * 80)
    logger.info(f" RMIDT Data Fetch Starting: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    logger.info("=" * 80)

    # Create tables first
    create_tables()

    # Reset stats
    global stats
    stats = {
        'market_data': 0,
        'macro_data': 0,
        'forex_data': 0,
        'news_data': 0,
        'crypto_data': 0,
        'errors': []
    }

    # Run all fetchers sequentially
    # Each fetcher has its own error handling so one failure doesn't stop others
    try:
        fetch_yfinance()
    except Exception as e:
        logger.error(f"Unexpected error in fetch_yfinance: {e}")
        stats['errors'].append(f"YFinance (fatal): {str(e)}")

    try:
        fetch_fred()
        fetch_world_bank() # ADDED THIS
    except Exception as e:
        logger.error(f"Unexpected error in macro fetchers: {e}")
        stats['errors'].append(f"Macro (fatal): {str(e)}")

    try:
        fetch_forex()
    except Exception as e:
        logger.error(f"Unexpected error in fetch_forex: {e}")
        stats['errors'].append(f"Forex (fatal): {str(e)}")

    try:
        fetch_news()
    except Exception as e:
        logger.error(f"Unexpected error in fetch_news: {e}")
        stats['errors'].append(f"News (fatal): {str(e)}")

    try:
        fetch_finnhub_news()
    except Exception as e:
        logger.error(f"Unexpected error in fetch_finnhub_news: {e}")
        stats['errors'].append(f"Finnhub (fatal): {str(e)}")

    try:
        fetch_crypto()
    except Exception as e:
        logger.error(f"Unexpected error in fetch_crypto: {e}")
        stats['errors'].append(f"Crypto (fatal): {str(e)}")

    try:
        fetch_gdelt()
    except Exception as e:
        logger.error(f"Unexpected error in fetch_gdelt: {e}")
        stats['errors'].append(f"GDELT (fatal): {str(e)}")

    # Print summary
    print("\n" + "=" * 80)
    print(" DATA FETCH SUMMARY")
    print("=" * 80)
    print(f"Market Data:     {stats['market_data']:>6} rows inserted")
    print(f"Macro Data:      {stats['macro_data']:>6} rows inserted")
    print(f"Forex Data:      {stats['forex_data']:>6} rows inserted")
    print(f"News Data:       {stats['news_data']:>6} rows inserted")
    print(f"Crypto Data:     {stats['crypto_data']:>6} rows inserted")
    print(f"{'' * 80}")
    total = stats['market_data'] + stats['macro_data'] + stats['forex_data'] + stats['news_data'] + stats['crypto_data']
    print(f"TOTAL:           {total:>6} rows inserted")

    if stats['errors']:
        print(f"\n ERRORS ({len(stats['errors'])}):")
        for error in stats['errors']:
            print(f"    {error}")
    else:
        print("\n No errors - all fetchers completed successfully!")

    print("=" * 80)
    logger.info(f" Data fetch completed at {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")



def get_live_data_no_db():
    """Fetch live data and return as JSON without using PostgreSQL"""
    logger.info("Fetching live data (no DB mode)...")
    
    # Frontend structure alignment
    results = {
        "timestamp": datetime.now().isoformat(),
        "major_indices": {},
        "stock_market": {"price": 0, "open": 0},
        "crypto": {},
        "forex": {"key_rates": {}},
        "news": {"articles": []}
    }
    
    # 1. Fetch Market Indices
    symbols = {
        "^GSPC": "S&P 500",
        "^IXIC": "NASDAQ",
        "^GDAXI": "DAX",
        "^KSE100": "KSE-100",
        "^N225": "Nikkei",
        "GC=F": "Gold",
        "CL=F": "Oil"
    }
    
    try:
        for symbol, name in symbols.items():
            ticker = yf.Ticker(symbol)
            hist = ticker.history(period='2d')
            if not hist.empty:
                last_price = float(hist.iloc[-1]['Close'])
                prev_price = float(hist.iloc[-2]['Close']) if len(hist) > 1 else last_price
                change = last_price - prev_price
                change_pct = (change / prev_price * 100) if prev_price != 0 else 0
                
                results["major_indices"][name] = {
                    "symbol": symbol,
                    "price": round(last_price, 2),
                    "change": round(change_pct, 2)
                }
                
                # Use S&P 500 for the main "stock_market" metric if needed
                if symbol == "^GSPC":
                    results["stock_market"] = {
                        "price": last_price,
                        "open": float(hist.iloc[-1]['Open'])
                    }
    except Exception as e:
        logger.error(f"Error fetching yfinance live: {e}")

    # 2. Fetch Crypto
    try:
        url = "https://api.coingecko.com/api/v3/simple/price"
        coins = ['bitcoin', 'ethereum', 'solana']
        params = {
            'ids': ','.join(coins),
            'vs_currencies': 'usd',
            'include_24hr_change': 'true'
        }
        resp = requests.get(url, params=params, timeout=5)
        if resp.status_code == 200:
            data = resp.json()
            for coin in coins:
                if coin in data:
                    results["crypto"][coin.capitalize()] = {
                        "price": data[coin]['usd'],
                        "change_24h": round(data[coin].get('usd_24h_change', 0), 2)
                    }
    except Exception as e:
        logger.error(f"Error fetching crypto live: {e}")

    # 3. Fetch Forex
    if EXCHANGERATE_API_KEY:
        try:
            url = f"https://v6.exchangerate-api.com/v6/{EXCHANGERATE_API_KEY}/latest/USD"
            resp = requests.get(url, timeout=5)
            if resp.status_code == 200:
                data = resp.json()
                rates = data.get('conversion_rates', {})
                for pair in ['PKR', 'EUR', 'GBP', 'JPY']:
                    if pair in rates:
                        results["forex"]["key_rates"][pair] = round(rates[pair], 2)
        except Exception as e:
            logger.error(f"Error fetching forex live: {e}")
    else:
        # Hardcoded fallbacks if no API key
        results["forex"]["key_rates"] = {"PKR": 278.50, "EUR": 0.92, "GBP": 0.79}

    # 4. Fetch News
    if FINNHUB_API_KEY:
        try:
            url = f"https://finnhub.io/api/v1/news?category=general&token={FINNHUB_API_KEY}"
            resp = requests.get(url, timeout=5)
            if resp.status_code == 200:
                articles = resp.json()
                for art in articles[:10]:
                    results["news"]["articles"].append({
                        "title": art.get('headline'),
                        "source": art.get('source'),
                        "published": datetime.fromtimestamp(art.get('datetime', 0)).isoformat(),
                        "url": art.get('url'),
                        "summary": art.get('summary')
                    })
        except Exception as e:
            logger.error(f"Error fetching news live: {e}")

    return results


def get_dashboard_data_from_db():
    """Fetch latest data from all PostgreSQL tables for the dashboard"""
    conn = get_db_connection()
    if not conn:
        return None
    
    try:
        cursor = conn.cursor()
        results = {
            "timestamp": datetime.now().isoformat(),
            "major_indices": {},
            "stock_market": {"price": 0, "open": 0},
            "crypto": {},
            "forex": {"key_rates": {}},
            "news": {"articles": []},
            "economic": {"countries": {}}
        }
        
        # 1. Latest Market Data
        cursor.execute("SELECT DISTINCT ON (symbol) symbol, price, change_pct FROM market_data ORDER BY symbol, timestamp DESC")
        for symbol, price, change in cursor.fetchall():
            name = symbol # Map symbols to names if needed
            results["major_indices"][name] = {"symbol": symbol, "price": float(price), "change": float(change)}
            if symbol == "^GSPC" or symbol == "SPY":
                results["stock_market"] = {"price": float(price), "open": float(price) / (1 + float(change)/100)}

        # 2. Latest Crypto
        cursor.execute("SELECT DISTINCT ON (coin) coin, price_usd, change_24h FROM crypto_data ORDER BY coin, timestamp DESC")
        for coin, price, change in cursor.fetchall():
            results["crypto"][coin] = {"price": float(price), "change_24h": float(change)}

        # 3. Latest Forex
        cursor.execute("SELECT DISTINCT ON (pair) pair, rate FROM forex_data ORDER BY pair, timestamp DESC")
        for pair, rate in cursor.fetchall():
            # pair is like USDPKR
            target = pair.replace('USD', '')
            results["forex"]["key_rates"][target] = float(rate)

        # 4. Latest News
        cursor.execute("SELECT title, source, sentiment_label, published_at FROM news_data ORDER BY published_at DESC LIMIT 10")
        for title, source, sentiment, published in cursor.fetchall():
            results["news"]["articles"].append({
                "title": title,
                "source": source,
                "sentiment": sentiment,
                "published": published.isoformat()
            })

        # 5. Economic Data (Prioritize DB data, fallback to most recent World Bank fetch)
        cursor.execute("SELECT series_id, value FROM macro_data ORDER BY timestamp DESC")
        macro_results = cursor.fetchall()
        
        country_map = {"CHN": "China", "IND": "India", "PAK": "Pakistan", "DEU": "Germany", "BRA": "Brazil", "FRA": "France", "USA": "USA"}
        countries = {name: {"GDP_Growth": None, "Inflation": None, "Unemployment": None, "Interest_Rate": None} for name in country_map.values()}

        for series_id, value in macro_results:
            if value is None:
                continue
            val = float(value)
            
            # Handle World Bank IDs (e.g., CHN_GDP_Growth, CHN_Inflation)
            if "_" in series_id:
                # Split only on the first underscore to keep "GDP_Growth" intact
                parts = series_id.split("_", 1)
                if len(parts) == 2:
                    code, metric = parts
                    c_name = country_map.get(code)
                    if c_name and metric in countries[c_name]:
                        if countries[c_name][metric] is None: # Only take the latest
                            countries[c_name][metric] = round(val, 2)
            
            # Handle FRED USA IDs
            elif series_id == 'GDP' and val < 100 and countries["USA"]["GDP_Growth"] is None: 
                countries["USA"]["GDP_Growth"] = round(val, 2)
            elif series_id == 'CPIAUCSL' and val < 100 and countries["USA"]["Inflation"] is None: 
                countries["USA"]["Inflation"] = round(val, 2)
            elif series_id == 'UNRATE' and countries["USA"]["Unemployment"] is None: 
                countries["USA"]["Unemployment"] = round(val, 2)
            elif series_id == 'FEDFUNDS' and countries["USA"]["Interest_Rate"] is None: 
                countries["USA"]["Interest_Rate"] = round(val, 2)
        
        results["economic"]["countries"] = countries

        return results
    except Exception as e:
        logger.error(f"Error fetching dashboard data from DB: {e}")
        return None
    finally:
        cursor.close()
        conn.close()


if __name__ == '__main__':
    # If run directly, check if DB exists, if not use live mode
    if not os.getenv('DATABASE_URL'):
        print("No DATABASE_URL found. Running in live-only mode...")
        print(json.dumps(get_live_data_no_db(), indent=2))
    else:
        run_all_fetchers()
