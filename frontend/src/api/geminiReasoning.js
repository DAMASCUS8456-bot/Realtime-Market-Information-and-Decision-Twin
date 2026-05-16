/**
 * REASONING SERVICE (OpenAI/OpenRouter version)
 * Sends an assembled data package to OpenRouter (gpt-4o-mini)
 * and returns a structured macroeconomic reasoning object.
 * Includes session caching.
 */

const OPENAI_KEY = import.meta.env.VITE_OPENAI_KEY || process.env.VITE_OPENAI_KEY;
const OPENAI_URL = 'https://openrouter.ai/api/v1/chat/completions';

// Session cache for reasoning results
const reasoningCache = {};

// ── Build the system prompt ──────────────────────────────
function buildSystemPrompt(countryName) {
  return `You are a senior macroeconomist and sovereign risk analyst specializing in ${countryName}.

Your task: Analyze the economic data package provided and produce a structured JSON reasoning object. 

RULES:
- Reason EXCLUSIVELY from the data provided. Do not use any prior knowledge about the country's current state that is not in the data package.
- Every claim MUST reference a specific indicator value from the data.
- Generic statements that could apply to any country are a FAILURE. Be specific.
- If an indicator is marked available:false, note the data gap and lower your confidence accordingly.
- Output ONLY valid JSON conforming exactly to the schema below. No markdown, no preamble, no prose outside JSON.

OUTPUT SCHEMA:
{
  "dominant_dynamic": {
    "title": "string - short label",
    "explanation": "string - detailed, data-referencing explanation",
    "indicators_driving_it": ["indicator: value", ...]
  },
  "global_linkage_analysis": {
    "summary": "string",
    "commodity_terms_of_trade": "string"
  },
  "historical_analog": {
    "episode": "string - specific historical episode",
    "similarity_factors": ["string", ...],
    "what_happened_next": "string",
    "divergence_factors": ["string", ...]
  },
  "indicator_tensions": [
    { "indicator_a": "string", "direction_a": "string", "indicator_b": "string", "direction_b": "string", "interpretation": "string" }
  ],
  "scenarios": [
    {
      "label": "string",
      "probability": number,
      "description": "string",
      "trigger_conditions": ["string", ...],
      "key_risks": ["string", ...],
      "asset_implications": "string"
    }
  ],
  "sector_analysis": {
    "most_exposed_sectors": [{ "sector": "string", "explanation": "string" }],
    "potential_beneficiaries": [{ "sector": "string", "explanation": "string" }]
  },
  "policy_options": [
    { "action": "string", "rationale": "string", "tradeoffs": "string", "likelihood": "string" }
  ],
  "shock_transmission": {
    "external_shock_channels": [{ "shock_type": "string", "channel": "string", "speed": "string", "severity": "string" }],
    "most_vulnerable_channel": "string"
  },
  "chain_of_thought_steps": ["string - sequential reasoning step", ...],
  "confidence_scores": {
    "overall_assessment": number,
    "data_quality": number,
    "scenario_probabilities": [number, number, number]
  },
  "key_indicators_to_watch": [{ "indicator": "string", "threshold": "string", "signal": "string" }],
  "recommendation": {
    "stance": "string - one of: Long, Short, Hedge, Hold, Avoid",
    "rationale": "string",
    "time_horizon": "string",
    "invalidation_condition": "string"
  }
}`;
}

