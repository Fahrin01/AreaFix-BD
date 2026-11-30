/**
 * Restricts a route to specific roles. Must run AFTER `protect`,
 * since it relies on req.user being set.
 *
 * Usage: router.put("/:id/verify", protect, restrictTo("moderator", "admin"), verifyReport)
 */
export function restrictTo(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      res.status(401);
      return next(new Error("Not authorized. Please log in."));
    }
    if (!allowedRoles.includes(req.user.role)) {
      res.status(403);
      return next(new Error(`Access denied. This action requires one of these roles: ${allowedRoles.join(", ")}.`));
    }
    next();
  };
}
