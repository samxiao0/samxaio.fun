import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";

const BackToTop = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 360);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      aria-label="Scroll back to top"
      className="fixed bottom-14 right-2.5 sm:bottom-20 sm:right-5 z-40 inline-flex items-center gap-1 px-2 py-1.5 sm:px-3 sm:py-2 bg-card text-primary font-mono text-[10px] sm:text-xs font-bold uppercase border border-border shadow-brutal-sm hover:border-primary transition-all animate-pop-in no-print"
    >
      <ArrowUp className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
      TOP
    </button>
  );
};

export default BackToTop;
