import User from "../models/User.js";
import Report from "../models/Report.js";
import { asyncHandler } from "../middleware/errorMiddleware.js";

const VALID_ROLES = ["user", "moderator", "authority", "admin"];

/**
 * GET /api/users/profile
 * Private — the caller's own profile (same shape as /api/auth/me,
 * kept as a separate endpoint since the spec lists it under USERS).
 */
export const getMyProfile = asyncHandler(async (req, res) => {
  res.json({ user: req.user.toSafeJSON() });
});

/**
 * PUT /api/users/profile
 * Private — the caller can update their own name and area.
 * Email/password/role changes are intentionally NOT allowed here —
 * role changes go through the admin-only endpoint below.
 */
export const updateMyProfile = asyncHandler(async (req, res) => {
  const { name, area } = req.body;
  if (name && name.trim()) req.user.name = name.trim();
  if (area && area.trim()) req.user.area = area.trim();
  await req.user.save();
  res.json({ user: req.user.toSafeJSON() });
});

/**
 * GET /api/users
 * Private — admin only. Optional ?role= filter.
 */
export const getUsers = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.role) filter.role = req.query.role;

  const users = await User.find(filter).sort({ createdAt: -1 });

  // Attach each user's report count — genuinely useful context for an
  // admin deciding whether to, say, promote someone to moderator.
  const counts = await Report.aggregate([{ $group: { _id: "$userId", count: { $sum: 1 } } }]);
  const countMap = Object.fromEntries(counts.map((c) => [c._id.toString(), c.count]));

  res.json({
    users: users.map((u) => ({ ...u.toSafeJSON(), reportCount: countMap[u._id.toString()] || 0 })),
  });
});

/**
 * PUT /api/users/:id/role
 * Private — admin only. Body: { role }
 */
export const updateUserRole = asyncHandler(async (req, res) => {
  const { role } = req.body;
  if (!VALID_ROLES.includes(role)) {
    res.status(400);
    throw new Error(`Role must be one of: ${VALID_ROLES.join(", ")}.`);
  }

  const user = await User.findById(req.params.id);
  if (!user) {
    res.status(404);
    throw new Error("User not found.");
  }

  if (user._id.equals(req.user._id) && role !== "admin") {
    res.status(400);
    throw new Error("You cannot demote your own admin account.");
  }

  user.role = role;
  await user.save();
  res.json({ user: user.toSafeJSON() });
});

/**
 * DELETE /api/users/:id
 * Private — admin only.
 */
export const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    res.status(404);
    throw new Error("User not found.");
  }
  if (user._id.equals(req.user._id)) {
    res.status(400);
    throw new Error("You cannot delete your own account.");
  }

  await user.deleteOne();
  res.json({ message: "User deleted.", id: req.params.id });
});