// ── Serialize the data package into the user message ──────
function buildUserMessage(dataPackage) {
  const dp = dataPackage;
  let msg = `=== ECONOMIC DATA PACKAGE FOR ${dp.country.toUpperCase()} (${dp.iso3}) ===\n`;
  msg += `Assembled: ${dp.assembledAt}\n`;
  msg += `Data Quality Score: ${dp.dataQuality}/100\n\n`;

  msg += `── MACROECONOMIC INDICATORS ──\n`;
  for (const m of dp.macroIndicators) {
    if (m.available) {
      msg += `• ${m.label}: ${m.value.toFixed(2)} (${m.date}, ${m.source})\n`;
    } else {
      msg += `• ${m.label}: [NOT AVAILABLE]\n`;
    }
  }

  msg += `\n── MARKET DATA ──\n`;
  for (const inst of dp.marketData.instruments) {
    if (inst.available) {
      msg += `• ${inst.label} (${inst.symbol}): $${inst.current} | Change: ${inst.change >= 0 ? '+' : ''}${inst.change} (${inst.pctChange >= 0 ? '+' : ''}${inst.pctChange}%) [${inst.source}]\n`;
    } else {
      msg += `• ${inst.label} (${inst.symbol}): [NOT AVAILABLE]\n`;
    }
  }

  const fx = dp.marketData.forex;
  if (fx.available && fx.rate) {
    msg += `• Forex ${fx.label}: ${fx.rate} [${fx.source}]\n`;
  } else {
    msg += `• Forex: [NOT AVAILABLE]\n`;
  }

  msg += `\n── NEWS SIGNALS (last 5) ──\n`;
  if (dp.news.length > 0) {
    for (const n of dp.news) {
      const sentLabel = n.sentiment > 0.2 ? 'POSITIVE' : n.sentiment < -0.2 ? 'NEGATIVE' : 'NEUTRAL';
      msg += `• [${sentLabel}] "${n.title}" (${n.source}, ${new Date(n.date).toLocaleDateString()})\n`;
    }
  } else {
    msg += `• No recent country-specific news available.\n`;
  }

  msg += `\n── REASONING QUESTIONS ──\n`;
  msg += `1. What is the single most important economic dynamic currently operating in ${dp.country}?\n`;
  msg += `2. How do current global conditions specifically affect ${dp.country}?\n`;
  msg += `3. What historical episode does the current data most resemble for ${dp.country}?\n`;
  msg += `4. Which indicators are moving in contradictory directions and what does that tension mean?\n`;
  msg += `5. What are the three most plausible near-term scenarios, ranked by probability?\n`;
  msg += `6. Which sectors are most exposed and which may benefit?\n`;
  msg += `7. What policy options are realistically available?\n`;
  msg += `8. What are the specific external shock transmission channels?\n`;

  return msg;
}

/**
 * Sends the data package to OpenAI/OpenRouter and returns a parsed reasoning object.
 * Results are cached per country for the session.
 *
 * @param {object} dataPackage - Output of assembleDataPackage()
 * @param {function} onStatus - Optional callback(statusString) for UI updates
 * @returns {object} Parsed reasoning JSON
 */
export async function generateReasoning(dataPackage, onStatus = () => {}) {
  // Check cache first
  if (reasoningCache[dataPackage.country]) {
    onStatus('Using cached reasoning');
    return reasoningCache[dataPackage.country];
  }

  const systemPrompt = buildSystemPrompt(dataPackage.country);
  const userMessage = buildUserMessage(dataPackage);

  onStatus('Querying gpt-4o-mini via OpenRouter…');
  try {
    const openaiBody = {
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userMessage },
      ],
      temperature: 0.7,
      max_tokens: 4096,
      response_format: { type: 'json_object' },
    };

    const res = await fetch(OPENAI_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENAI_KEY}`,
      },
      body: JSON.stringify(openaiBody),
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`OpenRouter/OpenAI error ${res.status}: ${errText}`);
    }

    const json = await res.json();
    const text = json.choices?.[0]?.message?.content;
    if (!text) throw new Error('Empty OpenAI response');

    const cleaned = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    const result = JSON.parse(cleaned);
    result._source = 'OpenAI gpt-4o-mini (OpenRouter)';
    reasoningCache[dataPackage.country] = result;
    return result;
  } catch (e) {
    throw new Error(`Reasoning failed: ${e.message}`);
  }
}
