import api from "./api.js";

export async function getNotifications() {
  const res = await api.get("/notifications");
  return res.data; // { notifications, unreadCount }
}

export async function markAsRead(id) {
  const res = await api.put(`/notifications/${id}/read`);
  return res.data.notification;
}

export async function markAllAsRead() {
  const res = await api.put("/notifications/read-all");
  return res.data;
}
