# ai-brain/regime_detector.py
# ─────────────────────────────────────────────────────────────────────
# Classifies economies into 5 regimes using indicator scoring.
# No LLM call needed — this is pure rule-based logic.
# ─────────────────────────────────────────────────────────────────────
import sys
import os
from datetime import datetime

sys.path.append(os.path.join(os.path.dirname(__file__), '..', 'ipfs_backend'))

# Try to import models, but gracefully handle if they don't exist yet
try:
    sys.path.append(os.path.join(os.path.dirname(__file__), '..', 'data-pipeline'))
    from models import SessionLocal, MacroIndicator, EconomicRegime
    from sqlalchemy import desc
except ImportError:
    SessionLocal = None
    MacroIndicator = None
    EconomicRegime = None
    desc = None

# ── The 5 regimes and their color codes for the dashboard ────────────
REGIMES = {
    'expansion': {'color': '#27ae60', 'label': 'Expansion', 'min_score': 3},
    'peak': {'color': '#f39c12', 'label': 'Peak', 'min_score': 1},
    'contraction': {'color': '#e67e22', 'label': 'Contraction', 'min_score': -1},
    'crisis': {'color': '#c0392b', 'label': 'Crisis', 'min_score': -3},
    'recovery': {'color': '#2980b9', 'label': 'Recovery', 'min_score': -99},
}

# ── Scoring rules ─────────────────────────────────────────────────────
# Positive score = expansionary pressure
# Negative score = contractionary pressure

def score_indicators(indicators: dict) -> tuple:
    '''
    Score an economy based on its macro indicators.
    Returns (score, list_of_signals_detected).
    '''
    score = 0
    signals = []

    # ── Unemployment ──────────────────────────────────────────────────
    unemp = indicators.get('unemployment', 5.0)
    if unemp < 4.0:
        score += 2
        signals.append(f'Very low unemployment ({unemp}%) — tight labor market')
    elif unemp < 5.5:
        score += 1
        signals.append(f'Healthy unemployment ({unemp}%)')
    elif unemp > 8.0:
        score -= 2
        signals.append(f'High unemployment ({unemp}%) — labor market stress')
    elif unemp > 6.5:
        score -= 1
        signals.append(f'Elevated unemployment ({unemp}%)')

    # ── Inflation ─────────────────────────────────────────────────────
    cpi = indicators.get('cpi_inflation', 2.5)
    if 1.5 <= cpi <= 3.5:
        score += 1
        signals.append(f'Healthy inflation ({cpi}%)')
    elif cpi > 8.0:
        score -= 3
        signals.append(f'SEVERE inflation ({cpi}%) — monetary crisis risk')
    elif cpi > 5.0:
        score -= 2
        signals.append(f'High inflation ({cpi}%) — central bank under pressure')
    elif cpi < 0:
        score -= 3
        signals.append(f'DEFLATION ({cpi}%) — demand collapse risk')

    # ── Yield Curve (10Y - 2Y spread) — best recession predictor ─────
    yield_curve = indicators.get('yield_curve', 0.5)
    if yield_curve < -0.5:
        score -= 3
        signals.append(f'Deeply inverted yield curve ({yield_curve:.2f}) — recession highly likely')
    elif yield_curve < 0:
        score -= 2
        signals.append(f'Inverted yield curve ({yield_curve:.2f}) — recession signal')
    elif yield_curve > 1.5:
        score += 2
        signals.append(f'Steep yield curve ({yield_curve:.2f}) — strong growth expectations')
    elif yield_curve > 0.5:
        score += 1
        signals.append(f'Positive yield curve ({yield_curve:.2f}) — healthy')

    # ── GDP Growth ────────────────────────────────────────────────────
    gdp = indicators.get('gdp_growth', 2.0)
    if gdp > 3.5:
        score += 2
        signals.append(f'Strong GDP growth ({gdp}%)')
    elif gdp > 1.5:
        score += 1
        signals.append(f'Moderate GDP growth ({gdp}%)')
    elif gdp < 0:
        score -= 3
        signals.append(f'Negative GDP ({gdp}%) — technical recession')
    elif gdp < 1.0:
        score -= 1
        signals.append(f'Weak GDP growth ({gdp}%) — stagnation risk')

    # ── Fed Funds / Policy Rate ───────────────────────────────────────
    rate = indicators.get('fed_funds_rate', 3.0)
    if rate > 5.5:
        score -= 2
        signals.append(f'Very high policy rate ({rate}%) — restrictive monetary policy')
    elif rate > 4.0:
        score -= 1
        signals.append(f'High policy rate ({rate}%) — tightening conditions')

    return score, signals

def classify_regime(country: str) -> dict:
    '''Classify a single country economy into one of 5 regimes.'''
    # If database not available, return placeholder
    if SessionLocal is None:
        return {
            'country': country,
            'regime': 'contraction',
            'confidence': 0.62,
            'score': -1,
            'signals': ['Database not initialized - using placeholder data'],
            'color': REGIMES['contraction']['color'],
            'label': REGIMES['contraction']['label'],
        }

    db = SessionLocal()
    try:
        # Get latest indicators for this country
        rows = db.query(MacroIndicator).filter(
            MacroIndicator.country == country
        ).order_by(desc(MacroIndicator.timestamp)).limit(20).all()

        indicators = {row.indicator: row.value for row in rows}

        if not indicators:
            return {
                'country': country,
                'regime': 'unknown',
                'confidence': 0.0,
                'signals': ['No data available']
            }

        score, signals = score_indicators(indicators)

        # Classify by score thresholds
        if score >= 3:
            regime = 'expansion'
        elif score >= 1:
            regime = 'peak'
        elif score >= -1:
            regime = 'contraction'
        elif score >= -3:
            regime = 'crisis'
        else:
            regime = 'recovery'

        # Confidence: stronger signal = higher confidence
        confidence = min(0.95, 0.45 + abs(score) * 0.08)

        # Persist to database if EconomicRegime model exists
        if EconomicRegime:
            record = EconomicRegime(
                country=country,
                regime=regime,
                confidence=confidence,
                timestamp=datetime.utcnow()
            )
            db.add(record)
            db.commit()

        return {
            'country': country,
            'regime': regime,
            'confidence': confidence,
            'score': score,
            'signals': signals,
            'color': REGIMES[regime]['color'],
            'label': REGIMES[regime]['label'],
        }
    finally:
        db.close()

TRACKED_COUNTRIES = ['USA', 'EU', 'China', 'Pakistan', 'UK', 'Japan', 'Turkey']

def classify_all_regimes() -> dict:
    '''Classify all tracked countries. Returns dict keyed by country name.'''
    results = {}
    for country in TRACKED_COUNTRIES:
        result = classify_regime(country)
        results[country] = result
        print(f'{country:10} → {result["regime"]:12} ({result["confidence"]*100:.0f}% confidence)')
    return results

if __name__ == '__main__':
    print('Running Regime Detector...')
    classify_all_regimes()
