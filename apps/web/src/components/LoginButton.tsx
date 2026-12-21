import { Link } from "react-router-dom";

export default function LoginButton() {
  return (
    <Link
      to="/login"
      aria-label="Masuk"
      title="Masuk"
      className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-slate-300 bg-white text-[#1a2394] transition hover:bg-[#1a2394] hover:text-white"
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21c0-4 3.6-6 8-6s8 2 8 6" />
      </svg>
    </Link>
  );
}