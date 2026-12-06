/**
 * "Smart Category Suggestion" engine.
 *
 * This is a transparent, rule-based keyword matcher — NOT a large
 * language model, and the UI must never claim otherwise. It works by
 * counting how many of each category's known English/Bangla keywords or
 * phrases appear in the report description, and picking the category
 * with the strongest match. Confidence is a simple function of how many
 * distinct keywords matched, not a probability from any trained model.
 */

const CATEGORY_KEYWORDS = {
  Waterlogging: [
    "waterlogging", "water logging", "flooded", "flood", "standing water",
    "stagnant water", "knee-deep", "ankle-deep",
    "পানি জমে", "জলাবদ্ধ", "জলাবদ্ধতা", "বৃষ্টির পানি", "পানি জমেছে",
  ],
  "Road Damage": [
    "pothole", "potholes", "road damage", "damaged road", "cracked road",
    "broken road", "road collapse", "collapsed road",
    "গর্ত", "রাস্তা ভাঙা", "ভাঙা রাস্তা", "রাস্তায় গর্ত",
  ],
  Garbage: [
    "garbage", "waste", "trash", "dump", "dumping", "overflowing bin",
    "rubbish",
    "ময়লা", "আবর্জনা", "বর্জ্য", "ময়লার স্তূপ",
  ],
  "Street Light": [
    "street light", "streetlight", "street lamp", "no light", "no lighting",
    "dark street", "light not working", "flickering light",
    "রাস্তার বাতি", "আলো নেই", "বাতি নষ্ট", "স্ট্রিট লাইট",
  ],
  "Water Supply": [
    "water supply", "no water", "water shortage", "low water pressure",
    "water crisis", "contaminated water",
    "পানির সমস্যা", "পানি নেই", "পানি সরবরাহ", "পানির সংকট",
  ],
  Drainage: [
    "drain", "drainage", "sewer", "clogged drain", "blocked drain",
    "sewage",
    "ড্রেন", "নালা", "ড্রেনেজ", "নর্দমা",
  ],
  Traffic: [
    "traffic", "traffic jam", "congestion", "signal not working",
    "traffic signal",
    "যানজট", "ট্রাফিক", "সিগন্যাল",
  ],
  "Noise Pollution": [
    "noise", "loud", "noisy", "horn", "loudspeaker", "construction noise",
    "শব্দ দূষণ", "শব্দ", "হর্ন", "মাইক",
  ],
  "Safety Issues": [
    "unsafe", "danger", "dangerous", "exposed wire", "exposed wiring",
    "risk", "hazard", "falling",
    "হুমকি", "বিপজ্জনক", "ঝুঁকিপূর্ণ", "ঝুঁকি",
  ],
  Electricity: [
    "electricity", "power outage", "power cut", "transformer", "voltage",
    "exposed cable", "load shedding", "sparking",
    "বিদ্যুৎ", "লোডশেডিং", "কারেন্ট", "বিদ্যুৎ বিভ্রাট",
  ],
};

const SEVERITY_KEYWORDS = {
  Critical: [
    "emergency", "urgent", "immediately", "life-threatening", "collapsed",
    "collapsing", "fire", "electrocution", "সাংঘাতিক", "জরুরি", "ভয়াবহ",
    "মারাত্মক",
  ],
  High: [
    "days", "week", "weeks", "several", "many", "large", "severe",
    "worsening", "কয়েক দিন", "সপ্তাহ ধরে", "অনেক", "বড়",
  ],
  Low: [
    "minor", "small", "little", "slight", "ছোট", "সামান্য", "অল্প",
  ],
};

function normalize(text) {
  return (text || "").toLowerCase();
}

function countKeywordMatches(text, keywords) {
  const normalized = normalize(text);
  return keywords.filter((kw) => normalized.includes(kw.toLowerCase())).length;
}

/**
 * suggestCategory(description) -> { category, confidence }
 * confidence is 0-1, a simple function of keyword match strength — not a
 * model probability.
 */
export function suggestCategory(description) {
  if (!description || !description.trim()) {
    return { category: "Other", confidence: 0 };
  }

  let bestCategory = "Other";
  let bestMatches = 0;

  for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    const matches = countKeywordMatches(description, keywords);
    if (matches > bestMatches) {
      bestMatches = matches;
      bestCategory = category;
    }
  }

  if (bestMatches === 0) {
    return { category: "Other", confidence: 0.3 };
  }

  // 1 keyword hit -> 0.7, 2 -> 0.85, 3+ -> 0.95. Simple, transparent, capped.
  const confidence = bestMatches >= 3 ? 0.95 : bestMatches === 2 ? 0.85 : 0.7;
  return { category: bestCategory, confidence };
}

/**
 * suggestSeverity(description) -> { severity, confidence }
 */
export function suggestSeverity(description) {
  if (!description || !description.trim()) {
    return { severity: "Medium", confidence: 0.3 };
  }

  const criticalMatches = countKeywordMatches(description, SEVERITY_KEYWORDS.Critical);
  const highMatches = countKeywordMatches(description, SEVERITY_KEYWORDS.High);
  const lowMatches = countKeywordMatches(description, SEVERITY_KEYWORDS.Low);

  if (criticalMatches > 0) {
    return { severity: "Critical", confidence: criticalMatches >= 2 ? 0.9 : 0.75 };
  }
  if (highMatches > 0) {
    return { severity: "High", confidence: highMatches >= 2 ? 0.85 : 0.7 };
  }
  if (lowMatches > 0) {
    return { severity: "Low", confidence: 0.7 };
  }

  // No severity-signal words at all -> default to Medium with low confidence,
  // clearly communicated to the user as a low-confidence guess.
  return { severity: "Medium", confidence: 0.4 };
}

/**
 * generateSummary(description) -> short string
 * Pure text processing (first-sentence extraction, or truncation) —
 * not a generative model. Works for both English (". ") and Bangla ("।")
 * sentence enders.
 */
export function generateSummary(description) {
  if (!description) return "";
  const trimmed = description.trim();

  const sentenceMatch = trimmed.split(/(?<=[.।!?])\s+/)[0];
  if (sentenceMatch && sentenceMatch.length <= 140) {
    return sentenceMatch;
  }

  return trimmed.length > 140 ? `${trimmed.slice(0, 137)}...` : trimmed;
}

/**
 * Convenience combined suggestion used by the report form.
 */
export function classifyReport(description) {
  const categoryResult = suggestCategory(description);
  const severityResult = suggestSeverity(description);
  return {
    suggestedCategory: categoryResult.category,
    categoryConfidence: categoryResult.confidence,
    suggestedSeverity: severityResult.severity,
    severityConfidence: severityResult.confidence,
    // overall confidence shown to the user is the average of both signals
    confidence: Math.round(((categoryResult.confidence + severityResult.confidence) / 2) * 100) / 100,
    summary: generateSummary(description),
  };
}
