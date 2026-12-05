import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-300 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 md:grid-cols-4 gap-8 text-sm">
        <div>
          <div className="text-white font-bold text-lg mb-2">AreaFix BD</div>
          <p className="text-slate-400">
            Turning local problems into understandable data and tracking real solutions,
            area by area across Bangladesh.
          </p>
        </div>
        <div>
          <div className="text-white font-semibold mb-2">Platform</div>
          <ul className="space-y-1 text-slate-400">
            <li><Link to="/map" className="hover:text-white">Problem Map</Link></li>
            <li><Link to="/explore-areas" className="hover:text-white">Explore Areas</Link></li>
            <li><Link to="/analytics" className="hover:text-white">Analytics</Link></li>
          </ul>
        </div>
        <div>
          <div className="text-white font-semibold mb-2">Account</div>
          <ul className="space-y-1 text-slate-400">
            <li><Link to="/login" className="hover:text-white">Login</Link></li>
            <li><Link to="/register" className="hover:text-white">Register</Link></li>
          </ul>
        </div>
        <div>
          <div className="text-white font-semibold mb-2">Project</div>
          <p className="text-slate-400">
            A university civic-tech project. All data shown for demo areas is seeded sample data
            unless generated from real user reports.
          </p>
        </div>
      </div>
      <div className="border-t border-slate-800 py-4 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} AreaFix BD. Built as an academic project.
      </div>
    </footer>
  );
}
