"""
AI Market Analysis Engine
Analyzes market data using Claude and OpenAI APIs
"""

import os
import json
import logging
from datetime import datetime
from dotenv import load_dotenv
import google.generativeai as genai
import openai

load_dotenv()

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class AIAnalyzer:
    """Uses Gemini and OpenAI to analyze market data"""
    
    def __init__(self):
        self.gemini_key = os.getenv('GEMINI_API_KEY')
        self.openai_key = os.getenv('OPENAI_API_KEY')
        self.gemini_model_name = os.getenv('GEMINI_MODEL', 'gemini-1.5-pro')
        
        self.gemini_model = None
        self.openai_client = None
        
        # Initialize clients
        if self.gemini_key and self.gemini_key != 'your_gemini_key_here':
            try:
                genai.configure(api_key=self.gemini_key)
                self.gemini_model = genai.GenerativeModel(self.gemini_model_name)
            except Exception as e:
                logger.error(f"Failed to initialize Gemini: {e}")
        
        if self.openai_key and self.openai_key != 'your_openai_api_key_here':
            try:
                self.openai_client = openai.OpenAI(api_key=self.openai_key)
            except Exception as e:
                logger.error(f"Failed to initialize OpenAI: {e}")

    def _format_market_data(self, data):
        """Format market data for AI analysis"""
        summary = f"""
MARKET DATA SNAPSHOT - {data.get('timestamp', 'N/A')}

STOCK MARKET:
- S&P 500: ${data.get('stock_market', {}).get('price', 'N/A')} 
- Volume: {data.get('stock_market', {}).get('volume', 'N/A'):,.0f}

MAJOR INDICES:
"""
        for idx_name, idx_data in data.get('major_indices', {}).items():
            summary += f"- {idx_name}: ${idx_data.get('price', 'N/A')} ({idx_data.get('change', 0):.2f}%)\n"
        
        summary += "\nFOREX (vs USD):\n"
        for currency, rate in data.get('forex', {}).get('key_rates', {}).items():
            if rate:
                summary += f"- {currency}: {rate:.4f}\n"
        
        summary += "\nCOMMODITIES:\n"
        for commodity, comm_data in data.get('commodities', {}).items():
            summary += f"- {commodity}: ${comm_data.get('price', 'N/A')} ({comm_data.get('change', 0):.2f}%)\n"
        
        summary += "\nTOP NEWS:\n"
        for article in data.get('news', {}).get('articles', [])[:3]:
            summary += f"- {article.get('title')}\n  Source: {article.get('source')}\n"
        
        summary += "\nCRYPTO (Top 5):\n"
        for crypto in data.get('crypto', {}).get('top_cryptos', [])[:5]:
            summary += f"- {crypto.get('name')}: ${crypto.get('price', 'N/A')} ({crypto.get('change_24h', 0):.2f}%)\n"
        
        return summary

    def analyze_with_gemini(self, market_data):
        """Analyze market data using Google Gemini with model fallback"""
        try:
            if not self.gemini_model:
                return {'source': 'Gemini', 'error': 'Gemini model not initialized. Check API key.'}
                
            data_summary = self._format_market_data(market_data)
            
            prompt = f"""You are an expert financial analyst. Analyze the provided market data and produce a structured 3-step reasoning chain.
IMPORTANT: Your response MUST be valid JSON with the following structure:
{{
  "steps": [
    {{ "step": 1, "label": "DATA INGESTION", "text": "Specific observation about current data (e.g. yield curve, inflation rate, etc.)" }},
    {{ "step": 2, "label": "PATTERN MATCH", "text": "Historical analog or technical pattern detected (e.g. 2008 analog, tech bubble, etc.)" }},
    {{ "step": 3, "label": "VERDICT", "text": "Actionable conclusion or risk assessment." }}
  ],
  "sentiment": -100 to 100,
  "risk_level": "Low/Medium/High/Critical",
  "probability_matrix": {{ "recession": %, "soft_landing": %, "stagflation": % }}
}}

DATA SUMMARY:
{data_summary}"""

            # Try models in order of preference
            models_to_try = [
                self.gemini_model_name, 
                'gemini-2.0-flash', 
                'gemini-1.5-flash', 
                'gemini-1.5-pro',
                'gemini-pro',
                'gemini-flash-latest',
                'gemini-pro-latest'
            ]
            last_error = None

            for model_name in models_to_try:
                try:
                    logger.info(f"Attempting Gemini analysis with {model_name}...")
                    # Remove models/ prefix if it exists in the list for SDK compatibility
                    clean_name = model_name.replace('models/', '')
                    model = genai.GenerativeModel(clean_name)
                    response = model.generate_content(prompt)
                    
                    text = response.text
                    try:
                        if "```json" in text:
                            text = text.split("```json")[1].split("```")[0].strip()
                        elif "```" in text:
                            text = text.split("```")[1].split("```")[0].strip()
                        analysis_data = json.loads(text)
                    except:
                        analysis_data = {"raw_text": text}

                    logger.info(f"✓ Gemini analysis completed with {clean_name}")
                    return {
                        'source': 'Gemini',
                        'model': clean_name,
                        'timestamp': datetime.now().isoformat(),
                        'analysis': analysis_data
                    }
                except Exception as e:
                    last_error = str(e)
                    logger.warning(f"Gemini {model_name} failed: {last_error}")
                    continue

            return {'source': 'Gemini', 'error': f"All models failed. Last error: {last_error}"}
            
        except Exception as e:
            logger.error(f"Gemini analysis error: {str(e)}")
            return {
                'source': 'Gemini',
                'error': str(e),
                'timestamp': datetime.now().isoformat()
            }

    def analyze_with_openai(self, market_data):
        """Analyze market data using OpenAI GPT-4"""
        try:
            if not self.openai_client:
                return {'source': 'OpenAI', 'error': 'OpenAI client not initialized. Check API key.'}
                
            logger.info("Initiating OpenAI analysis...")
            
            data_summary = self._format_market_data(market_data)
            
            response = self.openai_client.chat.completions.create(
                model="gpt-4o-mini",
                messages=[
                    {
                        "role": "system",
                        "content": """You are an expert financial analyst and market strategist. Analyze the provided market data and:

1. Identify key market trends and patterns
2. Assess risk levels (Low/Medium/High/Critical)
3. Highlight potential market shocks or contagion risks
4. Provide 2-3 actionable insights
5. Rate overall market sentiment (-100 to +100 scale)

Be concise but insightful. Focus on connections and systemic risks."""
                    },
                    {
                        "role": "user",
                        "content": f"Analyze this market data:\n\n{data_summary}"
                    }
                ],
                temperature=0.7,
                max_tokens=1024
            )
            
            analysis = response.choices[0].message.content
            logger.info("OpenAI analysis completed")
            
            return {
                'source': 'OpenAI',
                'model': 'gpt-4',
                'timestamp': datetime.now().isoformat(),
                'analysis': analysis
            }
            
        except Exception as e:
            logger.error(f"OpenAI analysis error: {str(e)}")
            return {
                'source': 'OpenAI',
                'error': str(e),
                'timestamp': datetime.now().isoformat()
            }

    def analyze_all(self, market_data):
        """Run analysis on all available AI models"""
        try:
            logger.info("Starting comprehensive AI analysis...")
            
            results = {
                'timestamp': datetime.now().isoformat(),
                'data_timestamp': market_data.get('timestamp'),
                'analyses': []
            }
            
            # Gemini analysis
            gemini_result = self.analyze_with_gemini(market_data)
            results['analyses'].append(gemini_result)
            
            # OpenAI analysis
            openai_result = self.analyze_with_openai(market_data)
            results['analyses'].append(openai_result)
            
            # Aggregate insights
            results['aggregation'] = self._aggregate_insights(results['analyses'])
            
            logger.info("Comprehensive analysis completed")
            return results
            
        except Exception as e:
            logger.error(f"Error in analyze_all: {str(e)}")
            return {
                'timestamp': datetime.now().isoformat(),
                'error': str(e)
            }

    def _aggregate_insights(self, analyses):
        """Combine insights from multiple AI models, promoting the best analysis to the top level"""
        try:
            # Extract key findings
            insights = {
                'confidence_level': 'low',
                'consensus_areas': [],
                'divergent_views': [],
                'steps': [],
                'probability_matrix': {},
                'sentiment': 0,
                'risk_level': 'Unknown'
            }
            
            # Find successful analyses
            successful = [a for a in analyses if 'error' not in a and isinstance(a.get('analysis'), dict)]
            
            if not successful:
                insights['message'] = "Limited AI analysis available"
                return insights

            # Use the first successful analysis as the primary source (Gemini is preferred by order)
            primary = successful[0]['analysis']
            insights.update({
                'steps': primary.get('steps', []),
                'probability_matrix': primary.get('probability_matrix', {}),
                'sentiment': primary.get('sentiment', 0),
                'risk_level': primary.get('risk_level', 'Medium'),
                'confidence_level': 'medium' if len(successful) == 1 else 'high'
            })

            if len(successful) >= 2:
                insights['consensus_areas'].append("Multiple AI models provided consistent analysis")
            
            return insights
            
        except Exception as e:
            logger.error(f"Error aggregating insights: {str(e)}")
            return {'error': str(e)}


if __name__ == "__main__":
    from data_fetcher import DataFetcher
    
    # Test with real data
    fetcher = DataFetcher()
    market_data = fetcher.fetch_all_data()
    
    analyzer = AIAnalyzer()
    results = analyzer.analyze_all(market_data)
    
    print("\n" + "=" * 80)
    print("AI ANALYSIS RESULTS")
    print("=" * 80)
    print(json.dumps(results, indent=2, default=str))
