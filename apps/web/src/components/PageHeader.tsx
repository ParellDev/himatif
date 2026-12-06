import { siteTw } from "../ui/siteClasses";
import { sharedTw } from "../ui/sharedClasses";

type Props = { eyebrow: string; title: string; desc?: string };
export default function PageHeader({ eyebrow, title, desc }: Props) {
  return <header className={siteTw.pageHeader}><div className="container page-header-inner"><span className={sharedTw.eyebrow}>{eyebrow}</span><h1 className="my-3 text-4xl font-extrabold">{title}</h1>{desc && <p className="max-w-2xl text-slate-300">{desc}</p>}</div></header>;
}
