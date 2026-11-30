import jwt from "jsonwebtoken";

/**
 * Signs a JWT containing the user's id. Kept as a tiny standalone helper
 * so both authController (login/register) and any future service that
 * needs to mint a token use the exact same signing logic.
 */
export default function generateToken(userId) {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not set in the environment.");
  }
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: "30d" });
}
