import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const OFFSET_NAVBAR = 96;

export default function ScrollToTop() {
  const { pathname, hash, key } = useLocation();

  useEffect(() => {
    if (hash) {
      const id = decodeURIComponent(hash.slice(1));
      let percobaan = 0;

      const timer = setInterval(() => {
        const el = document.getElementById(id);
        percobaan += 1;

        if (el) {
          const top =
            el.getBoundingClientRect().top + window.scrollY - OFFSET_NAVBAR;
          window.scrollTo({ top: Math.max(top, 0), behavior: "smooth" });
          clearInterval(timer);
        } else if (percobaan > 20) {
          clearInterval(timer);
        }
      }, 50);

      return () => clearInterval(timer);
    }

    window.scrollTo(0, 0);
  }, [pathname, hash, key]);

  return null;
}
