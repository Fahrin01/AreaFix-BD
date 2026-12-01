import { createContext, useContext, useEffect, useState } from "react";
import api from "../services/api.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem("areafix_token") || null);
  const [loading, setLoading] = useState(true);

  // On first load, if we have a token, ask the backend who we are.
  // This keeps the user logged in across page refreshes.
  useEffect(() => {
    async function loadCurrentUser() {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const res = await api.get("/auth/me");
        setUser(res.data.user);
      } catch (err) {
        // Token invalid/expired — clear it
        localStorage.removeItem("areafix_token");
        setToken(null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    }
    loadCurrentUser();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  function login(newToken, newUser) {
    localStorage.setItem("areafix_token", newToken);
    setToken(newToken);
    setUser(newUser);
  }

  function logout() {
    localStorage.removeItem("areafix_token");
    setToken(null);
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout, setUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside an AuthProvider");
  return ctx;
}
