import { Navigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import Loader from "./Loader.jsx";

/**
 * Wrap any <Route element={...}/> with this to require login,
 * and optionally restrict to specific roles.
 *
 * Usage:
 *   <Route path="/admin" element={
 *     <ProtectedRoute roles={["admin"]}><AdminDashboard/></ProtectedRoute>
 *   }/>
 */
export default function ProtectedRoute({ children, roles }) {
  const { user, loading } = useAuth();

  if (loading) return <Loader label="Checking your session..." />;

  if (!user) return <Navigate to="/login" replace />;

  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
}
