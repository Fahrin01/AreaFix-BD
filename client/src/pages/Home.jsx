import { Link } from "react-router-dom";
import { MapPinned, BarChart3, ShieldCheck } from "lucide-react";

// Free-to-use photo (Unsplash License, no attribution required) —
// "photography of wet asphalt road" by Tim Trad on Unsplash.
// https://unsplash.com/photos/photography-of-wet-asphalt-road-ZAFk9Xl50rw
const HERO_IMAGE =
  "https://images.unsplash.com/photo-1490410695069-4affdee840f2?auto=format&fit=crop&w=2000&q=80";

export default function Home() {
  return (
    <div>
      <section
        className="relative bg-slate-900 bg-cover bg-center"
        style={{ backgroundImage: `url(${HERO_IMAGE})` }}
      >
        {/* Dark gradient overlay so the white text stays readable over the photo */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/60 to-slate-900/90" />

        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-28 text-center">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight drop-shadow-sm">
            Make Your Area Better.
          </h1>
          <p className="mt-4 text-lg text-slate-200 max-w-2xl mx-auto">
            Report local problems, understand your community, and track real solutions.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/report"
              className="px-6 py-3 rounded-full bg-brand-600 text-white font-semibold hover:bg-brand-700 shadow-lg shadow-brand-900/30"
            >
              Report a Problem
            </Link>
            <Link
              to="/explore-areas"
              className="px-6 py-3 rounded-full bg-white/95 border border-white font-semibold text-slate-800 hover:bg-white"
            >
              Explore Your Area
            </Link>
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid gap-8 sm:grid-cols-3">
        <div className="text-center">
          <MapPinned className="w-8 h-8 mx-auto text-brand-600 mb-2" />
          <h3 className="font-semibold text-slate-800">Report & Locate</h3>
          <p className="text-sm text-slate-500 mt-1">
            Pin the exact location of a problem on the map with a photo and description.
          </p>
        </div>
        <div className="text-center">
          <BarChart3 className="w-8 h-8 mx-auto text-brand-600 mb-2" />
          <h3 className="font-semibold text-slate-800">See Real Analytics</h3>
          <p className="text-sm text-slate-500 mt-1">
            Every chart and ranking is computed live from actual reports — nothing is hardcoded.
          </p>
        </div>
        <div className="text-center">
          <ShieldCheck className="w-8 h-8 mx-auto text-brand-600 mb-2" />
          <h3 className="font-semibold text-slate-800">Track Resolution</h3>
          <p className="text-sm text-slate-500 mt-1">
            Follow a problem from report to verification to an authority actually fixing it.
          </p>
        </div>
      </section>
    </div>
  );
}
