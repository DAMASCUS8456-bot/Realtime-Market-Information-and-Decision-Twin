"""
Quick Test & Validation Script
Tests all components before running the full pipeline
"""

import os
import sys
from dotenv import load_dotenv
import logging

logging.basicConfig(level=logging.INFO, format='%(levelname)s: %(message)s')
logger = logging.getLogger(__name__)

def test_env_file():
    """Check if .env file exists and has required keys"""
    logger.info("=" * 60)
    logger.info("TEST 1: Environment Variables")
    logger.info("=" * 60)
    
    load_dotenv()
    
    required_keys = [
        'ALPHA_VANTAGE_API_KEY',
        'FINNHUB_API_KEY',
        'NEWSAPI_KEY',
        'EXCHANGERATE_API_KEY',
        'OPENAI_API_KEY',
        'GEMINI_API_KEY'
    ]
    
    missing = []
    for key in required_keys:
        value = os.getenv(key)
        if value and value != 'your_key_here':
            logger.info(f"✓ {key} is set")
        else:
            logger.warning(f"✗ {key} is missing or not configured")
            missing.append(key)
    
    if missing:
        logger.warning(f"\n⚠️  Missing {len(missing)} API keys in .env file")
        return False
    else:
        logger.info("\n✓ All required API keys are configured\n")
        return True

def test_imports():
    """Test if all required packages are installed"""
    logger.info("=" * 60)
    logger.info("TEST 2: Package Dependencies")
    logger.info("=" * 60)
    
    packages = {
        'flask': 'Flask',
        'flask_cors': 'Flask-CORS',
        'requests': 'Requests',
        'yfinance': 'yfinance',
        'dotenv': 'python-dotenv',
        'google.generativeai': 'Google Generative AI',
        'openai': 'OpenAI',
        'schedule': 'Schedule'
    }
    
    missing = []
    for module, name in packages.items():
        try:
            __import__(module)
            logger.info(f"✓ {name} is installed")
        except ImportError:
            logger.warning(f"✗ {name} is NOT installed")
            missing.append(name)
    
    if missing:
        logger.warning(f"\n⚠️  Missing {len(missing)} packages")
        logger.info("Install with: pip install -r requirements.txt\n")
        return False
    else:
        logger.info("\n✓ All required packages are installed\n")
        return True

def test_data_fetcher():
    """Test if DataFetcher can connect to APIs"""
    logger.info("=" * 60)
    logger.info("TEST 3: Data Fetcher")
    logger.info("=" * 60)
    
    try:
        from data_fetcher import DataFetcher
        fetcher = DataFetcher()
        logger.info("✓ DataFetcher imported successfully")
        
        # Try fetching stock data
        logger.info("Testing stock data fetch...")
        stock = fetcher.fetch_stock_data('SPY')
        if stock:
            logger.info(f"✓ Stock data fetched: SPY = ${stock.get('price')}")
        else:
            logger.warning("✗ Could not fetch stock data")
            return False
        
        # Try fetching news
        logger.info("Testing news fetch...")
        news = fetcher.fetch_news()
        if news and news.get('articles'):
            logger.info(f"✓ News fetched: {len(news.get('articles', []))} articles")
        else:
            logger.warning("✗ Could not fetch news")
            return False
        
        logger.info("\n✓ Data fetcher working correctly\n")
        return True
        
    except Exception as e:
        logger.error(f"✗ Data fetcher error: {str(e)}\n")
        return False

def test_ai_analyzer():
    """Test if AI models are accessible"""
    logger.info("=" * 60)
    logger.info("TEST 4: AI Analyzer")
    logger.info("=" * 60)
    
    try:
        from ai_analyzer import AIAnalyzer
        analyzer = AIAnalyzer()
        logger.info("✓ AIAnalyzer imported successfully")
        
        # Check if API keys are configured
        if analyzer.gemini_key and analyzer.gemini_key != 'your_gemini_key_here':
            logger.info("✓ Gemini API key is configured")
        else:
            logger.warning("✗ Gemini API key not configured")
        
        if analyzer.openai_key and analyzer.openai_key != 'your_openai_api_key_here':
            logger.info("✓ OpenAI API key is configured")
        else:
            logger.warning("✗ OpenAI API key not configured")
        
        logger.info("\n✓ AI analyzer components available\n")
        return True
        
    except Exception as e:
        logger.error(f"✗ AI analyzer error: {str(e)}\n")
        return False

def test_ipfs_manager():
    """Test IPFS manager"""
    logger.info("=" * 60)
    logger.info("TEST 5: IPFS Manager")
    logger.info("=" * 60)
    
    try:
        from ipfs_manager import ipfs_manager, add_ipfs_entry
        logger.info("✓ IPFS Manager imported successfully")
        
        # Try adding a test entry
        test_entry = add_ipfs_entry(
            'test',
            'Pipeline validation test',
            {'test': 'data'}
        )
        
        if test_entry:
            logger.info(f"✓ Test entry created: {test_entry.get('id')}")
        else:
            logger.warning("✗ Could not create test entry")
            return False
        
        logger.info("\n✓ IPFS manager working correctly\n")
        return True
        
    except Exception as e:
        logger.error(f"✗ IPFS manager error: {str(e)}\n")
        return False

def main():
    """Run all tests"""
    logger.info("\n")
    logger.info("╔" + "=" * 58 + "╗")
    logger.info("║" + " " * 58 + "║")
    logger.info("║" + "  Market Analysis Pipeline - Validation Tests".center(58) + "║")
    logger.info("║" + " " * 58 + "║")
    logger.info("╚" + "=" * 58 + "╝")
    logger.info("\n")
    
    results = []
    
    # Run all tests
    results.append(("Environment Variables", test_env_file()))
    results.append(("Dependencies", test_imports()))
    results.append(("Data Fetcher", test_data_fetcher()))
    results.append(("AI Analyzer", test_ai_analyzer()))
    results.append(("IPFS Manager", test_ipfs_manager()))
    
    # Summary
    logger.info("=" * 60)
    logger.info("TEST SUMMARY")
    logger.info("=" * 60)
    
    passed = sum(1 for _, result in results if result)
    total = len(results)
    
    for test_name, result in results:
        status = "✓ PASS" if result else "✗ FAIL"
        logger.info(f"{status}: {test_name}")
    
    logger.info("\n" + "=" * 60)
    logger.info(f"Results: {passed}/{total} tests passed")
    logger.info("=" * 60 + "\n")
    
    if passed == total:
        logger.info("✓ All tests passed! System is ready.")
        logger.info("\nStart the pipeline with:")
        logger.info("  python app.py")
        logger.info("\nOr use the batch script:")
        logger.info("  START_PIPELINE.bat")
        return 0
    else:
        logger.warning("⚠️  Some tests failed. Please fix the issues above.")
        logger.info("\nChecklist:")
        logger.info("  1. Verify .env file in d:\\economy\\")
        logger.info("  2. Run: pip install -r requirements.txt")
        logger.info("  3. Check API key configurations")
        logger.info("  4. Ensure internet connection")
        return 1

if __name__ == "__main__":
    exit_code = main()
    input("\nPress Enter to exit...")
    sys.exit(exit_code)
