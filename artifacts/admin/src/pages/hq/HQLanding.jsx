import React from "react";
import { useNavigate } from "react-router-dom";

export default function HQLanding() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#080c14] text-white flex flex-col">

      {/* Hero Section */}
      <div className="flex flex-col items-center justify-center py-20 px-6">
        <div className="text-center">
          <div className="text-5xl font-bold text-[#D4AF37] mb-4">
            Legacy Rental Management Consortium Headquarters
          </div>

          <div className="text-xl text-gray-300 mb-10">
            Administration &amp; Backoffice Portal
          </div>

          <div className="flex flex-col md:flex-row gap-4 justify-center">
            <button
              onClick={() => navigate("/hq/login")}
              className="px-8 py-3 bg-[#D4AF37] text-black font-semibold rounded shadow hover:bg-yellow-400 transition"
            >
              Administration Login
            </button>

            <button
              onClick={() => navigate("/hq/login")}
              className="px-8 py-3 bg-white text-black font-semibold rounded shadow hover:bg-gray-200 transition"
            >
              Backoffice Login
            </button>
          </div>
        </div>
      </div>

      {/* Mission Section */}
      <div className="bg-[#0d1220] py-16 px-6">
        <div className="max-w-4xl mx-auto text-center text-gray-300 text-lg leading-relaxed">
          LRMC is committed to making renting a home in Africa easier for property owners
          and renters, creating opportunities for drivers, and generating both remote and
          office jobs for Africans. We operate under Allah&apos;s decree and strive to make life
          easier for others and ourselves.
        </div>
      </div>

      {/* Operational Pillars */}
      <div className="py-20 px-6 bg-[#080c14]">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-10">

          <div className="bg-[#0d1220] border border-[#D4AF37] rounded-lg p-6 text-center">
            <h3 className="text-2xl font-semibold text-[#D4AF37] mb-3">Administration</h3>
            <p className="text-gray-300">
              Staff management, member registry, and platform oversight.
            </p>
          </div>

          <div className="bg-[#0d1220] border border-[#D4AF37] rounded-lg p-6 text-center">
            <h3 className="text-2xl font-semibold text-[#D4AF37] mb-3">Backoffice Operations</h3>
            <p className="text-gray-300">
              Document verification, settlement processing, risk checks, and workflow support.
            </p>
          </div>

          <div className="bg-[#0d1220] border border-[#D4AF37] rounded-lg p-6 text-center">
            <h3 className="text-2xl font-semibold text-[#D4AF37] mb-3">HQ Operations</h3>
            <p className="text-gray-300">
              Regional coordination, platform metrics, and business performance monitoring.
            </p>
          </div>

        </div>
      </div>

      {/* Footer */}
      <div className="bg-[#0d1220] py-8 text-center text-gray-400 text-sm">
        Legacy Rental Management Consortium Headquarters<br />
        Administration &amp; Backoffice Division<br />
        &copy; 2026 LRMC Consortium
      </div>
    </div>
  );
}
