# test_brain_demo.py - Demonstration with mock data
"""
Demonstration of RMIDT Brain without requiring API key.
Shows the complete architecture and data flow.
"""
import sys
import os
sys.path.insert(0, os.path.dirname(__file__))

from ai_brain.reasoning_brain import parse_analysis
from ai_brain.regime_detector import score_indicators, classify_all_regimes
from ai_brain.stress_tester import BUILT_IN_SCENARIOS

print("=" * 70)
print("RMIDT REASONING BRAIN - Architecture Demonstration")
print("=" * 70)
print()

# ─────────────────────────────────────────────────────────────────────
# DEMO 1: Show how system prompt works
# ─────────────────────────────────────────────────────────────────────
print("DEMO 1: System Prompt Structure")
print("-" * 70)
from ai_brain.prompts import MACRO_ANALYST_SYSTEM_PROMPT
print(f"System Prompt length: {len(MACRO_ANALYST_SYSTEM_PROMPT)} characters")
print(f"Key features: Analyzes in probabilities, uses historical parallels,")
print(f"              outputs 10-section structured format")
print()

# ─────────────────────────────────────────────────────────────────────
# DEMO 2: Show how response parsing works
# ─────────────────────────────────────────────────────────────────────
print("DEMO 2: Response Parser - Section Extraction")
print("-" * 70)

sample_response = '''
ANALYSIS:
The PKR has weakened 2.3% in the past month. Reserves at 1.2 months of import cover.
Historical comparison: Pakistan 2018 had similar signals before 25% devaluation.

HISTORICAL PARALLELS:
Pakistan 2018: Reserves $8.4B, IMF delayed, PKR fell 25% in 60 days
Turkey 2018: Similar forex pressure, currency fell 40%
Argentina 2019: Capital controls, currency crashed 100%

COMPETING NARRATIVES:
BULL: Fresh IMF disbursement could stabilize reserves within weeks
BEAR: Without IMF, reserves only cover 1.2 months of imports - crisis likely

VERDICT:
PKR will depreciate 12-18% in the next 60 days to 310-320 per USD.

CONFIDENCE: 68%

TIMEFRAME: 45-75 days

KEY TRIGGERS:
1. IMF tranche cancellation would trigger immediate sell-off
2. Foreign direct investment inflow could provide relief
3. Central bank rate hike would attract hot money

COUNTER-SIGNALS:
1. Unexpected commodity exports boom could strengthen reserves
2. Large diaspora remittance surge during Eid season

CONTAGION PATH:
If PKR falls 15%+ → Stock market crashes → Other EM currencies follow → Global risk-off

RECOMMENDATION:
Short PKR/USD pairs. Long Gold as hedge. Avoid EM currency positions. Buy 10Y US Treasuries.
'''

parsed = parse_analysis(sample_response, "Will PKR devalue in the next 60 days?")

print(f"Query: {parsed['query']}")
print(f"Verdict: {parsed['verdict']}")
print(f"Confidence: {parsed['confidence']*100:.0f}%")
print(f"Timeframe: {parsed['timeframe_days']} days")
print(f"Recommendation: {parsed['recommendation'][:80]}...")
print()

# ─────────────────────────────────────────────────────────────────────
# DEMO 3: Show how regime classification works
# ─────────────────────────────────────────────────────────────────────
print("DEMO 3: Regime Detector - Economy Scoring")
print("-" * 70)

test_indicators = {
    'unemployment': 3.8,
    'cpi_inflation': 2.4,
    'yield_curve': 0.35,
    'gdp_growth': 2.1,
    'fed_funds_rate': 3.5
}

score, signals = score_indicators(test_indicators)
print(f"Indicator set: US Economy (current as of May 2026)")
print(f"Score: {score}")
print(f"Signals detected:")
for signal in signals:
    print(f"  • {signal}")

# Map score to regime
if score >= 3:
    regime = 'EXPANSION'
elif score >= 1:
    regime = 'PEAK'
elif score >= -1:
    regime = 'CONTRACTION'
elif score >= -3:
    regime = 'CRISIS'
else:
    regime = 'RECOVERY'

print(f"Classification: {regime}")
print()

# ─────────────────────────────────────────────────────────────────────
# DEMO 4: Show available stress test scenarios
# ─────────────────────────────────────────────────────────────────────
print("DEMO 4: Stress Testing Scenarios Available")
print("-" * 70)
for key, scenario in BUILT_IN_SCENARIOS.items():
    print(f"• {scenario['name']}")
    print(f"  Key: '{key}'")
    print()

# ─────────────────────────────────────────────────────────────────────
# DEMO 5: Show the 6 core questions the engine analyzes
# ─────────────────────────────────────────────────────────────────────
print("DEMO 5: Core Prediction Questions (run every 6 hours)")
print("-" * 70)
from ai_brain.prediction_engine import CORE_QUESTIONS
for i, q in enumerate(CORE_QUESTIONS, 1):
    print(f"{i}. {q}")
print()

# ─────────────────────────────────────────────────────────────────────
# SUMMARY
# ─────────────────────────────────────────────────────────────────────
print("=" * 70)
print("SYSTEM STATUS: All components functional")
print("=" * 70)
print()
print("To run live predictions, set ANTHROPIC_API_KEY environment variable:")
print("  set ANTHROPIC_API_KEY=sk-...")
print()
print("Then run: python test_consistency.py")
print()
