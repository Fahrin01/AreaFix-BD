import Notification from "../models/Notification.js";
import { asyncHandler } from "../middleware/errorMiddleware.js";

/**
 * GET /api/notifications
 * Private — the caller's own notifications, newest first, plus an
 * unread count for the navbar badge. The frontend polls this endpoint
 * on an interval (see client's Navbar.jsx) rather than using websockets,
 * per the "polling or refresh-based" requirement.
 */
export const getNotifications = asyncHandler(async (req, res) => {
  const notifications = await Notification.find({ userId: req.user._id })
    .sort({ createdAt: -1 })
    .limit(50);

  const unreadCount = await Notification.countDocuments({ userId: req.user._id, read: false });

  res.json({ notifications, unreadCount });
});

/**
 * PUT /api/notifications/:id/read
 * Private — only the notification's own owner can mark it read.
 */
export const markAsRead = asyncHandler(async (req, res) => {
  const notification = await Notification.findOne({ _id: req.params.id, userId: req.user._id });
  if (!notification) {
    res.status(404);
    throw new Error("Notification not found.");
  }

  notification.read = true;
  await notification.save();

  res.json({ notification });
});

/**
 * PUT /api/notifications/read-all
 * Private — convenience bulk action (not in the original required API
 * list, but a natural pairing with the single-notification endpoint for
 * a usable "mark everything read" button).
 */
export const markAllAsRead = asyncHandler(async (req, res) => {
  await Notification.updateMany({ userId: req.user._id, read: false }, { $set: { read: true } });
  res.json({ message: "All notifications marked as read." });
});
