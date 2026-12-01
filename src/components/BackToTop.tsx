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
      className="fixed bottom-16 right-3 sm:bottom-20 sm:right-5 z-40 inline-flex items-center gap-1 px-2.5 sm:px-3 py-2 bg-nb-cyan text-black font-mono text-[11px] sm:text-xs font-bold uppercase border-2 border-foreground shadow-brutal-sm hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-brutal active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all animate-pop-in no-print"
    >
      <ArrowUp className="w-3.5 h-3.5" />
      Top
    </button>
  );
};

export default BackToTop;
