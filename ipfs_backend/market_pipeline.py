"""
Market Analysis Pipeline Scheduler
Runs data fetching and AI analysis every 15 minutes
Saves results to IPFS via the IPFS Manager
"""

import os
import json
import logging
from datetime import datetime
from threading import Thread
import time
from dotenv import load_dotenv
import schedule

from data_fetcher import DataFetcher
from ai_analyzer import AIAnalyzer
from ipfs_manager import add_ipfs_entry

load_dotenv()

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


class MarketAnalysisPipeline:
    """Orchestrates data fetching, AI analysis, and IPFS storage"""
    
    def __init__(self):
        self.fetcher = DataFetcher()
        self.analyzer = AIAnalyzer()
        self.is_running = False
        self.pipeline_interval = int(os.getenv('PIPELINE_INTERVAL_MINUTES', 15))
        self.execution_count = 0
        
    def run_pipeline(self):
        """Execute complete analysis pipeline"""
        try:
            self.execution_count += 1
            logger.info("=" * 80)
            logger.info(f"PIPELINE EXECUTION #{self.execution_count}")
            logger.info(f"Time: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
            logger.info("=" * 80)
            
            # Step 1: Fetch market data
            logger.info("STEP 1: Fetching market data...")
            market_data = self.fetcher.fetch_all_data()
            
            if not market_data:
                logger.error("Failed to fetch market data")
                return None
            
            logger.info("✓ Market data fetched successfully")
            
            # Step 2: Analyze with AI
            logger.info("\nSTEP 2: Running AI analysis...")
            analysis_results = self.analyzer.analyze_all(market_data)
            
            if not analysis_results or 'error' in analysis_results:
                logger.error("AI analysis failed")
                return None
            
            logger.info("✓ AI analysis completed")
            
            # Step 3: Combine results
            logger.info("\nSTEP 3: Combining results...")
            combined_result = {
                'execution_id': f"pipeline_{self.execution_count}_{int(time.time())}",
                'timestamp': datetime.now().isoformat(),
                'market_data': market_data,
                'ai_analysis': analysis_results,
                'pipeline_metadata': {
                    'execution_number': self.execution_count,
                    'interval_minutes': self.pipeline_interval
                }
            }
            
            # Step 4: Save to IPFS
            logger.info("\nSTEP 4: Saving to IPFS...")
            ipfs_entry = self._save_to_ipfs(combined_result)
            
            if ipfs_entry:
                logger.info(f"✓ Saved to IPFS: {ipfs_entry.get('id')}")
            else:
                logger.error("Failed to save to IPFS")
                return None
            
            logger.info("\n" + "=" * 80)
            logger.info("PIPELINE EXECUTION COMPLETED SUCCESSFULLY")
            logger.info("=" * 80 + "\n")
            
            return combined_result
            
        except Exception as e:
            logger.error(f"Pipeline execution error: {str(e)}", exc_info=True)
            return None

    def _save_to_ipfs(self, result):
        """Save analysis result to IPFS"""
        try:
            # Create preview text
            preview = f"Market Analysis #{self.execution_count}: {result['timestamp']}"
            
            # Get aggregated insights for description
            aggregation = result.get('ai_analysis', {}).get('aggregation', {})
            
            # Add to IPFS
            entry = add_ipfs_entry(
                entry_type='market_analysis',
                preview=preview,
                data={
                    'market_data': result.get('market_data', {}),
                    'market_data_summary': {
                        'stock_market': result.get('market_data', {}).get('stock_market'),
                        'major_indices_count': len(result.get('market_data', {}).get('major_indices', {})),
                        'news_articles': len(result.get('market_data', {}).get('news', {}).get('articles', []))
                    },
                    'ai_insights': aggregation,
                    'analyses': result.get('ai_analysis', {}).get('analyses', []),
                    'analyses_run': len(result.get('ai_analysis', {}).get('analyses', []))
                }
            )
            
            logger.info(f"IPFS Entry created: {entry}")
            return entry
            
        except Exception as e:
            logger.error(f"Error saving to IPFS: {str(e)}")
            return None

    def schedule_pipeline(self):
        """Schedule pipeline to run every N minutes"""
        logger.info(f"Scheduling pipeline to run every {self.pipeline_interval} minutes")
        
        # Schedule using APScheduler-like syntax with schedule library
        schedule.every(self.pipeline_interval).minutes.do(self.run_pipeline)
        
        logger.info(f"Pipeline scheduled. First execution will occur in {self.pipeline_interval} minutes.")
        
        # Run immediately on startup
        logger.info("Running initial pipeline execution...")
        self.run_pipeline()

    def start(self):
        """Start the scheduler in background thread"""
        if self.is_running:
            logger.warning("Pipeline is already running")
            return
        
        self.is_running = True
        logger.info("Starting Market Analysis Pipeline")
        
        # Schedule the pipeline
        self.schedule_pipeline()
        
        # Start scheduler thread
        scheduler_thread = Thread(target=self._scheduler_loop, daemon=True)
        scheduler_thread.start()
        
        logger.info("Pipeline started in background thread")
        return scheduler_thread

    def _scheduler_loop(self):
        """Main scheduler loop"""
        try:
            while self.is_running:
                schedule.run_pending()
                time.sleep(60)  # Check every minute
        except Exception as e:
            logger.error(f"Scheduler loop error: {str(e)}")

    def stop(self):
        """Stop the scheduler"""
        self.is_running = False
        logger.info("Pipeline scheduler stopped")

    def get_status(self):
        """Get current pipeline status"""
        return {
            'is_running': self.is_running,
            'execution_count': self.execution_count,
            'interval_minutes': self.pipeline_interval,
            'status': 'active' if self.is_running else 'inactive'
        }


# Global pipeline instance
pipeline = None


def init_pipeline():
    """Initialize and start the pipeline"""
    global pipeline
    pipeline = MarketAnalysisPipeline()
    pipeline.start()
    return pipeline


def get_pipeline():
    """Get the global pipeline instance"""
    return pipeline


if __name__ == "__main__":
    # Start the pipeline
    pipeline = MarketAnalysisPipeline()
    scheduler_thread = pipeline.start()
    
    # Keep the main thread alive
    try:
        logger.info("Pipeline is running. Press Ctrl+C to stop.")
        while True:
            time.sleep(1)
    except KeyboardInterrupt:
        logger.info("Shutting down pipeline...")
        pipeline.stop()
        logger.info("Pipeline stopped")
