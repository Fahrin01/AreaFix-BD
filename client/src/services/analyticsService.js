import api from "./api.js";

export async function getOverview() {
  const res = await api.get("/analytics/overview");
  return res.data;
}

export async function getProblemDistribution() {
  const res = await api.get("/analytics/problems");
  return res.data.distribution;
}

export async function getAreaScores() {
  const res = await api.get("/analytics/areas");
  return res.data.areas;
}

export async function getTrends(weeks = 10) {
  const res = await api.get("/analytics/trends", { params: { weeks } });
  return res.data;
}

export async function getResolutionBreakdown() {
  const res = await api.get("/analytics/resolution");
  return res.data;
}

export async function compareAreas(areaA, areaB) {
  const res = await api.get("/analytics/compare", { params: { areaA, areaB } });
  return res.data;
}
