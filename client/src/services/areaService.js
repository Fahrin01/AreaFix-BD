import api from "./api.js";

export async function getAreas() {
  const res = await api.get("/areas");
  return res.data.areas;
}

export async function createArea(data) {
  const res = await api.post("/areas", data);
  return res.data.area;
}

export async function updateArea(id, data) {
  const res = await api.put(`/areas/${id}`, data);
  return res.data.area;
}

export async function deleteArea(id) {
  const res = await api.delete(`/areas/${id}`);
  return res.data;
}
