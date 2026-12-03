import api from "./api.js";

export async function createReport(formData) {
  // formData is a browser FormData instance (multipart, includes optional image file)
  const res = await api.post("/reports", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data.report;
}
