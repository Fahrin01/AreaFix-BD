import User from "../models/User.js";
import generateToken from "../utils/generateToken.js";
import { asyncHandler } from "../middleware/errorMiddleware.js";

/**
 * POST /api/auth/register
 * Public
 */
export const registerUser = asyncHandler(async (req, res) => {
  const { name, email, password, area } = req.body;

  if (!name || !email || !password || !area) {
    res.status(400);
    throw new Error("Name, email, password, and area are all required.");
  }

  if (password.length < 6) {
    res.status(400);
    throw new Error("Password must be at least 6 characters long.");
  }

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    res.status(400);
    throw new Error("An account with this email already exists.");
  }

  const user = await User.create({ name, email, password, area });

  res.status(201).json({
    user: user.toSafeJSON(),
    token: generateToken(user._id),
  });
});

/**
 * POST /api/auth/login
 * Public
 */
export const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400);
    throw new Error("Email and password are required.");
  }

  // password has `select: false` in the schema, so it must be explicitly requested
  const user = await User.findOne({ email: email.toLowerCase() }).select("+password");

  if (!user || !(await user.comparePassword(password))) {
    res.status(401);
    throw new Error("Invalid email or password.");
  }

  res.json({
    user: user.toSafeJSON(),
    token: generateToken(user._id),
  });
});

/**
 * GET /api/auth/me
 * Private — requires a valid JWT (see authMiddleware.protect)
 */
export const getMe = asyncHandler(async (req, res) => {
  // req.user is attached by the `protect` middleware
  res.json({ user: req.user.toSafeJSON() });
});
