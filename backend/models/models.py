# data-pipeline/models.py
# ─────────────────────────────────────────────────────────────────────
# SQLAlchemy models for RMIDT data pipeline
# Placeholder for database schema
# ─────────────────────────────────────────────────────────────────────
from sqlalchemy import create_engine, Column, Integer, String, Float, DateTime
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from datetime import datetime
import os

# Database configuration - placeholder
DATABASE_URL = os.getenv('DATABASE_URL', 'sqlite:///./rmidt.db')

engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False} if 'sqlite' in DATABASE_URL else {})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

# ─────────────────────────────────────────────────────────────────────
# Models
# ─────────────────────────────────────────────────────────────────────

class MarketData(Base):
    '''Market price data - stocks, crypto, commodities, currencies'''
    __tablename__ = 'market_data'
    
    id = Column(Integer, primary_key=True, index=True)
    symbol = Column(String, index=True)  # e.g., 'SPY', 'EUR/USD', 'BTC'
    category = Column(String)  # 'equity', 'forex', 'crypto', 'commodity'
    price = Column(Float)
    change_pct = Column(Float)  # Percentage change
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)

class MacroIndicator(Base):
    '''Macroeconomic indicators - inflation, unemployment, GDP, etc.'''
    __tablename__ = 'macro_indicators'
    
    id = Column(Integer, primary_key=True, index=True)
    country = Column(String, index=True)  # 'USA', 'EU', 'China', etc.
    indicator = Column(String)  # 'unemployment', 'cpi_inflation', 'gdp_growth', etc.
    value = Column(Float)
    unit = Column(String)  # '%', 'B USD', 'K', etc.
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)

class NewsItem(Base):
    '''News sentiment and headlines'''
    __tablename__ = 'news_items'
    
    id = Column(Integer, primary_key=True, index=True)
    headline = Column(String)
    sentiment_score = Column(Float)  # -1.0 to +1.0
    source = Column(String)
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)

class EconomicRegime(Base):
    '''Economy regime classification (expansion, peak, contraction, crisis, recovery)'''
    __tablename__ = 'economic_regimes'
    
    id = Column(Integer, primary_key=True, index=True)
    country = Column(String, index=True)
    regime = Column(String)  # 'expansion', 'peak', 'contraction', 'crisis', 'recovery'
    confidence = Column(Float)  # 0.0 to 1.0
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)

class Prediction(Base):
    '''Stored predictions with IPFS CIDs'''
    __tablename__ = 'predictions'
    
    id = Column(Integer, primary_key=True, index=True)
    query = Column(String)
    verdict = Column(String)
    confidence = Column(Float)
    timeframe_days = Column(Integer)
    ipfs_cid = Column(String)  # Content ID on IPFS
    created_at = Column(DateTime, default=datetime.utcnow, index=True)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

# Create tables
Base.metadata.create_all(bind=engine)
