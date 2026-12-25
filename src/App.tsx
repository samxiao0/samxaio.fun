import { lazy, Suspense } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import {
  TreasureHuntProvider,
  useTreasureHunt,
} from "@/components/TreasureHuntContext";
import OwnerEditBar from "@/components/OwnerEditBar";
import CommandPalette from "@/components/CommandPalette";
import SeoHead from "@/components/SeoHead";
import BackgroundMusic from "@/components/BackgroundMusic";
import Portfolio from "./Portfolio";
const Admin = lazy(() => import("./pages/Admin"));
const client = new QueryClient();
function Site() {
  const { vaultRoute, vaultUnlocked } = useTreasureHunt();
  return (
    <>
      <SeoHead />
      <CommandPalette />
      <OwnerEditBar />
      <Toaster />
      <Sonner />
      <Suspense fallback={<p>Loading…</p>}>
        <Routes>
          {vaultUnlocked && vaultRoute && (
            <Route path={vaultRoute} element={<Admin />} />
          )}
          <Route path="*" element={<Portfolio />} />
        </Routes>
      </Suspense>
      <BackgroundMusic src="/eed86689c9723b7dfe0c6d1c034f6d5eed0c0091.mp3" />
    </>
  );
}
export default function App() {
  return (
    <QueryClientProvider client={client}>
      <TooltipProvider>
        <BrowserRouter>
          <TreasureHuntProvider>
            <Site />
          </TreasureHuntProvider>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
}
