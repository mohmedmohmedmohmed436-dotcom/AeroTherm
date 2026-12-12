import { useEffect } from "react";
import { BrowserRouter, Link, Route, Routes, useLocation } from "react-router-dom";

import { ChatWidget } from "@/components/chat/ChatWidget";
import { Footer } from "@/components/site/Footer";
import { Navbar } from "@/components/site/Navbar";
import StudioPage from "@/routes/3d-studio";
import AircraftPage from "@/routes/aircraft";
import ProjectPage from "@/routes/index";
import SimulationPage from "@/routes/simulation";

const ROUTE_TITLES: Record<string, string> = {
  "/": "AeroTherm — Triple-Hybrid Thermal Protection for Hybrid-Electric Aircraft",
  "/aircraft": "Aircraft Systems — AeroTherm",
  "/3d-studio": "3D Studio — AeroTherm",
  "/simulation": "AeroTherm AI Simulation — Wall Temperature & Cooling Model",
};

function RouteEffects() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    document.title = ROUTE_TITLES[pathname] ?? "AeroTherm — Triple-Hybrid Thermal Protection System";
    if (!hash) {
      window.scrollTo({ top: 0, behavior: "auto" });
    }
  }, [pathname, hash]);

  return null;
}

function NotFoundPage() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4 py-16">
      <div className="max-w-md text-center">
        <p className="font-mono text-6xl font-bold text-primary">404</p>
        <h1 className="mt-3 text-2xl font-semibold">Page not found</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          The route you requested does not exist in AeroTherm.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Back to Project
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter basename="/AeroTherm">
      <RouteEffects />
      <div className="flex min-h-screen flex-col">
        <Navbar />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<ProjectPage />} />
            <Route path="/aircraft" element={<AircraftPage />} />
            <Route path="/3d-studio" element={<StudioPage />} />
            <Route path="/simulation" element={<SimulationPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </main>
        <Footer />
      </div>
      <ChatWidget />
    </BrowserRouter>
  );
}
