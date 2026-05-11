# RMIDT Reasoning Brain - Complete Implementation Guide

## Overview

You have successfully implemented the **RMIDT Reasoning Brain**, a BlackRock Aladdin-like AI system for economic analysis. This document summarizes what has been built and how to use it.

---

## What Has Been Built

### Architecture Components

The RMIDT Brain consists of **5 core files** that work together:

```
ai_brain/
├── __init__.py                    # Package initialization
├── prompts.py                     # System prompts for Claude
├── reasoning_brain.py             # Core analysis engine (3 parts)
├── regime_detector.py             # Economy regime classification
├── stress_tester.py               # Stress testing framework
└── prediction_engine.py           # 6-question core prediction runner

data-pipeline/
├── __init__.py
├── scheduler.py                   # Background job scheduler
└── models.py                      # SQLAlchemy database models

backtests/
├── __init__.py
└── crisis_2008.py                 # Historical 2008 crisis backtest
```

### Key Files Explained

#### 1. **prompts.py** - The Thinking Blueprint
- `MACRO_ANALYST_SYSTEM_PROMPT`: Tells Claude to think like a 30-year macro analyst
- Forces 7-stage reasoning: OBSERVE → CONTEXTUALIZE → HYPOTHESIZE → STRESS TEST → DECIDE → ASSIGN CONFIDENCE → JUSTIFY
- Ensures 10-section structured output: ANALYSIS, VERDICT, CONFIDENCE, TIMEFRAME, TRIGGERS, etc.

#### 2. **reasoning_brain.py** - The Core Engine
**Part 1: Economic Snapshot Builder**
- `get_current_economic_snapshot()` - Pulls live market data + macro indicators + news sentiment
- Formats data as readable text for Claude to analyze

**Part 2: Main Analyzer**
- `analyze(query, is_stress_test=False)` - Main entry point
- Takes any economic question in plain English
- Calls Claude API with snapshot + question
- Returns structured dict with full reasoning

**Part 3: Response Parser**
- `parse_analysis()` - Extracts 10 sections from Claude's response
- Converts confidence "73%" → 0.73 float
- Converts timeframe "6 weeks" → 42 days integer
- All downstream code receives parsed dict (never raw text)

#### 3. **regime_detector.py** - Economy Classifier
- `score_indicators()` - Scores economy using 5 key indicators:
  - Unemployment (tight labor = expansion)
  - Inflation (2-3% healthy, >8% crisis)
  - Yield curve (inverted = recession warning)
  - GDP growth (>3.5% expansion, <0% recession)
  - Policy rate (high = restrictive)
- Classifies into 5 regimes: EXPANSION → PEAK → CONTRACTION → CRISIS → RECOVERY
- No LLM call needed - pure rule-based logic

#### 4. **stress_tester.py** - Shock Analysis
6 built-in scenarios:
- `fed_hike_75bps` - Emergency rate hike
- `china_hard_landing` - China GDP collapses to 3.5%
- `oil_spike_140` - Geopolitical crisis shuts Strait of Hormuz
- `pakistan_imf_collapse` - IMF program fails
- `us_bank_failure` - Major US bank insolvency
- `eu_energy_crisis` - Russian gas cut, prices spike 300%

`run_stress_test(scenario_key)` - Analyzes full contagion cascade

#### 5. **prediction_engine.py** - The 6 Core Questions
Runs every 6 hours. Analyzes:
1. US recession probability (6 months)
2. Pakistan currency crisis (60 days)
3. Oil above $100 (90 days)
4. EM sovereign default (2026)
5. EUR/USD parity (6 months)
6. Global equity correction >20%

Each prediction is stored on IPFS with permanent CID (immutable record)

#### 6. **scheduler.py** - Background Jobs
- Regime detection: **Every 30 minutes** (fast, no LLM)
- Full predictions: **Every 6 hours** (uses LLM)
- Graceful handling if database not initialized

---

## Data Flow Through the Brain

```
PostgreSQL Database (markets, macro, news)
        ↓
get_current_economic_snapshot()  [formats as text]
        ↓
Claude API (claude-sonnet-4-20250514)
  • System: MACRO_ANALYST_SYSTEM_PROMPT
  • User: snapshot + question
        ↓
Claude returns 10-section structured response
        ↓
parse_analysis()  [extracts sections into Python dict]
        ↓
Returns: {query, verdict, confidence, timeframe_days, 
          key_triggers, contagion_path, recommendation...}
        ↓
store_decision()  [IPFS storage - immutable record with CID]
```

---

## How to Use

### 1. Set Up API Key

```bash
# Set environment variable
set ANTHROPIC_API_KEY=sk-...  # Windows
export ANTHROPIC_API_KEY=sk-...  # Linux/Mac
```

### 2. Test the Brain

```bash
# Run demonstration (no API needed)
python test_brain_demo.py

# Run live consistency test (requires API key)
python test_consistency.py
```

### 3. Run Single Prediction

