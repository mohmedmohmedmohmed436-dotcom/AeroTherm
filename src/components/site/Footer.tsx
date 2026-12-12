import { Link } from "react-router-dom";

import { LmbsLogo } from "./LmbsLogo";

export function Footer() {
  return (
    <footer className="border-t border-[#1D3554] bg-navy text-[#F7FAFD]">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-3">
        <div>
          <div className="flex items-center gap-2.5">
            <LmbsLogo tone="light" />
            <span className="font-display text-2xl font-bold tracking-wide text-[#F7FAFD]">AeroTherm</span>
          </div>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-[#CFE6F7]">
            A 3-layer thermal protection system with a 3D vascular cooling layer and predictive cooling control.
            Prepared for science and engineering competitions.
          </p>
          <p className="mt-3 text-xs text-[#8C9AAB]">
            All results on this site are computer simulations or planned experiments — not experimental data.
          </p>
        </div>
        <div>
          <h3 className="font-display text-sm font-semibold uppercase tracking-[0.14em] text-[#3E9BE0]">
            Acknowledgements
          </h3>
          <p className="mt-3 text-sm leading-relaxed text-[#CFE6F7]">
            Faculty supervisor &amp; mentorship for thermal engineering guidance.
            <br />
            School engineering workshop for prototype fabrication access.
          </p>
          <p className="mt-2 text-sm text-[#D5DCE4]">
            Prototype test rig inspired by the AB Tech Gexpo YouTube channel.
          </p>
        </div>
        <div>
          <h3 className="font-display text-sm font-semibold uppercase tracking-[0.14em] text-[#3E9BE0]">
            Navigation
          </h3>
          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm">
            <Link to="/" className="text-[#CFE6F7] transition-colors hover:text-[#3E9BE0]">
              Project
            </Link>
            <Link to="/aircraft" className="text-[#CFE6F7] transition-colors hover:text-[#3E9BE0]">
              Aircraft
            </Link>
            <Link to="/3d-studio" className="text-[#CFE6F7] transition-colors hover:text-[#3E9BE0]">
              3D Studio
            </Link>
            <Link to="/simulation" className="text-[#CFE6F7] transition-colors hover:text-[#3E9BE0]">
              AI Simulation
            </Link>
          </div>
          <p className="mt-4 text-xs text-[#8C9AAB]">
            Deterministic browser physics · Independent Hard Fail-Safe
          </p>
        </div>
      </div>
    </footer>
  );
}
