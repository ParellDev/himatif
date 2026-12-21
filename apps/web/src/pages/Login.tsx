import { useState, type FormEvent } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { HOME_BY_ROLE, useAuth } from "../lib/Auth";
import { inputClass } from "../components/Ui";

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  if (user) return <Navigate to={HOME_BY_ROLE[user.role]} replace />;

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const u = login(username, password);
    if (!u) return setError("Username atau password salah");
    navigate(HOME_BY_ROLE[u.role], { replace: true });
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <form
        onSubmit={onSubmit}
        className="w-full max-w-sm space-y-4 rounded-2xl border border-slate-200 bg-white p-6"
      >
        <div className="text-center">
          <img
            src="/images/Logo_HIMATIF.png"
            alt="HIMATIF"
            className="mx-auto h-14 w-14 object-contain"
          />
          <h1 className="mt-2 text-xl font-bold">Masuk Pengurus</h1>
        </div>
        <input
          className={inputClass}
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
        <input
          className={inputClass}
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button className="w-full rounded-lg bg-slate-900 py-2 text-sm font-semibold text-white hover:bg-slate-700">
          Masuk
        </button>
        <p className="text-center text-xs text-slate-400">
          Demo: admin/admin123 · sekretaris/sekre123 · bendahara/benda123
        </p>
      </form>
    </div>
  );
}
