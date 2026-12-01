import { Link, useLocation } from "react-router-dom";
import { Edit3, LogOut } from "lucide-react";
import { useAdminAuth } from "@/hooks/useAdminAuth";
import { useTreasureHunt } from "@/components/TreasureHuntContext";

const OwnerEditBar = () => {
  const { isAuthenticated, user, logout } = useAdminAuth();
  const { vaultUnlocked, vaultRoute } = useTreasureHunt();
  const { pathname } = useLocation();

  if (!isAuthenticated || !vaultUnlocked || !vaultRoute || pathname === vaultRoute) {
    return null;
  }

  return (
    <div className="fixed bottom-3 left-3 sm:bottom-5 sm:left-5 z-50 no-print animate-pop-in max-w-[calc(100vw-8rem)]">
      <div className="flex items-center gap-1.5 sm:gap-2 border border-primary bg-card text-foreground px-2.5 sm:px-3 py-1.5 sm:py-2 shadow-brutal-pop">
        <span className="font-mono text-[11px] font-bold uppercase text-primary hidden sm:inline">
          ROOT: {user?.email}
        </span>
        <Link
          to={vaultRoute}
          className="inline-flex items-center gap-1 px-2.5 py-1 bg-primary text-primary-foreground font-mono text-[11px] font-bold uppercase hover:opacity-90 transition-opacity"
        >
          <Edit3 className="w-3 h-3" />
          Edit CMS
        </Link>
        <button
          type="button"
          onClick={() => logout()}
          className="p-1 bg-background text-foreground border border-border hover:border-destructive hover:text-destructive transition-colors"
          title="Sign out"
          aria-label="Sign out"
        >
          <LogOut className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};

export default OwnerEditBar;
