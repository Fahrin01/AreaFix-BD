import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="max-w-lg mx-auto px-4 py-24 text-center">
      <h1 className="text-6xl font-extrabold text-brand-600">404</h1>
      <p className="mt-3 text-slate-600">This page doesn&apos;t exist.</p>
      <Link to="/" className="mt-6 inline-block text-brand-700 font-medium">
        Go back home
      </Link>
    </div>
  );
}
