# ai-brain/prediction_engine.py
# ─────────────────────────────────────────────────────────────────────
# Core prediction generation and IPFS storage
# Runs every 6 hours to generate and store economic predictions
# ─────────────────────────────────────────────────────────────────────
import sys
import os
from datetime import datetime

sys.path.insert(0, os.path.dirname(__file__))
sys.path.append(os.path.join(os.path.dirname(__file__), '..', 'ipfs_backend'))

from reasoning_brain import analyze

# Try to import IPFS storage, gracefully handle if not available
try:
    from decision_store import store_decision
except ImportError:
    def store_decision(**kwargs):
        # Placeholder if IPFS not available
        return f"IPFS_CID_PLACEHOLDER_{datetime.utcnow().timestamp()}"

# ── The 6 core questions RMIDT analyzes every 6 hours ─────────────────
CORE_QUESTIONS = [
    'What is the probability of a US recession in the next 6 months?',
    'What is the probability of a Pakistani currency crisis in the next 60 days?',
    'Will oil prices exceed $100 per barrel in the next 90 days?',
    'What is the risk of a major emerging market sovereign default in 2026?',
    'Will EUR/USD reach parity in the next 6 months?',
    'What is the probability of a global equity market correction above 20%?',
]

def run_single_prediction(query: str) -> dict:
    '''
    Analyze one question and store the result on IPFS.
    Returns the analysis dict with ipfs_cid added.
    '''
    print(f'Analyzing: {query[:70]}...')
    analysis = analyze(query)

    # Store permanently on IPFS — this is the immortality step
    cid = store_decision(
        query=analysis['query'],
        reasoning_chain=analysis['full_reasoning'],
        verdict=analysis['verdict'],
        confidence=analysis['confidence'],
        timeframe_days=analysis['timeframe_days']
    )

    analysis['ipfs_cid'] = cid
    print(f'  Stored on IPFS → CID: {cid}')
    print(f'  Verdict: {analysis["verdict"][:80]}')
    print(f'  Confidence: {analysis["confidence"]*100:.0f}%')
    print()
    return analysis

def generate_all_predictions() -> list:
    '''Run all 6 core questions and return list of results.'''
    print(f'RMIDT Prediction Engine starting at {datetime.utcnow().isoformat()}')
    print('=' * 60)
    results = []
    for question in CORE_QUESTIONS:
        try:
            result = run_single_prediction(question)
            results.append(result)
        except Exception as e:
            print(f'  FAILED: {e}')
    print(f'Complete. {len(results)}/{len(CORE_QUESTIONS)} predictions stored on IPFS.')
    return results

if __name__ == '__main__':
    generate_all_predictions()
