# ai-brain/reasoning_brain.py
import google.generativeai as genai
import os
import sys
from dotenv import load_dotenv
from sqlalchemy import desc

# Add sibling directories to path
sys.path.append(os.path.join(os.path.dirname(__file__), '..', 'ipfs_backend'))
sys.path.insert(0, os.path.dirname(__file__))

from prompts import MACRO_ANALYST_SYSTEM_PROMPT, STRESS_TEST_ADDENDUM

# Try to import models, but gracefully handle if they don't exist yet
try:
    sys.path.append(os.path.join(os.path.dirname(__file__), '..', 'data-pipeline'))
    from models import SessionLocal, MarketData, MacroIndicator, NewsItem
except ImportError:
    # Models may not exist yet during initial setup
    SessionLocal = None
    MarketData = None
    MacroIndicator = None
    NewsItem = None

load_dotenv()
genai.configure(api_key=os.getenv('ANTHROPIC_API_KEY') or os.getenv('GEMINI_API_KEY'))
model = genai.GenerativeModel('gemini-2.0-flash')

# ─────────────────────────────────────────────────────────────────────
# PART 1 — BUILD THE ECONOMIC SNAPSHOT
# ─────────────────────────────────────────────────────────────────────

def get_current_economic_snapshot() -> str:
    '''
    Pull latest data from PostgreSQL and format it as readable
    context text that the LLM can reason about.
    Returns a multi-line string ready to pass to Claude.
    '''
    # If database models not available, return placeholder data
    if SessionLocal is None:
        return '''=== CURRENT ECONOMIC DATA (PLACEHOLDER - Using sample data) ===

MARKET PRICES:
  SPY (S&P 500): 515.32 ↑1.2%
  BTC (Bitcoin): 42,500 ↓2.1%
  EUR/USD: 1.0850 ↑0.3%
  WTI Oil: $78.45 ↓1.5%
  Gold: $2,385 ↑0.8%
  10Y Treasury: 4.15%
  VIX Volatility: 14.2

MACRO INDICATORS:
  USA — unemployment: 3.8%
  USA — cpi_inflation: 3.2%
  USA — gdp_growth: 2.1%
  USA — yield_curve: 0.35
  EU — inflation: 2.4%
  China — gdp_growth: 4.5%
  Pakistan — forex_reserves: 8.2B
  Pakistan — pkr_usd: 278.4

NEWS SENTIMENT:
  [NEUTRAL 0.1] Fed maintains interest rates
  [BEARISH -0.3] Tech earnings disappoint
  [BULLISH 0.5] Inflation shows continued decline
'''
    
    db = SessionLocal()
    try:
        markets = db.query(MarketData).order_by(desc(MarketData.timestamp)).limit(20).all()
        macro = db.query(MacroIndicator).order_by(desc(MacroIndicator.timestamp)).limit(15).all()
        news = db.query(NewsItem).order_by(desc(NewsItem.timestamp)).limit(10).all()

        snapshot = '=== CURRENT ECONOMIC DATA (live as of now) ===\n\n'

        # Market prices section
        snapshot += 'MARKET PRICES:\n'
        for m in markets:
            direction = '↑' if m.change_pct > 0 else '↓'
            snapshot += f'  {m.symbol} ({m.category}): {m.price:.4f} {direction}{abs(m.change_pct):.2f}%\n'

        # Macro indicators section
        snapshot += '\nMACRO INDICATORS:\n'
        for m in macro:
            snapshot += f'  {m.country} — {m.indicator}: {m.value:.2f}{m.unit}\n'

        # News sentiment section
        snapshot += '\nNEWS SENTIMENT (score: -1.0 bearish to +1.0 bullish):\n'
        for n in news:
            polarity = 'BEARISH' if n.sentiment_score < -0.2 else 'BULLISH' if n.sentiment_score > 0.2 else 'NEUTRAL'
            snapshot += f'  [{polarity} {n.sentiment_score:+.1f}] {n.headline}\n'

        return snapshot

    finally:
        db.close()

# ─────────────────────────────────────────────────────────────────────
# PART 2 — THE CORE ANALYZE FUNCTION
# ─────────────────────────────────────────────────────────────────────

