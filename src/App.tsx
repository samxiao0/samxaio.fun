import { lazy, Suspense } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "@/components/ThemeProvider";
import { UiStyleProvider, useUiStyle } from "@/components/UiStyleProvider";
import Index from "./pages/Index";
import Footer from "@/components/Footer";
import ScrollToTop from "@/components/ScrollToTop";
import BackgroundMusic from "@/components/BackgroundMusic";
import SeoHead from "@/components/SeoHead";
import ScrollProgress from "@/components/ScrollProgress";
import { TreasureHuntProvider, SECRET_VAULT_ROUTE } from "@/components/TreasureHuntContext";
import OwnerEditBar from "@/components/OwnerEditBar";
import CommandPalette from "@/components/CommandPalette";
import BackToTop from "@/components/BackToTop";

const Projects = lazy(() => import("./pages/Projects"));
const About = lazy(() => import("./pages/About"));
const Resume = lazy(() => import("./pages/Resume"));
const Admin = lazy(() => import("./pages/Admin"));
const NotFound = lazy(() => import("./pages/NotFound"));
const UiWelcomePrompt = lazy(() => import("./components/UiWelcomePrompt"));

const queryClient = new QueryClient();

const RouteFallback = () => (
  <div className="min-h-[60vh] flex items-center justify-center px-6 pt-28">
    <div className="px-4 py-2 border border-primary bg-card text-primary shadow-brutal-sm font-mono text-xs font-bold uppercase">
      $ loading module...
    </div>
  </div>
);

const ShellFrame = ({ children }: { children: React.ReactNode }) => {
  const { uiStyle, needsUiPick } = useUiStyle();
  return (
    <div className="min-h-screen flex flex-col portfolio-backdrop relative">
      {uiStyle === "ascii" && (
        <div
          className="fixed inset-0 pointer-events-none z-30 crt-scanlines opacity-20"
          aria-hidden="true"
        />
      )}
      {needsUiPick && (
        <Suspense fallback={null}>
          <UiWelcomePrompt />
        </Suspense>
      )}
      {children}
    </div>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider defaultTheme="dark">
      <UiStyleProvider defaultStyle="minimal">
        <TooltipProvider>
          <BrowserRouter>
            <TreasureHuntProvider>
              <SeoHead />
              <ScrollToTop />
              <ScrollProgress />
              <CommandPalette />
              <ShellFrame>
                <Toaster />
                <Sonner />
                <BackgroundMusic
                  src="/eed86689c9723b7dfe0c6d1c034f6d5eed0c0091.mp3"
                  title="BGM"
                />
                <BackToTop />
                <OwnerEditBar />
                <div className="flex-grow">
                  <Suspense fallback={<RouteFallback />}>
                    <Routes>
                      <Route path="/" element={<Index />} />
                      <Route path="/projects" element={<Projects />} />
                      <Route path="/about" element={<About />} />
                      <Route path="/resume" element={<Resume />} />
                      <Route path={SECRET_VAULT_ROUTE} element={<Admin />} />
                      <Route path="/admin" element={<Admin />} />
                      {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
                      <Route path="*" element={<NotFound />} />
                    </Routes>
                  </Suspense>
                </div>
                <Footer />
              </ShellFrame>
            </TreasureHuntProvider>
          </BrowserRouter>
        </TooltipProvider>
      </UiStyleProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
