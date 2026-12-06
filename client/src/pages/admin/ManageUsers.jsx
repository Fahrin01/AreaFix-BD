import { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import Loader from "../../components/common/Loader.jsx";
import Modal from "../../components/common/Modal.jsx";
import { useToast } from "../../context/ToastContext.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import { getUsers, updateUserRole, deleteUser } from "../../services/userService.js";

const ROLES = ["user", "moderator", "authority", "admin"];

export default function ManageUsers() {
  const { user: currentUser } = useAuth();
  const { showToast } = useToast();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [roleFilter, setRoleFilter] = useState("");
  const [pendingDelete, setPendingDelete] = useState(null);

  async function load() {
    setLoading(true);
    const data = await getUsers(roleFilter || undefined);
    setUsers(data);
    setLoading(false);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roleFilter]);

  async function handleRoleChange(id, role) {
    try {
      await updateUserRole(id, role);
      setUsers((us) => us.map((u) => (u.id === id ? { ...u, role } : u)));
      showToast("Role updated.");
    } catch (err) {
      showToast(err.response?.data?.message || "Could not update role.", "error");
    }
  }

  async function handleDelete() {
    try {
      await deleteUser(pendingDelete);
      setUsers((us) => us.filter((u) => u.id !== pendingDelete));
      showToast("User deleted.");
    } catch (err) {
      showToast(err.response?.data?.message || "Could not delete user.", "error");
    } finally {
      setPendingDelete(null);
    }
  }

  if (loading) return <Loader label="Loading users..." />;

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold text-slate-900 mb-1">Manage Users</h1>
      <p className="text-slate-500 mb-6">{users.length} accounts.</p>

      <select
        value={roleFilter}
        onChange={(e) => setRoleFilter(e.target.value)}
        className="mb-4 px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
      >
        <option value="">All roles</option>
        {ROLES.map((r) => (
          <option key={r} value={r}>{r}</option>
        ))}
      </select>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="grid grid-cols-12 gap-2 px-4 py-2 text-xs font-semibold text-slate-400 uppercase bg-slate-50">
          <span className="col-span-4">Name</span>
          <span className="col-span-3">Area</span>
          <span className="col-span-2">Reports</span>
          <span className="col-span-2">Role</span>
          <span className="col-span-1"></span>
        </div>
        {users.map((u) => (
          <div key={u.id} className="grid grid-cols-12 gap-2 items-center px-4 py-3 border-t border-slate-100 text-sm">
            <div className="col-span-4 min-w-0">
              <div className="font-medium text-slate-800 truncate">{u.name}</div>
              <div className="text-xs text-slate-400 truncate">{u.email}</div>
            </div>
            <span className="col-span-3 text-slate-600">{u.area}</span>
            <span className="col-span-2 text-slate-600">{u.reportCount}</span>
            <select
              value={u.role}
              onChange={(e) => handleRoleChange(u.id, e.target.value)}
              className="col-span-2 px-2 py-1 border border-slate-300 rounded-lg text-xs bg-white"
            >
              {ROLES.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
            <div className="col-span-1 text-right">
              {u.id !== currentUser.id && (
                <button onClick={() => setPendingDelete(u.id)} className="text-slate-400 hover:text-red-600">
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      <Modal
        open={!!pendingDelete}
        onClose={() => setPendingDelete(null)}
        title="Delete this user?"
        footer={
          <div className="flex justify-end gap-3">
            <button onClick={() => setPendingDelete(null)} className="px-4 py-2 text-sm rounded-lg border border-slate-300">
              Cancel
            </button>
            <button onClick={handleDelete} className="px-4 py-2 text-sm rounded-lg bg-red-600 text-white font-medium">
              Delete User
            </button>
          </div>
        }
      >
        <p className="text-sm text-slate-600">This can't be undone.</p>
      </Modal>
    </div>
  );
}
