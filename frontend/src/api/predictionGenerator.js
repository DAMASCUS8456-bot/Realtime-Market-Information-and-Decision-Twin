/**
 * PREDICTION GENERATION SERVICE
 * Sends a global economic snapshot to OpenRouter (gpt-4o-mini) and returns
 * a structured array of predictions. Session-cached.
 */

const OPENAI_KEY = import.meta.env.VITE_OPENAI_KEY || process.env.VITE_OPENAI_KEY;
const OPENAI_URL = 'https://openrouter.ai/api/v1/chat/completions';

let cachedPredictions = null;
let cachedSnapshotHash = null;

function hashSnapshot(snapshot) {
  // Simple hash from key values to detect significant changes
  const key = JSON.stringify({
    indices: snapshot.indices.map(i => i?.price),
    commodities: snapshot.commodities.map(c => c?.price),
  });
  let h = 0;
  for (let i = 0; i < key.length; i++) { h = ((h << 5) - h + key.charCodeAt(i)) | 0; }
  return 'snap_' + Math.abs(h).toString(16);
}

function buildSystemPrompt() {
  return `You are a quantitative macro strategist at a systematic global macro fund. Your job is to read live economic data and generate specific, falsifiable predictions about economic events likely to occur within defined timeframes.

RULES:
- Derive predictions EXCLUSIVELY from the data provided. Do not use general knowledge not reflected in the data.
- Every prediction must be specific enough to be objectively verified as correct or incorrect when the timeframe expires.
- Each prediction must state a specific measurable outcome, a specific timeframe, and the data threshold that constitutes the prediction coming true.
- Generate between 8 and 12 predictions depending on data support. Do not pad with weak predictions.
- Output ONLY a valid JSON array of prediction objects. No text outside the array.

CONFIDENCE SCORING:
- Each supporting indicator adds base confidence (8-15 points depending on reliability).
- Each contrary indicator subtracts 5-10 points.
- Missing key data reduces confidence by 10 points per missing indicator.
- Historical analog strength adds 5-15 points.
- Maximum 95, minimum 15.

PREDICTION TYPES (use exactly these strings):
Recession, Currency Crisis, Market Crash, Sovereign Default, Commodity Cycle, Inflation Regime, Banking Stress, Trade Shock, Policy Shift, Contagion

OUTPUT SCHEMA (each element in the array):
{
  "type": "string - one of the types above",
  "country_or_region": "string",
  "prediction_statement": "string - precise falsifiable statement with measurable threshold and timeframe",
  "confidence": number 15-95,
  "timeframe_days": number,
  "timeframe_label": "string e.g. '90 days'",
  "supporting_indicators": [{"indicator":"string","value":"string","explanation":"string"}],
  "contrary_indicators": [{"indicator":"string","value":"string","explanation":"string"}],
  "historical_analog": "string",
  "invalidation_condition": "string",
  "cascade_effects": ["string"],
  "reasoning_summary": "string - paragraph from data to conclusion"
}`;
}

function buildUserMessage(snapshot) {
  let msg = `=== GLOBAL ECONOMIC SNAPSHOT ===\nAssembled: ${snapshot.assembledAt}\n\n`;

  msg += '── MACROECONOMIC INDICATORS BY COUNTRY ──\n';
  for (const [country, indicators] of Object.entries(snapshot.macro)) {
    if (indicators.length === 0) continue;
    msg += `\n${country}:\n`;
    indicators.forEach(ind => {
      msg += `  • ${ind.label}: ${ind.value.toFixed(2)} (${ind.date})\n`;
    });
  }

  msg += '\n── EQUITY INDEX ETFs (current prices) ──\n';
  snapshot.indices.forEach(i => {
    msg += `• ${i.country} (${i.symbol}): $${i.price} | ${i.pct >= 0 ? '+' : ''}${i.pct}%\n`;
  });

  msg += '\n── COMMODITIES ──\n';
  snapshot.commodities.forEach(c => {
    msg += `• ${c.label} (${c.symbol}): $${c.price} | ${c.pct >= 0 ? '+' : ''}${c.pct}%\n`;
  });

  msg += '\n── FOREX RATES (USD base) ──\n';
  snapshot.forex.forEach(f => {
    msg += `• ${f.pair}: ${f.rate}\n`;
  });

  msg += '\n── GLOBAL NEWS SIGNALS ──\n';
  if (snapshot.news.length > 0) {
    snapshot.news.forEach(n => {
      const s = n.sentiment > 0.2 ? 'POSITIVE' : n.sentiment < -0.2 ? 'NEGATIVE' : 'NEUTRAL';
      msg += `• [${s}] "${n.title}" (${n.source})\n`;
    });
  } else {
    msg += '• No recent global news retrieved.\n';
  }

  msg += '\nGenerate predictions based on this data. Be specific and reference indicator values.';
  return msg;
}

/**
 * @param {object} snapshot - Output of assembleGlobalSnapshot()
 * @param {function} onStatus - callback(statusString)
 * @returns {Array} Array of prediction objects
 */
export async function generatePredictions(snapshot, onStatus = () => {}) {
  const hash = hashSnapshot(snapshot);
  if (cachedPredictions && cachedSnapshotHash === hash) {
    onStatus('Using cached predictions');
    return cachedPredictions;
  }

  onStatus('Querying gpt-4o-mini for predictions…');

  const body = {
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: buildSystemPrompt() },
      { role: 'user', content: buildUserMessage(snapshot) },
    ],
    temperature: 0.7,
    max_tokens: 6000,
    response_format: { type: 'json_object' },
  };

  const res = await fetch(OPENAI_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${OPENAI_KEY}`,
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`OpenRouter error ${res.status}: ${errText}`);
  }

  const json = await res.json();
  const text = json.choices?.[0]?.message?.content;
  if (!text) throw new Error('Empty response from AI');

  const cleaned = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
  let parsed = JSON.parse(cleaned);

  // Handle if wrapped in an object (e.g. { predictions: [...] })
  if (!Array.isArray(parsed)) {
    const key = Object.keys(parsed).find(k => Array.isArray(parsed[k]));
    parsed = key ? parsed[key] : [];
  }

  // Add generated metadata
  const now = new Date().toISOString();
  parsed = parsed.map((p, idx) => ({
    ...p,
    id: `pred_${hash}_${idx}`,
    generated_at: now,
    data_snapshot_hash: hash,
    cid: null, // IPFS CID placeholder
  }));

  cachedPredictions = parsed;
  cachedSnapshotHash = hash;
  return parsed;
}
