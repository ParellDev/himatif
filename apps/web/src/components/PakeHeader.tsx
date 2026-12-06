import { siteTw } from "../ui/siteClasses";
import { sharedTw } from "../ui/sharedClasses";

type Props = { eyebrow: string; title: string; desc?: string };

export default function PageHeader({ eyebrow, title, desc }: Props) {
  return (
    <header className={siteTw.pageHeader}>
      <div className="container page-header-inner">
        <span className={sharedTw.eyebrow}>{eyebrow}</span>
        <h1>{title}</h1>
        {desc && <p>{desc}</p>}
      </div>
    </header>
  );
}
