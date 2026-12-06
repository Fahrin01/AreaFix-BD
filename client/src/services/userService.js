import api from "./api.js";

export async function getMyProfile() {
  const res = await api.get("/users/profile");
  return res.data.user;
}

export async function updateMyProfile(data) {
  const res = await api.put("/users/profile", data);
  return res.data.user;
}

export async function getUsers(role) {
  const res = await api.get("/users", { params: role ? { role } : {} });
  return res.data.users;
}

export async function updateUserRole(id, role) {
  const res = await api.put(`/users/${id}/role`, { role });
  return res.data.user;
}

export async function deleteUser(id) {
  const res = await api.delete(`/users/${id}`);
  return res.data;
}
