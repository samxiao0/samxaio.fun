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
      <main id="main-content" className="max-w-3xl mx-auto px-4 sm:px-6 pt-32 pb-20">
        <div className="term-window p-8 sm:p-10 text-center animate-pop-in">
          <span className="inline-block px-3 py-1 mb-4 bg-muted text-destructive border border-border font-mono text-xs font-bold uppercase">
            ERR 404 // ROUTE NOT FOUND
          </span>
          <pre className="font-mono text-xs sm:text-sm text-primary mb-4 select-none overflow-x-auto">{` _  _    ___  _  _   
| || |  / _ \\| || |  
| || |_| | | | || |_ 
|__   _| | | |__   _|
   |_|  \\___/   |_|  `}</pre>
          <p className="mb-8 text-sm text-muted-foreground">
            bash: {location.pathname}: No such route or directory
          </p>
          <Button asChild size="lg">
            <Link to="/">cd ~/home</Link>
          </Button>
        </div>
      </main>
    </div>
  );
};

export default NotFound;
