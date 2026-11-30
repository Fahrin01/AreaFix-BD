/**
 * Catches requests to routes that don't exist.
 */
export function notFound(req, res, next) {
  res.status(404);
  next(new Error(`Route not found: ${req.originalUrl}`));
}

/**
 * Central error handler. Every controller should call next(err) on
 * failure (or let async errors bubble via the asyncHandler wrapper)
 * and this will turn it into a clean JSON response.
 *
 * IMPORTANT: never leak stack traces or internal details in production.
 */
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  const statusCode = res.statusCode && res.statusCode !== 200 ? res.statusCode : 500;

  console.error(err.stack);

  res.status(statusCode).json({
    message: err.message || "Something went wrong. Please try again.",
    stack: process.env.NODE_ENV === "production" ? undefined : err.stack,
  });
}

/**
 * Wrap async controller functions so thrown errors are forwarded to
 * errorHandler instead of crashing the process or hanging the request.
 */
export function asyncHandler(fn) {
  return function (req, res, next) {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}
