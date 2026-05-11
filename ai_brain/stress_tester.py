# ai-brain/stress_tester.py
# ─────────────────────────────────────────────────────────────────────
# Stress testing framework with built-in economic shock scenarios
# ─────────────────────────────────────────────────────────────────────
import sys
import os

sys.path.insert(0, os.path.dirname(__file__))
from reasoning_brain import analyze

# ── Built-in scenarios ────────────────────────────────────────────────
BUILT_IN_SCENARIOS = {
    'fed_hike_75bps': {
        'name': 'Fed Emergency Rate Hike +75bps',
        'description': 'The US Federal Reserve raises interest rates by 75 basis '
                      'points in an unscheduled emergency move tomorrow morning.'
    },
    'china_hard_landing': {
        'name': 'China GDP Falls to 3.5%',
        'description': 'China announces Q2 GDP growth of 3.5% — far below the '
                      'official 5% target — triggering a global growth scare.'
    },
    'oil_spike_140': {
        'name': 'Oil Price Shock to $140',
        'description': 'A major geopolitical conflict closes the Strait of Hormuz, '
                      'causing oil to spike to $140/barrel within 72 hours.'
    },
    'pakistan_imf_collapse': {
        'name': 'Pakistan IMF Program Collapse',
        'description': 'Pakistan fails IMF program conditions and the $3B tranche '
                      'is cancelled indefinitely, with no alternative financing.'
    },
    'us_bank_failure': {
        'name': 'Major US Bank Collapse',
        'description': 'A top-10 US bank announces insolvency due to commercial '
                      'real estate losses, triggering a bank run across regionals.'
    },
    'eu_energy_crisis': {
        'name': 'European Energy Crisis',
        'description': 'Russian gas supply to Europe is permanently cut. European '
                      'natural gas prices spike 300% within one week.'
    },
}

def build_stress_query(shock_description: str) -> str:
    '''Wrap a shock description in a structured stress test query.'''
    return f'''
STRESS TEST SCENARIO:
{shock_description}

Analyze the FULL cascade of consequences from this shock.
Assume it happens exactly as described, starting tomorrow.
Trace the contagion step by step:

1. Immediate impact (first 48 hours): which markets, currencies, rates move?
2. Short-term cascade (1-4 weeks): which economies, institutions get hit?
3. Secondary contagion (1-3 months): what breaks as a result of #2?
4. Which historical crisis does this most closely resemble?
5. What policy responses would we see from the Fed, ECB, IMF?
6. What are the safe haven assets to hold through this?
'''

def run_stress_test(scenario_key: str = None, custom_scenario: str = None) -> dict:
    '''
    Run a named or custom stress test scenario.

    Args:
        scenario_key     — Key from BUILT_IN_SCENARIOS dict
        custom_scenario  — Free-text shock description (overrides scenario_key)

    Returns same dict format as reasoning_brain.analyze()
    '''
    if custom_scenario:
        shock = custom_scenario
        scenario_name = 'Custom Scenario'
    elif scenario_key and scenario_key in BUILT_IN_SCENARIOS:
        scenario_data = BUILT_IN_SCENARIOS[scenario_key]
        shock = scenario_data['description']
        scenario_name = scenario_data['name']
    else:
        return {
            'error': f'Unknown scenario key: {scenario_key}. '
                    f'Use one of: {list(BUILT_IN_SCENARIOS.keys())}'
        }

    query = build_stress_query(shock)
    result = analyze(query, is_stress_test=True)
    result['scenario_name'] = scenario_name
    result['scenario_shock'] = shock
    return result

if __name__ == '__main__':
    print('Running stress test: Fed Emergency Hike...')
    result = run_stress_test('fed_hike_75bps')
    print(f'Scenario: {result.get("scenario_name", "Unknown")}')
    print(f'Verdict:  {result.get("verdict", "No verdict")}')
    print(f'Contagion path: {result.get("contagion_path", "N/A")[:200]}...')
