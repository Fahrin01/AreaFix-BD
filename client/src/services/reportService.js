import api from "./api.js";

export async function createReport(formData) {
  // formData is a browser FormData instance (multipart, includes optional image file)
  const res = await api.post("/reports", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data.report;
}

/**
 * Fetch a page of reports. `params` may include:
 * search, category, severity, area, status, dateFrom, dateTo, sort,
 * page, limit, mine.
 * Returns { reports, total, page, pageSize, totalPages }.
 */
export async function getReports(params = {}) {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== "")
  );
  const res = await api.get("/reports", { params: cleanParams });
  return res.data;
}

export async function getReportById(id) {
  const res = await api.get(`/reports/${id}`);
  return res.data.report;
}

export async function updateReport(id, formData) {
  const res = await api.put(`/reports/${id}`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data.report;
}

export async function deleteReport(id) {
  const res = await api.delete(`/reports/${id}`);
  return res.data;
}

export async function confirmResolution(id) {
  const res = await api.post(`/reports/${id}/confirm-resolution`);
  return res.data;
}

export async function suggestClassification(description) {
  const res = await api.post("/reports/suggest", { description });
  return res.data;
}