def analyze(query: str, is_stress_test: bool = False) -> dict:
    '''
    Main entry point. Takes any economic question as plain English.
    Returns a structured dict with all prediction fields.

    Args:
        query         — The economic question to analyze
        is_stress_test — If True, appends stress test addendum to prompt

    Returns dict with keys:
        query, analysis, historical_parallels, competing_narratives,
        verdict, confidence (0.0-1.0), timeframe_days, key_triggers,
        counter_signals, contagion_path, recommendation, full_reasoning
    '''
    # Build the full context
    snapshot = get_current_economic_snapshot()
    system_prompt = MACRO_ANALYST_SYSTEM_PROMPT
    if is_stress_test:
        system_prompt += '\n' + STRESS_TEST_ADDENDUM

    full_prompt = f'{system_prompt}\n\n{snapshot}\n\n=== QUERY FROM USER ===\n{query}'

    # Call Gemini API
    response = model.generate_content(
        full_prompt,
        generation_config=genai.types.GenerationConfig(
            max_output_tokens=2000,
            temperature=0.7,
        )
    )

    raw_text = response.text

    # Parse and return structured output
    return parse_analysis(raw_text, query)


# ─────────────────────────────────────────────────────────────────────
# PART 3 — THE RESPONSE PARSER
# ─────────────────────────────────────────────────────────────────────

# The section labels we expect — must match prompts.py exactly
SECTION_LABELS = [
    'ANALYSIS:', 'HISTORICAL PARALLELS:', 'COMPETING NARRATIVES:',
    'VERDICT:', 'CONFIDENCE:', 'TIMEFRAME:', 'KEY TRIGGERS:',
    'COUNTER-SIGNALS:', 'CONTAGION PATH:', 'RECOMMENDATION:'
]

def extract_section(text: str, label: str) -> str:
    '''Extract the content between one section label and the next.'''
    if label not in text:
        return ''
    start = text.index(label) + len(label)
    end = len(text)
    for other_label in SECTION_LABELS:
        if other_label != label and other_label in text[start:]:
            candidate = start + text[start:].index(other_label)
            if candidate < end:
                end = candidate
    return text[start:end].strip()

def parse_confidence(raw: str) -> float:
    '''Parse '73%' or '73' into 0.73. Defaults to 0.5 on failure.'''
    try:
        digits = ''.join(c for c in raw if c.isdigit() or c == '.')
        val = float(digits)
        return val / 100 if val > 1 else val
    except:
        return 0.5

def parse_timeframe(raw: str) -> int:
    '''Parse '45-75 days' or '6 weeks' into integer days. Default 90.'''
    try:
        raw_lower = raw.lower()
        # Extract first number found
        num = int(''.join(c for c in raw_lower if c.isdigit())[:4])
        if 'week' in raw_lower:
            return num * 7
        if 'month' in raw_lower:
            return num * 30
        if 'year' in raw_lower:
            return num * 365
        return num  # Assume days
    except:
        return 90

def parse_analysis(text: str, query: str) -> dict:
    '''
    Parse the full Claude response into a structured dictionary.
    All downstream code receives this dict — never the raw text.
    '''
    confidence_raw = extract_section(text, 'CONFIDENCE:')
    timeframe_raw = extract_section(text, 'TIMEFRAME:')

    return {
        'query': query,
        'analysis': extract_section(text, 'ANALYSIS:'),
        'historical_parallels': extract_section(text, 'HISTORICAL PARALLELS:'),
        'competing_narratives': extract_section(text, 'COMPETING NARRATIVES:'),
        'verdict': extract_section(text, 'VERDICT:'),
        'confidence': parse_confidence(confidence_raw),
        'timeframe_days': parse_timeframe(timeframe_raw),
        'key_triggers': extract_section(text, 'KEY TRIGGERS:'),
        'counter_signals': extract_section(text, 'COUNTER-SIGNALS:'),
        'contagion_path': extract_section(text, 'CONTAGION PATH:'),
        'recommendation': extract_section(text, 'RECOMMENDATION:'),
        'full_reasoning': text,  # Complete raw text for IPFS storage
    }

# ─────────────────────────────────────────────────────────────────────
# QUICK TEST — run this file directly to verify the brain works
# ─────────────────────────────────────────────────────────────────────
if __name__ == '__main__':
    print('Testing RMIDT Reasoning Brain...')
    result = analyze('What is the probability of a US recession in 6 months?')
    print(f'Verdict:    {result["verdict"]}')
    print(f'Confidence: {result["confidence"]*100:.0f}%')
    print(f'Timeframe:  {result["timeframe_days"]} days')
    print(f'Triggers:   {result["key_triggers"][:120]}...')
    print('Brain test passed.')
