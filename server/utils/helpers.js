/**
 * Great-circle distance between two lat/lng points, in kilometers.
 * Used to decide whether two reports are "close enough" to be the same
 * real-world problem.
 */
export function haversineDistanceKm(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

const STOPWORDS = new Set([
  "the", "a", "an", "is", "are", "was", "were", "and", "or", "of", "in", "on",
  "at", "to", "for", "this", "that", "near", "has", "have", "been", "it", "its",
  "reported", "in", "দ", "এ", "এর", "টা", "টি", "হয়েছে", "হয়ে", "গেছে",
]);

function tokenize(text) {
  return (text || "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ") // strip punctuation, keep unicode letters (covers Bangla)
    .split(/\s+/)
    .filter((w) => w.length > 1 && !STOPWORDS.has(w));
}

/**
 * Jaccard similarity between the word sets of two pieces of text: 0 (no
 * overlap) to 1 (identical word sets). Used as one signal for whether two
 * report descriptions are describing the same problem.
 */
export function textSimilarity(textA, textB) {
  const setA = new Set(tokenize(textA));
  const setB = new Set(tokenize(textB));
  if (setA.size === 0 || setB.size === 0) return 0;

  let intersection = 0;
  for (const word of setA) {
    if (setB.has(word)) intersection++;
  }
  const union = setA.size + setB.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

/**
 * Very small, transparent spam heuristic — flags a report for a human
 * moderator to look at, never auto-rejects anything. Intentionally simple
 * and free of any paid service.
 */
export function isLikelySpam(report) {
  const reasons = [];

  const wordCount = tokenize(report.description).length;
  if (wordCount < 4) reasons.push("Description is very short.");

  if (report.title.trim().toLowerCase() === report.description.trim().toLowerCase()) {
    reasons.push("Title and description are identical.");
  }

  const repeatedCharPattern = /(.)\1{5,}/; // e.g. "aaaaaaa" or "!!!!!!!"
  if (repeatedCharPattern.test(report.description)) {
    reasons.push("Description contains suspicious repeated characters.");
  }

  const urlPattern = /https?:\/\//i;
  if (urlPattern.test(report.description)) {
    reasons.push("Description contains a link.");
  }

  return { flagged: reasons.length > 0, reasons };
}
