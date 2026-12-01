import { Link, useLocation } from "react-router-dom";
import { useEffect } from "react";
import Nav from "@/components/Nav";
import { Button } from "@/components/ui/button";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="min-h-screen">
      <Nav />
      <main id="main-content" className="max-w-3xl mx-auto px-6 pt-36 pb-20">
        <div className="border-[3px] border-foreground bg-card shadow-brutal-lg p-10 text-center animate-pop-in">
          <span className="inline-block px-3 py-1 mb-4 bg-nb-yellow text-black border-2 border-foreground shadow-brutal-pop-sm font-mono text-xs font-bold uppercase">
            Error // Route Missing
          </span>
          <h1 className="mb-3 text-6xl sm:text-7xl font-extrabold tracking-tight">404</h1>
          <p className="mb-8 text-lg text-muted-foreground">
            Oops! This page doesn’t exist.
          </p>
          <Button asChild size="lg">
            <Link to="/">Return to Home</Link>
          </Button>
        </div>
      </main>
    </div>
  );
};

export default NotFound;
