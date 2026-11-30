import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { api } from "../api.js";

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [favIds, setFavIds] = useState(new Set()); // ids of favourited pets (adopters)

  const loadFavs = useCallback(async () => {
    try {
      const favs = await api("/favourites");
      setFavIds(new Set(favs.map((f) => f.pet._id)));
    } catch { setFavIds(new Set()); }
  }, []);

  // restore session on refresh
  useEffect(() => {
    const token = localStorage.getItem("pawhome_token");
    if (!token) return setLoading(false);
    api("/auth/me")
      .then(({ user }) => { setUser(user); if (user.role === "adopter") loadFavs(); })
      .catch(() => localStorage.removeItem("pawhome_token"))
      .finally(() => setLoading(false));
  }, [loadFavs]);

  const authenticate = async (path, body) => {
    const { token, user } = await api(path, { method: "POST", body });
    localStorage.setItem("pawhome_token", token);
    setUser(user);
    if (user.role === "adopter") loadFavs();
    return user;
  };

  const login = (email, password) => authenticate("/auth/login", { email, password });
  const register = (form) => authenticate("/auth/register", form);
  const logout = () => { localStorage.removeItem("pawhome_token"); setUser(null); setFavIds(new Set()); };

  const toggleFav = async (petId) => {
    const isFav = favIds.has(petId);
    await api(`/favourites/${petId}`, { method: isFav ? "DELETE" : "POST" });
    setFavIds((prev) => {
      const next = new Set(prev);
      isFav ? next.delete(petId) : next.add(petId);
      return next;
    });
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, favIds, toggleFav }}>
      {children}
    </AuthContext.Provider>
  );
}
