import SafeImage from "./SafeImage";
export default function PersonCard({ name, role, photo }: { name: string; role: string; photo?: string }) {
  return <article className="overflow-hidden rounded-xl bg-slate-900 text-white"><SafeImage src={photo ?? ""} alt={name} fallback="Foto belum tersedia"/><div className="p-4"><h4 className="font-bold">{name}</h4><p className="text-sm text-slate-300">{role}</p></div></article>;
}
