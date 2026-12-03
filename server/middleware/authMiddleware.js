import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { asyncHandler } from "./errorMiddleware.js";

/**
 * Verifies the `Authorization: Bearer <token>` header, loads the
 * corresponding user, and attaches it to req.user. Use on any route
 * that requires the caller to be logged in.
 */
export const protect = asyncHandler(async (req, res, next) => {
  let token;

  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    token = authHeader.split(" ")[1];
  }

  if (!token) {
    res.status(401);
    throw new Error("Not authorized. Please log in.");
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);

    if (!user) {
      res.status(401);
      throw new Error("Not authorized. User no longer exists.");
    }

    req.user = user;
    next();
  } catch (err) {
    res.status(401);
    throw new Error("Not authorized. Token is invalid or expired.");
  }
});

/**
 * Like `protect`, but never rejects the request — if a valid token is
 * present it attaches req.user, otherwise it just calls next() with no
 * user set. Used on routes that behave the same for everyone but offer
 * extra data/actions when the caller happens to be logged in (e.g.
 * GET /api/reports?mine=true is only meaningful when logged in, but the
 * plain listing should still work for anonymous visitors).
 */
export const optionalAuth = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.startsWith("Bearer ") ? authHeader.split(" ")[1] : null;

  if (!token) return next();

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);
    if (user) req.user = user;
  } catch (err) {
    // invalid/expired token on an optional route — just proceed as anonymous
  }
  next();
});
