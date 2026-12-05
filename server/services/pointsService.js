import User from "../models/User.js";
import Report from "../models/Report.js";
import Comment from "../models/Comment.js";

const VERIFIED_STAGES = ["Verified", "Authority Notified", "Work Started", "Resolved"];

// Point values for each community action. Kept as named constants so
// point-earning events are easy to find and adjust in one place.
export const POINTS = {
  REPORT_VERIFIED: 10, // awarded to the reporter when a moderator verifies their report
  COMMENT_POSTED: 2, // awarded to a user for posting a comment
  RESOLUTION_CONFIRMED: 3, // awarded to a user for confirming a resolved report
  DUPLICATE_IDENTIFIED: 2, // awarded to the original reporter when a later duplicate is merged into their report
};

const BADGES = [
  {
    name: "First Reporter",
    check: async (userId) => (await Report.countDocuments({ userId })) >= 1,
  },
  {
    name: "Problem Hunter",
    check: async (userId) => (await Report.countDocuments({ userId })) >= 5,
  },
  {
    name: "Verified Reporter",
    check: async (userId) =>
      (await Report.countDocuments({ userId, status: { $in: VERIFIED_STAGES } })) >= 3,
  },
  {
    name: "Community Helper",
    check: async (userId) => (await Comment.countDocuments({ userId })) >= 5,
  },
  {
    name: "Solution Supporter",
    check: async (userId) => (await Report.countDocuments({ confirmedBy: userId })) >= 3,
  },
];

export async function awardPoints(userId, amount) {
  if (!amount) return;
  await User.findByIdAndUpdate(userId, { $inc: { points: amount } });
}

/**
 * Re-evaluates every badge rule for a user and grants any newly-earned
 * ones. Cheap enough to call after any point-earning action since it's
 * just a few count queries against already-indexed fields.
 */
export async function checkAndAwardBadges(userId) {
  const user = await User.findById(userId);
  if (!user) return [];

  const newlyEarned = [];
  for (const badge of BADGES) {
    if (!user.badges.includes(badge.name) && (await badge.check(userId))) {
      newlyEarned.push(badge.name);
    }
  }

  if (newlyEarned.length > 0) {
    await User.findByIdAndUpdate(userId, { $addToSet: { badges: { $each: newlyEarned } } });
  }

  return newlyEarned;
}
