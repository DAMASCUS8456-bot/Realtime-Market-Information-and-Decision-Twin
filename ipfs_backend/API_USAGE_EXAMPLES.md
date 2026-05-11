"""
API Usage Examples
How to use the Market Analysis Pipeline APIs from React/JavaScript
"""

# ============================================================================
# JAVASCRIPT / REACT EXAMPLES
# ============================================================================

"""
// 1. Get Pipeline Status
// =====================================================

async function getPipelineStatus() {
  const response = await fetch('http://localhost:5000/api/analysis/status');
  const data = await response.json();
  
  console.log('Pipeline running:', data.data.is_running);
  console.log('Executions:', data.data.execution_count);
  console.log('Interval:', data.data.interval_minutes, 'minutes');
  
  return data.data;
}

// Usage:
// const status = await getPipelineStatus();


// 2. Get Latest Market Analysis
// =====================================================

async function getLatestAnalysis() {
  const response = await fetch('http://localhost:5000/api/analysis/latest');
  const data = await response.json();
  
  if (data.data) {
    console.log('Analysis ID:', data.data.id);
    console.log('Timestamp:', data.data.timestamp);
    console.log('Type:', data.data.type);
    console.log('Preview:', data.data.preview);
  }
  
  return data.data;
}

// Usage:
// const latest = await getLatestAnalysis();


// 3. Get Market Insights
// =====================================================

async function getMarketInsights() {
  const response = await fetch('http://localhost:5000/api/analysis/insights');
  const data = await response.json();
  
  if (data.data) {
    const insights = data.data;
    
    // Market data summary
    console.log('Stock Data:', insights.market_data);
    
    // AI insights
    console.log('Confidence:', insights.ai_insights.confidence_level);
    console.log('Consensus:', insights.ai_insights.consensus_areas);
    
    // Number of AI models used
    console.log('Analyses run:', insights.analyses_count);
  }
  
  return data.data;
}

// Usage:
// const insights = await getMarketInsights();


// 4. Get All Analysis History
// =====================================================

async function getAllAnalysis() {
  const response = await fetch('http://localhost:5000/api/analysis/entries');
  const data = await response.json();
  
  console.log('Total analyses:', data.count);
  
  // List all
  data.data.forEach((entry, index) => {
    console.log(`${index + 1}. ${entry.preview} - ${entry.timestamp}`);
  });
  
  return data.data;
}

// Usage:
// const all = await getAllAnalysis();


// 5. Get Specific Analysis Entry
// =====================================================

async function getAnalysisById(entryId) {
  const response = await fetch(`http://localhost:5000/api/analysis/entries/${entryId}`);
  const data = await response.json();
  
  if (data.success) {
    const entry = data.data;
    console.log('Entry ID:', entry.id);
    console.log('Created:', entry.timestamp);
    console.log('Data:', entry.data);
  }
  
  return data.data;
}

// Usage:
// const entry = await getAnalysisById('some-entry-id');


// 6. Manually Trigger Analysis
// =====================================================

async function triggerAnalysisNow() {
  const response = await fetch('http://localhost:5000/api/analysis/run', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    }
  });
  const data = await response.json();
  
  if (data.success) {
    console.log('Analysis triggered:', data.data.execution_id);
  } else {
    console.error('Failed:', data.error);
  }
  
  return data;
}

// Usage:
// await triggerAnalysisNow();


// 7. REACT COMPONENT EXAMPLE
// =====================================================

// src/components/MarketAnalysisDashboard.jsx

import React, { useEffect, useState } from 'react';

export function MarketAnalysisDashboard() {
  const [analysis, setAnalysis] = useState(null);
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Fetch data on mount
    fetchAnalysisData();

    // Refresh every minute
    const interval = setInterval(fetchAnalysisData, 60000);
    return () => clearInterval(interval);
  }, []);

  const fetchAnalysisData = async () => {
    try {
      setLoading(true);
      
      // Get pipeline status
      const statusRes = await fetch('http://localhost:5000/api/analysis/status');
      const statusData = await statusRes.json();
      setStatus(statusData.data);

      // Get latest insights
      const insightsRes = await fetch('http://localhost:5000/api/analysis/insights');
      const insightsData = await insightsRes.json();
      setAnalysis(insightsData.data);
      
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Loading market analysis...</div>;
  if (error) return <div>Error: {error}</div>;
  if (!analysis) return <div>No analysis data available yet</div>;

  return (
    <div className="market-analysis-dashboard">
      <h2>Market Analysis Dashboard</h2>

      {/* Pipeline Status */}
      <div className="status-card">
        <h3>Pipeline Status</h3>
        <p>Status: {status?.status}</p>
        <p>Executions: {status?.execution_count}</p>
        <p>Interval: {status?.interval_minutes} minutes</p>
      </div>

      {/* Latest Analysis */}
      <div className="analysis-card">
        <h3>Latest Analysis</h3>
        <p>Timestamp: {analysis.timestamp}</p>

        {/* Market Data */}
        <div className="market-data">
          <h4>Market Data</h4>
          <pre>{JSON.stringify(analysis.market_data, null, 2)}</pre>
        </div>

        {/* AI Insights */}
        <div className="ai-insights">
          <h4>AI Insights</h4>
          <p><strong>Confidence:</strong> {analysis.ai_insights.confidence_level}</p>
          <p><strong>Analyses Used:</strong> {analysis.analyses_count} models</p>
          
          {analysis.ai_insights.consensus_areas?.length > 0 && (
            <div>
              <strong>Consensus Areas:</strong>
              <ul>
                {analysis.ai_insights.consensus_areas.map((area, i) => (
                  <li key={i}>{area}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Action Button */}
      <button onClick={triggerAnalysisNow}>
        Run Analysis Now
      </button>
    </div>
  );
}


// 8. API INTEGRATION SERVICE
// =====================================================

// src/services/analysisApi.js

const API_BASE = 'http://localhost:5000/api';

export const analysisApi = {
  // Get pipeline status
  async getStatus() {
    const res = await fetch(`${API_BASE}/analysis/status`);
    return res.json();
  },

  // Get latest analysis
  async getLatest() {
    const res = await fetch(`${API_BASE}/analysis/latest`);
    return res.json();
  },

  // Get market insights
  async getInsights() {
    const res = await fetch(`${API_BASE}/analysis/insights`);
    return res.json();
  },

  // Get analysis history
  async getHistory(limit = 10) {
    const res = await fetch(`${API_BASE}/analysis/entries`);
    const data = await res.json();
    return data.data?.slice(0, limit) || [];
  },

  // Get specific entry
  async getEntry(id) {
    const res = await fetch(`${API_BASE}/analysis/entries/${id}`);
    return res.json();
  },

  // Trigger analysis manually
  async runNow() {
    const res = await fetch(`${API_BASE}/analysis/run`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    });
    return res.json();
  },

  // Get IPFS ledger
  async getIpfsStats() {
    const res = await fetch(`${API_BASE}/ipfs/stats`);
    return res.json();
  }
};

// Usage in React:
// import { analysisApi } from './services/analysisApi';
// const insights = await analysisApi.getInsights();


// 9. ERROR HANDLING
// =====================================================

async function fetchWithErrorHandling(url) {
  try {
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    
    if (!data.success) {
      throw new Error(data.error || 'Unknown error');
    }
    
    return data.data;
    
  } catch (error) {
    console.error('API Error:', error.message);
    throw error;
  }
}


// 10. POLLING FOR UPDATES
// =====================================================

function pollForLatestAnalysis(intervalMs = 60000) {
  const interval = setInterval(async () => {
    try {
      const latest = await analysisApi.getLatest();
      
      if (latest) {
        console.log('New analysis available:', latest.id);
        // Update UI with new data
        onNewAnalysis(latest);
      }
    } catch (error) {
      console.error('Poll error:', error);
    }
  }, intervalMs);

  // Return cleanup function
  return () => clearInterval(interval);
}

// Usage:
// const stopPolling = pollForLatestAnalysis(60000); // Poll every 60 seconds
// stopPolling(); // Stop polling when needed
"""

