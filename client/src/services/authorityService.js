import api from "./api.js";

export async function getAuthorityQueue() {
  const res = await api.get("/reports/authority/queue");
  return res.data.grouped;
}

export async function getResolutionStats() {
  const res = await api.get("/reports/authority/stats");
  return res.data;
}

export async function advanceStatus(reportId, { note, resolutionPhoto } = {}) {
  const fd = new FormData();
  if (note) fd.append("note", note);
  if (resolutionPhoto) fd.append("resolutionPhoto", resolutionPhoto);
  const res = await api.put(`/reports/${reportId}/advance-status`, fd, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data.report;
}