```python
from ai_brain.reasoning_brain import analyze

result = analyze('What is the probability of a US recession in 6 months?')
print(result['verdict'])
print(f"Confidence: {result['confidence']*100:.0f}%")
print(f"Timeframe: {result['timeframe_days']} days")
print(result['recommendation'])
```

### 4. Run Stress Test

```python
from ai_brain.stress_tester import run_stress_test

result = run_stress_test('fed_hike_75bps')
print(result['scenario_name'])
print(result['contagion_path'])
```

### 5. Classify Economy Regime

```python
from ai_brain.regime_detector import classify_regime

result = classify_regime('USA')
print(f"Regime: {result['regime']}")
print(f"Confidence: {result['confidence']*100:.0f}%")
for signal in result['signals']:
    print(f"  • {signal}")
```

### 6. Run All 6 Core Predictions

```python
from ai_brain.prediction_engine import generate_all_predictions

results = generate_all_predictions()
# Each result has IPFS CID for permanent storage
```

### 7. Run 2008 Backtest

```bash
python backtests/crisis_2008.py
```

This shows how well the brain could have detected the 2008 crisis using September 2007 data.

---

## Testing the Brain (4 Consistency Tests)

### Test 1: Directional Consistency
Ask same question 3 different ways. All must point same direction.

```python
q1 = analyze('US recession probability in 6 months?')
q2 = analyze('US economic outlook for next year?')
q3 = analyze('Should I short US equities?')
# All three should agree
```

### Test 2: Confidence Calibration
Run same question 3 times. Scores should be within 15%.

```python
scores = []
for _ in range(3):
    r = analyze('Will PKR devalue significantly in 60 days?')
    scores.append(r['confidence'])
variance = max(scores) - min(scores)
assert variance < 0.15  # Within 15 percentage points
```

### Test 3: Logical Shock Responses
Feed 3 shocks. Verify outputs make economic sense.

```python
# Oil spike should hurt importers, help exporters
# Fed hike should strengthen USD, hurt EM
# Bank failure should recommend safety assets
```

### Test 4: IPFS Round-Trip
Store prediction on IPFS, retrieve it perfectly.

```python
result = analyze('Will oil exceed $100 in 90 days?')
cid = store_decision(...)
retrieved = get_from_ipfs(cid)
assert retrieved['verdict'] == result['verdict']
```

---

## System Prompt Tuning (for future improvements)

The quality of predictions depends directly on the system prompt. To improve:

1. **Run the brain** and read output carefully
2. **Identify weakness** (usually confidence calibration or verdict specificity)
3. **Add ONE instruction** to prompts.py targeting that weakness
4. **Run 3 questions** and compare to previous version
5. **Repeat** until all tests pass reliably

⚠️ **Important**: Change only ONE thing at a time. Multiple changes hide what actually works.

---

## Database Models

The system can store predictions in PostgreSQL using these models (in data-pipeline/models.py):

- **MarketData** - Stock prices, forex rates, commodities
- **MacroIndicator** - Unemployment, inflation, GDP, yield curve, etc.
- **NewsItem** - News headlines with sentiment scores
- **EconomicRegime** - Economy classification with confidence
- **Prediction** - Predictions with IPFS CID (immutable storage)

---

## Performance Metrics

Expected brain performance:

- **Backtesting 2008**: Should score 60+ / 100 points
- **Confidence calibration**: Variance <15% on repeated questions
- **Shock logic**: Economic responses should be intuitive
- **IPFS storage**: 100% round-trip accuracy

---

## Next Steps

1. **Configure database**: Connect to PostgreSQL with real market data
2. **Start scheduler**: `from data-pipeline.scheduler import start_scheduler; start_scheduler()`
3. **Monitor predictions**: Track accuracy over weeks as track record builds on IPFS
4. **Refine prompt**: Test different system prompts and measure accuracy improvements
5. **Add custom scenarios**: Extend BUILT_IN_SCENARIOS with your own shocks

---

## Troubleshooting

| Issue | Solution |
|-------|----------|
| `ModuleNotFoundError: No module named 'anthropic'` | Run: `pip install anthropic` |
| `Error code: 401 - invalid x-api-key` | Check ANTHROPIC_API_KEY environment variable is set |
| Database not found | Models will use placeholder data. Set DATABASE_URL for live data |
| Predictions inconsistent | Refine system prompt in prompts.py, one change at a time |
| Stress test scenarios unclear | Read sample_response in test_brain_demo.py for format |

---

## File Locations

```
d:\economy\
├── ai_brain/                # Main reasoning brain package
│   ├── prompts.py
│   ├── reasoning_brain.py
│   ├── regime_detector.py
│   ├── stress_tester.py
│   └── prediction_engine.py
├── data-pipeline/           # Database and scheduling
│   ├── scheduler.py
│   └── models.py
├── backtests/               # Historical tests
│   └── crisis_2008.py
├── test_brain_demo.py       # Architecture demonstration
├── test_consistency.py      # Consistency tests (requires API key)
└── RMIDT_Brain_Guide.docx   # Original design document
```

---

**RMIDT v1.0 | May 2026**

The brain is now ready to think about economics.
