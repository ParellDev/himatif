
import { siteTw } from "../ui/siteClasses";

export default function BrandLoader({
  label = "Memuat data…",
  fullScreen = false,
}: {
  label?: string;
  fullScreen?: boolean;
}) {
  return (
    <div
      className={`${siteTw.brandLoader} ${fullScreen ? siteTw.brandLoaderFull : ""}`}
      role="status"
      aria-live="polite"
      aria-label={label}
    >
      <span className={siteTw.brandLoaderMark}>
        <img src="/images/Logo_HIMATIF.png" alt="" />
        <i />
      </span>
      <span>{label}</span>
    </div>
  );
}
