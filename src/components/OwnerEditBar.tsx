import { Link, useLocation } from "react-router-dom";
import { Edit3, LogOut } from "lucide-react";
import { useAdminAuth } from "@/hooks/useAdminAuth";
import { SECRET_VAULT_ROUTE } from "@/components/TreasureHuntContext";

const OwnerEditBar = () => {
  const { isAuthenticated, user, logout } = useAdminAuth();
  const { pathname } = useLocation();

  if (!isAuthenticated || pathname === SECRET_VAULT_ROUTE) {
    return null;
  }

  return (
    <div className="fixed bottom-3 left-3 sm:bottom-5 sm:left-5 z-50 no-print animate-pop-in max-w-[calc(100vw-8rem)]">
      <div className="flex items-center gap-1.5 sm:gap-2 border-2 border-foreground bg-nb-lime text-black px-2.5 sm:px-3 py-1.5 sm:py-2 shadow-brutal-pop">
        <span className="font-mono text-[11px] font-bold uppercase hidden sm:inline">
          OWNER: {user?.email}
        </span>
        <Link
          to={SECRET_VAULT_ROUTE}
          className="inline-flex items-center gap-1 px-2.5 py-1 bg-black text-white font-mono text-[11px] font-bold uppercase border border-black hover:bg-primary hover:text-black transition-colors"
        >
          <Edit3 className="w-3 h-3" />
          Edit Site
        </Link>
        <button
          type="button"
          onClick={() => logout()}
          className="p-1 bg-white text-black border border-black hover:bg-destructive hover:text-white transition-colors"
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
