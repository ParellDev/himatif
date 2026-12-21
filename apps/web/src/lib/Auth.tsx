import { createContext, useContext, useState, type ReactNode } from "react";

export type Role = "admin" | "sekretaris" | "bendahara";

export type User = {
  username: string;
  nama: string;
  role: Role;
};

// Akun demo — nanti ganti dengan request ke API (apps/api)
const DEMO_USERS: (User & { password: string })[] = [
  { username: "admin", password: "admin123", nama: "Admin HIMATIF", role: "admin" },
  { username: "sekretaris", password: "sekre123", nama: "Sekretaris HIMATIF", role: "sekretaris" },
  { username: "bendahara", password: "benda123", nama: "Bendahara HIMATIF", role: "bendahara" },
];

const KEY = "himatif_user";

type AuthCtx = {
  user: User | null;
  login: (username: string, password: string) => User | null;
  logout: () => void;
};

const AuthContext = createContext<AuthCtx | null>(null);

function loadUser(): User | null {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(loadUser);

  const login = (username: string, password: string) => {
    const found = DEMO_USERS.find(
      (u) => u.username === username.trim() && u.password === password
    );
    if (!found) return null;
    const { password: _pw, ...safeUser } = found;
    localStorage.setItem(KEY, JSON.stringify(safeUser));
    setUser(safeUser);
    return safeUser;
  };

  const logout = () => {
    localStorage.removeItem(KEY);
    setUser(null);
  };

  return <AuthContext.Provider value={{ user, login, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth harus dipakai di dalam <AuthProvider>");
  return ctx;
}

// Halaman awal tiap role setelah login
export const HOME_BY_ROLE: Record<Role, string> = {
  admin: "/admin",
  sekretaris: "/sekretaris",
  bendahara: "/bendahara",
};