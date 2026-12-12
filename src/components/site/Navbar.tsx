import { Menu, X } from "lucide-react";
import { useState } from "react";
import { Link, NavLink } from "react-router-dom";

import { LmbsLogo } from "@/components/site/LmbsLogo";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const NAV = [
  { to: "/", label: "Project" },
  { to: "/aircraft", label: "Aircraft" },
  { to: "/3d-studio", label: "3D Studio" },
  { to: "/simulation", label: "Simulation" },
] as const;

export function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6">
        {/* Brand emblem + wordmark */}
        <Link
          to="/"
          className="flex shrink-0 items-center gap-2.5 whitespace-nowrap"
          onClick={() => setOpen(false)}
        >
          <LmbsLogo tone="navy" />
          <span className="font-display text-2xl font-bold tracking-wide text-navy">
            AeroTherm
          </span>
        </Link>

        {/* Primary text navigation links */}
        <nav aria-label="Primary" className="hidden items-center gap-7 md:flex">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              className={({ isActive }) =>
                cn(
                  "shrink-0 whitespace-nowrap border-b-2 py-1 text-sm font-medium transition-colors",
                  isActive
                    ? "border-primary text-navy"
                    : "border-transparent text-muted-foreground hover:border-border hover:text-navy",
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Primary action + mobile toggle */}
        <div className="flex shrink-0 items-center gap-2">
          <Button asChild variant="hero" size="sm" className="hidden md:inline-flex">
            <Link to="/simulation">Run Simulation</Link>
          </Button>
          <button
            type="button"
            className="inline-flex size-10 items-center justify-center rounded-md text-navy hover:bg-surface md:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      <div className={cn("border-t border-border bg-surface md:hidden", open ? "block" : "hidden")}>
        <nav aria-label="Mobile" className="mx-auto flex max-w-7xl flex-col px-4 py-2">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                cn(
                  "rounded-md px-3 py-3 text-sm font-medium transition-colors",
                  isActive ? "bg-surface-raised text-navy" : "text-muted-foreground hover:text-navy",
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  );
}
