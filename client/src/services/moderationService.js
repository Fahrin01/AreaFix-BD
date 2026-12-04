import api from "./api.js";

export async function getModerationQueue(page = 1) {
  const res = await api.get("/reports/moderation/queue", { params: { page, limit: 20 } });
  return res.data;
}

export async function getDuplicateCandidates(reportId) {
  const res = await api.get(`/reports/${reportId}/duplicates`);
  return res.data.candidates;
}

export async function verifyReport(reportId, note = "") {
  const res = await api.put(`/reports/${reportId}/verify`, { note });
  return res.data.report;
}

export async function rejectReport(reportId, reason) {
  const res = await api.put(`/reports/${reportId}/reject`, { reason });
  return res.data.report;
}

export async function mergeReport(reportId, duplicateOfId) {
  const res = await api.put(`/reports/${reportId}/merge`, { duplicateOfId });
  return res.data;
}
