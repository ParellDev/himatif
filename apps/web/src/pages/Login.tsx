import { useState, type FormEvent } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { HOME_BY_ROLE, useAuth } from "../lib/Auth";

const field =
  "mt-1 w-full rounded-lg border-2 border-slate-900 bg-white px-3 py-2 text-sm text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-700";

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
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-8">
      <div className="grid w-full max-w-3xl overflow-hidden rounded-2xl border-2 border-slate-900 bg-white shadow-[6px_6px_0_#f2c94c] md:grid-cols-2">
        {/* Identitas */}
        <div className="flex flex-col justify-between gap-8 border-b-2 border-slate-900 bg-[#1a2392] p-8 text-white md:border-b-0 md:border-r-2">
          <div className="flex h-20 w-20 items-center justify-center rounded-2xl border-2 border-slate-900 bg-white p-2">
            <img src="/images/Logo_HIMATIF.png" alt="Logo HIMATIF" className="h-full w-full object-contain" />
          </div>
          <div>
            <p className="text-3xl font-extrabold">HIMATIF UNINUS</p>
            <p className="mt-2 text-sm text-blue-100">
              Kelola keuangan dan surat-menyurat kepengurusan dalam satu tempat.
            </p>
            <div className="mt-6 h-3 w-24 rounded-full bg-[#f2c94c]" />
          </div>
        </div>

        {/* Form */}
        <form onSubmit={onSubmit} className="space-y-4 p-8">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">Masuk pengurus</h1>
            <p className="text-sm text-slate-500">Gunakan akun sesuai jabatanmu</p>
          </div>

          <label className="block text-sm font-bold text-slate-900">
            Username
            <input
              className={field}
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </label>

          <label className="block text-sm font-bold text-slate-900">
            Password
            <input
              className={field}
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </label>

          {error && (
            <p role="alert" className="rounded-lg border-2 border-red-600 bg-red-50 px-3 py-2 text-sm font-bold text-red-700">
              {error}
            </p>
          )}

          <button className="w-full rounded-lg border-2 border-slate-900 bg-[#f2c94c] py-2 text-sm font-bold text-slate-900 hover:bg-[#1a2392] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-700">
            Masuk
          </button>
        </form>
      </div>
    </main>
  );
}