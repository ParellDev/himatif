export default function ApiState({ loading, error, onRetry }: { loading: boolean; error: string; onRetry: () => void }) {
  if (loading) return <p role="status" className="py-4 text-slate-300">Memuat data…</p>;
  if (error) return <div role="alert" className="my-4 rounded-xl bg-red-950 p-4 text-red-200"><p>{error}</p><button className="mt-2 underline" onClick={onRetry}>Coba lagi</button></div>;
  return null;
}
