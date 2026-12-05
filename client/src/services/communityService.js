import api from "./api.js";

export async function upvoteReport(id) {
  const res = await api.post(`/reports/${id}/upvote`);
  return res.data.report;
}

export async function getComments(id) {
  const res = await api.get(`/reports/${id}/comments`);
  return res.data.comments;
}

export async function addComment(id, text) {
  const res = await api.post(`/reports/${id}/comments`, { text });
  return res.data.comment;
}

export async function markSameProblem(id) {
  const res = await api.post(`/reports/${id}/same-problem`);
  return res.data.report;
}
