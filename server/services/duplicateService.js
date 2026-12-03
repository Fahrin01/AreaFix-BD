import Report from "../models/Report.js";
import { haversineDistanceKm, textSimilarity } from "../utils/helpers.js";

const TIME_WINDOW_DAYS = 14;
const CLOSE_DISTANCE_KM = 0.5; // ~500m — same street/block
const HIGH_SIMILARITY = 0.5; // strong text overlap alone is enough
const MODERATE_SIMILARITY = 0.25; // combined with proximity/category is enough

/**
 * Finds other reports that are plausibly describing the same real-world
 * problem as `report`, using only free signals:
 *   - same category
 *   - same area
 *   - submitted within a recent time window
 *   - geographic proximity (haversine distance)
 *   - text similarity (Jaccard overlap of description/title words,
 *     works for both English and Bangla since it's just word-set overlap)
 *
 * Returns candidates sorted by how confident the match is, each annotated
 * with its distance/similarity so a moderator can make the final call —
 * this never auto-merges anything.
 */
export async function findPotentialDuplicates(report) {
  const windowStart = new Date(report.createdAt.getTime() - TIME_WINDOW_DAYS * 24 * 60 * 60 * 1000);
  const windowEnd = new Date(report.createdAt.getTime() + TIME_WINDOW_DAYS * 24 * 60 * 60 * 1000);

  const candidates = await Report.find({
    _id: { $ne: report._id },
    area: report.area,
    category: report.category,
    duplicateOf: null,
    createdAt: { $gte: windowStart, $lte: windowEnd },
  }).populate("userId", "name");

  const scored = candidates
    .map((candidate) => {
      const distanceKm = haversineDistanceKm(
        report.latitude,
        report.longitude,
        candidate.latitude,
        candidate.longitude
      );
      const similarity = textSimilarity(
        `${report.title} ${report.description}`,
        `${candidate.title} ${candidate.description}`
      );

      const isMatch =
        similarity >= HIGH_SIMILARITY ||
        (distanceKm <= CLOSE_DISTANCE_KM && similarity >= MODERATE_SIMILARITY);

      return { candidate, distanceKm, similarity, isMatch };
    })
    .filter((r) => r.isMatch)
    .sort((a, b) => b.similarity - a.similarity || a.distanceKm - b.distanceKm);

  return scored.map(({ candidate, distanceKm, similarity }) => ({
    report: candidate,
    distanceKm: Math.round(distanceKm * 1000) / 1000,
    similarity: Math.round(similarity * 100) / 100,
  }));
}
