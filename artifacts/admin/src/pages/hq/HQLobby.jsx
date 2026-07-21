import { Link } from "react-router-dom";

export default function HQLobby() {
  return (
    <div className="min-h-screen bg-[#0a0f1e] text-white flex flex-col items-center justify-center px-6">
      {/* Back link */}
      <div className="absolute top-6 left-8">
        <Link
          to="/hq"
          className="text-gray-500 hover:text-gray-300 text-sm flex items-center gap-1.5 transition-colors"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M11 17l-5-5m0 0l5-5m-5 5h12" />
          </svg>
          Back
        </Link>
      </div>

      <div className="max-w-md w-full text-center">
        {/* HQ crest */}
        <div className="w-20 h-20 mx-auto mb-8 rounded-full border-2 border-amber-500/50 bg-amber-500/10 flex items-center justify-center">
          <svg className="w-10 h-10 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 21V7.5L12 3l9 4.5V21M9 21V12h6v9" />
          </svg>
        </div>

        <h2 className="text-3xl font-serif font-bold mb-3">
          Welcome to LRMC Headquarters
        </h2>
        <p className="text-gray-400 mb-10">
          Access to the Headquarters is restricted to Executive roles.
        </p>

        {/* Executive entrance card */}
        <div className="border border-amber-500/30 bg-amber-500/5 rounded-xl p-8">
          <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-amber-500/15 flex items-center justify-center">
            <svg className="w-6 h-6 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-amber-300 mb-2">Executive Entrance</h3>
          <p className="text-gray-500 text-sm mb-6">
            Founders and Administrators only
          </p>
          <Link
            to="/hq/login"
            className="block w-full py-3 px-6 bg-amber-500 hover:bg-amber-400 text-black font-bold rounded-lg transition-all duration-200 text-center"
          >
            Executive Login
          </Link>
        </div>

        <p className="mt-8 text-gray-700 text-xs">
          Unauthorised access attempts are logged and reported.
        </p>
      </div>
    </div>
  );
}
