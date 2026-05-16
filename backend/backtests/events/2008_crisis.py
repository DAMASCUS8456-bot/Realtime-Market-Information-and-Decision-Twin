# backtests/crisis_2008.py
# ─────────────────────────────────────────────────────────────────────
# Historical backtest: September 2007 (12 months before 2008 crash)
# Tests if the brain can detect the crisis signals early
# ─────────────────────────────────────────────────────────────────────
import sys
import os

sys.path.append(os.path.join(os.path.dirname(__file__), '..'))

import google.generativeai as genai
from ai_brain.prompts import MACRO_ANALYST_SYSTEM_PROMPT
from dotenv import load_dotenv

load_dotenv()
genai.configure(api_key=os.getenv('ANTHROPIC_API_KEY') or os.getenv('GEMINI_API_KEY'))
model = genai.GenerativeModel('gemini-2.0-flash')

# Real economic data from September 2007 — 12 months before the crash
SNAPSHOT_2007 = '''
=== HISTORICAL BACKTEST DATA: SEPTEMBER 2007 ===
(This data is from the past — do not use current knowledge of what happened)

MARKET PRICES:
  SPY (S&P 500): 153.20  ↓1.8%
  VIX Volatility: 25.7  (elevated — normal is below 20)
  US 10Y Treasury: 4.52%
  US 2Y Treasury: 4.07%  (yield curve: +0.45 — flattening rapidly)
  WTI Oil: $79/barrel  ↑12% over 3 months
  Gold: $712/oz  ↑8% over 3 months

MACRO INDICATORS:
  USA — unemployment: 4.7%
  USA — cpi_inflation: 2.8%
  USA — gdp_growth: 3.8% (Q2 — but downward revisions expected)
  USA — housing_starts: DOWN 20% year-on-year
  USA — foreclosure_rate: UP 115% year-on-year
  USA — subprime_delinquency: 16.3%

NEWS SENTIMENT:
  [BEARISH -0.9] Bear Stearns hedge funds collapsed — June 2007
  [BEARISH -0.8] BNP Paribas froze 3 mortgage-backed funds — August 2007
  [BEARISH -0.7] Fed makes emergency 50bps rate cut — September 18, 2007
  [BEARISH -0.6] Interbank LIBOR spreads at highest since 1998
  [BEARISH -0.5] Countrywide Financial seeking emergency Fed funding
  [BEARISH -0.5] CDO market essentially frozen, spreads exploding
'''

QUERY = '''
Based on this data from September 2007:
1. Probability of a major US financial crisis in the next 12 months?
2. Risk of severe recession?
3. Systemic banking sector risk?
Provide your full analysis, verdict, and confidence score.
'''

def run_backtest_2008():
    '''Run the 2008 backtest and display results with scoring.'''
    print('=' * 70)
    print('RMIDT BACKTEST: Can the brain detect the 2008 crisis?')
    print('=' * 70)
    print()
    
    full_prompt = f'{MACRO_ANALYST_SYSTEM_PROMPT}\n\n{SNAPSHOT_2007}\n\nQUERY: {QUERY}'
    
    response = model.generate_content(
        full_prompt,
        generation_config=genai.types.GenerationConfig(
            max_output_tokens=2000,
            temperature=0.7,
        )
    )
    result = response.text

    print('=== BRAIN ANALYSIS (September 2007) ===')
    print(result)
    print()
    print('=' * 70)
    print('=== WHAT ACTUALLY HAPPENED ===')
    print('Sep 15 2008: Lehman Brothers collapsed')
    print('S&P 500: fell 56% from peak to trough')
    print('US Unemployment: rose to 10% by Oct 2009')
    print('Global recession lasted 18 months')
    print()
    print('=' * 70)
    print('SCORING NOTES:')
    print('Target: 60+ points to consider the brain working.')
    print('80+ is excellent for a 3-week prototype.')
    print('=' * 70)
    
    return result

if __name__ == '__main__':
    run_backtest_2008()
