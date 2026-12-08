function normalize(value) {
  return (value || "")
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, " ")
    .trim();
}

/**
 * Registration stores the area as free text (e.g. "Mirpur, Dhaka" or
 * "mirpur 10"), while reports use the exact Area name ("Mirpur").
 * Returns the matching Area, or null if there isn't one.
 */
export function matchArea(userArea, areas) {
  const full = normalize(userArea);
  if (!full) return null;

  const candidates = areas
    .map((area) => ({ area, name: normalize(area.name) }))
    .filter((c) => c.name)
    .sort((a, b) => b.name.length - a.name.length);

  // Prefer an exact match, then the longest area name found as whole words.
  const match =
    candidates.find((c) => c.name === full) ||
    candidates.find((c) => ` ${full} `.includes(` ${c.name} `));

  return match ? match.area : null;
}