# ============================================================================
# PYTHON EXAMPLES
# ============================================================================

"""
# 1. Fetch from Pipeline API

import requests
import json

API_BASE = 'http://localhost:5000/api'

# Get pipeline status
response = requests.get(f'{API_BASE}/analysis/status')
status = response.json()
print(f"Pipeline running: {status['data']['is_running']}")

# Get latest analysis
response = requests.get(f'{API_BASE}/analysis/latest')
analysis = response.json()
print(json.dumps(analysis['data'], indent=2))

# Get market insights
response = requests.get(f'{API_BASE}/analysis/insights')
insights = response.json()
print(f"Confidence: {insights['data']['ai_insights']['confidence_level']}")

# Trigger analysis
response = requests.post(f'{API_BASE}/analysis/run')
result = response.json()
print(f"Analysis triggered: {result['data']['execution_id']}")


# 2. Get Analysis History

def get_analysis_history(limit=5):
    response = requests.get(f'{API_BASE}/analysis/entries')
    data = response.json()
    
    entries = data['data'][:limit]
    for i, entry in enumerate(entries, 1):
        print(f"{i}. {entry['preview']} - {entry['timestamp']}")
    
    return entries


# 3. Process Analysis Results

def process_latest_analysis():
    response = requests.get(f'{API_BASE}/analysis/insights')
    data = response.json()
    
    if not data['success']:
        print("Error:", data['error'])
        return
    
    insights = data['data']
    
    # Extract market data
    market_data = insights['market_data']
    print(f"S&P 500: ${market_data['price']}")
    
    # Extract AI insights
    ai_insights = insights['ai_insights']
    print(f"Confidence level: {ai_insights['confidence_level']}")
    print(f"Consensus areas: {ai_insights['consensus_areas']}")
    
    # Get analysis details
    print(f"Analyses used: {insights['analyses_count']} AI models")
"""
