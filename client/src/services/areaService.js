import api from "./api.js";

export async function getAreas() {
  const res = await api.get("/areas");
  return res.data.areas;
}
