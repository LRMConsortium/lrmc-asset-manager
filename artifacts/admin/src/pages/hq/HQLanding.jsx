import { Link } from "react-router-dom";

export default function HQLanding() {
  return (
    <div className="min-h-screen bg-[#0a0f1e] text-white flex flex-col items-center justify-center relative overflow-hidden">
      {/* Background grid */}
      <div
        className="absolute inset-0 opacity-10"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.05) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />

      <div className="relative z-10 flex flex-col items-center text-center px-6 max-w-3xl">
        {/* Badge */}
        <div className="mb-6 px-4 py-1.5 rounded-full border border-amber-500/40 bg-amber-500/10 text-amber-400 text-xs font-semibold tracking-widest uppercase">
          Institutional Access
        </div>

        {/* Marquee heading */}
        <h1 className="text-5xl md:text-7xl font-serif font-bold tracking-tight mb-6 leading-none">
          Legacy Rental Management Consortium
        </h1>

        <p className="text-gray-400 text-lg md:text-xl mb-10 leading-relaxed max-w-xl">
          Institutional Headquarters for Residency, Housing, Treasury, and Governance.
        </p>

        <Link
          to="/hq/lobby"
          className="inline-flex items-center gap-3 px-8 py-4 bg-amber-500 hover:bg-amber-400 text-black font-bold rounded-lg text-lg transition-all duration-200 shadow-lg shadow-amber-500/25 hover:shadow-amber-400/40 hover:-translate-y-0.5"
        >
          Enter Headquarters
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
          </svg>
        </Link>

        <p className="mt-8 text-gray-600 text-sm">
          Restricted to authorised personnel only
        </p>
      </div>

      {/* Corner crest */}
      <div className="absolute bottom-8 left-8 text-gray-700 text-xs tracking-widest uppercase font-mono">
        LRMC HQ · Confidential
      </div>
      <div className="absolute bottom-8 right-8 text-gray-700 text-xs tracking-widest uppercase font-mono">
        Est. Consortium
      </div>
    </div>
  );
}
