# data-pipeline/scheduler.py
# ─────────────────────────────────────────────────────────────────────
# Scheduler for RMIDT data pipeline and brain jobs
# Integrates regime detection and prediction engine
# ─────────────────────────────────────────────────────────────────────
from apscheduler.schedulers.background import BackgroundScheduler
from datetime import datetime
import sys
import os

sys.path.append(os.path.join(os.path.dirname(__file__), '..'))

# Initialize scheduler
scheduler = BackgroundScheduler()

# ─────────────────────────────────────────────────────────────────────
# Import Brain Functions (graceful handling if not fully initialized)
# ─────────────────────────────────────────────────────────────────────
try:
    from ai_brain.prediction_engine import generate_all_predictions
    from ai_brain.regime_detector import classify_all_regimes
    BRAIN_AVAILABLE = True
except ImportError as e:
    print(f'Warning: Brain imports not available yet: {e}')
    BRAIN_AVAILABLE = False
    
    def generate_all_predictions():
        print(f'[{datetime.utcnow()}] Prediction engine not yet available')
        return []
    
    def classify_all_regimes():
        print(f'[{datetime.utcnow()}] Regime detector not yet available')
        return {}

# ─────────────────────────────────────────────────────────────────────
# SCHEDULED JOBS
# ─────────────────────────────────────────────────────────────────────

# Run regime detection every 30 minutes (fast — no LLM call needed)
@scheduler.scheduled_job('interval', minutes=30)
def run_regime_detection():
    print(f'[{datetime.utcnow()}] Running regime detection...')
    try:
        classify_all_regimes()
    except Exception as e:
        print(f'  ERROR in regime detection: {e}')

# Run full prediction engine every 6 hours (uses LLM — slower)
@scheduler.scheduled_job('interval', hours=6)
def run_prediction_engine():
    print(f'[{datetime.utcnow()}] Running prediction engine...')
    try:
        generate_all_predictions()
    except Exception as e:
        print(f'  ERROR in prediction engine: {e}')

# ─────────────────────────────────────────────────────────────────────
# Scheduler Management
# ─────────────────────────────────────────────────────────────────────

def start_scheduler():
    '''Start the background scheduler.'''
    if not scheduler.running:
        scheduler.start()
        print(f'[{datetime.utcnow()}] Scheduler started')

def stop_scheduler():
    '''Stop the background scheduler.'''
    if scheduler.running:
        scheduler.shutdown()
        print(f'[{datetime.utcnow()}] Scheduler stopped')

if __name__ == '__main__':
    print(f'RMIDT Scheduler initialized at {datetime.utcnow().isoformat()}')
    print(f'Brain available: {BRAIN_AVAILABLE}')
    print('Scheduled jobs:')
    print('  - Regime detection: every 30 minutes')
    print('  - Prediction engine: every 6 hours')
    print()
    print('To use: start_scheduler() / stop_scheduler()')
