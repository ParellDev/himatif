import { useState, type FormEvent } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { getAccount, saveAccount } from "../lib/demoAuth";

const field =
  "mt-2 block w-full rounded-xl border-2 border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 focus:border-[#1a2394] focus:outline-none";
const label = "block text-sm font-bold text-slate-900";
const menu = "rounded-xl px-4 py-3 text-left text-sm font-bold";

export default function Profil() {
  const navigate = useNavigate();
  const [account, setAccount] = useState(getAccount);
  const [tab, setTab] = useState<"profil" | "akun">("profil");
  const [message, setMessage] = useState("");

  if (!sessionStorage.getItem("user")) return <Navigate to="/login" replace />;

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const get = (key: string) => String(data.get(key) ?? "").trim();
    const next = { ...account };

    if (tab === "profil") {
      next.name = get("name");
      next.bio = get("bio");
    } else {
      const password = String(data.get("password"));
      if (data.get("current") !== account.password)
        return setMessage("Kata sandi lama salah.");
      if (password && password.length < 8)
        return setMessage("Kata sandi baru minimal 8 karakter.");
      if (password !== data.get("confirm"))
        return setMessage("Konfirmasi kata sandi tidak sama.");
      next.email = get("email").toLowerCase();
      next.password = password || account.password;
    }

    saveAccount(next);
    setAccount(next);
    if (tab === "akun") {
      sessionStorage.setItem("user", next.email);
      form.querySelectorAll<HTMLInputElement>("[type=password]").forEach((i) => (i.value = ""));
    }
    setMessage("Perubahan berhasil disimpan.");
  }

  function open(value: "profil" | "akun") {
    setTab(value);
    setMessage("");
  }

  function logout() {
    sessionStorage.removeItem("user");
    navigate("/login", { replace: true });
  }

  const style = (active: boolean) =>
    `${menu} ${active ? "bg-[#1a2394] text-white" : "text-slate-700 hover:bg-white"}`;

  return (
    <div className="min-h-[75vh] bg-[#f5f1e8]">
      <header className="bg-[#1a2394] text-white">
        <div className="mx-auto flex max-w-[1200px] items-center gap-5 px-6 py-12">
          <span className="grid h-20 w-20 shrink-0 place-items-center rounded-full bg-[#f2c94c] text-3xl font-extrabold text-slate-900">
            {account.name.charAt(0).toUpperCase()}
          </span>
          <div className="min-w-0">
            <h1 className="text-3xl font-extrabold">{account.name}</h1>
            <p className="text-blue-100">{account.email}</p>
            {account.bio && <p className="mt-1 text-sm text-blue-100">{account.bio}</p>}
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1200px] gap-8 px-6 py-12 md:grid-cols-[240px_1fr]">
        <nav className="flex flex-col gap-2">
          <button type="button" onClick={() => open("profil")} className={style(tab === "profil")}>Edit Profil</button>
          <button type="button" onClick={() => open("akun")} className={style(tab === "akun")}>Pengaturan Akun</button>
          <button type="button" onClick={logout} className={`${menu} text-red-700 hover:bg-white`}>Keluar</button>
        </nav>

        <form key={tab} onSubmit={handleSubmit} className="max-w-xl space-y-5">
          <h2 className="text-2xl font-extrabold text-slate-900">
            {tab === "profil" ? "Edit Profil" : "Pengaturan Akun"}
          </h2>

          {tab === "profil" ? (
            <>
              <label className={label}>
                Nama
                <input name="name" required defaultValue={account.name} className={field} />
              </label>
              <label className={label}>
                Bio
                <textarea name="bio" rows={4} defaultValue={account.bio} className={field} />
              </label>
            </>
          ) : (
            <>
              <label className={label}>
                Email (ID login)
                <input name="email" type="email" required defaultValue={account.email} className={field} />
              </label>
              <label className={label}>
                Kata sandi lama
                <input name="current" type="password" required className={field} />
              </label>
              <label className={label}>
                Kata sandi baru (boleh dikosongkan)
                <input name="password" type="password" className={field} />
              </label>
              <label className={label}>
                Ulangi kata sandi baru
                <input name="confirm" type="password" className={field} />
              </label>
            </>
          )}

          <button type="submit" className="rounded-xl bg-[#1a2394] px-7 py-3.5 text-sm font-bold text-white hover:bg-[#141b73]">
            Simpan Perubahan
          </button>
          {message && <p role="status" className="text-sm font-bold text-slate-900">{message}</p>}
        </form>
      </div>
    </div>
  );
}