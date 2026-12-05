import Notification from "../models/Notification.js";

/**
 * Creates an in-app notification for a user. Never throws on a bad/missing
 * userId — notifications are a nice-to-have side effect, not something
 * that should ever fail the main request (verifying a report should still
 * succeed even if, say, notifying somehow failed).
 */
export async function notifyUser(userId, type, message, relatedReportId = null) {
  if (!userId) return;
  try {
    await Notification.create({ userId, type, message, relatedReport: relatedReportId });
  } catch (err) {
    console.error("Failed to create notification:", err.message);
  }
}
