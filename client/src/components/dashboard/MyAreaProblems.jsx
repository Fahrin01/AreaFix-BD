import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { MapPin } from "lucide-react";
import Loader from "../common/Loader.jsx";
import ProblemCard from "../problems/ProblemCard.jsx";
import { getAreas } from "../../services/areaService.js";
import { getReports } from "../../services/reportService.js";
import { matchArea } from "../../utils/matchArea.js";

const PAGE_SIZE = 6;

/**
 * Lists the problems reported in the area the user entered when they
 * registered. Used by pages/Dashboard.jsx.
 */
export default function MyAreaProblems({ userArea }) {
  const [page, setPage] = useState(1);
  const [attempt, setAttempt] = useState(0);
  const [area, setArea] = useState(null);
  const [data, setData] = useState({ reports: [], total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(false);
      try {
        const matched = matchArea(userArea, await getAreas());
        const result = matched
          ? await getReports({ area: matched.name, sort: "newest", page, limit: PAGE_SIZE })
          : { reports: [], total: 0, totalPages: 1 };
        if (cancelled) return;
        setArea(matched);
        setData(result);
      } catch (err) {
        if (!cancelled) setError(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [userArea, page, attempt]);

  let content;
  if (loading) {
    content = <Loader label="Loading problems in your area..." />;
  } else if (error) {
    content = (
      <div role="alert" className="text-sm text-slate-500">
        Couldn't load the problems in your area.{" "}
        <button
          type="button"
          onClick={() => setAttempt((n) => n + 1)}
          className="text-brand-700 font-medium"
        >
          Try again
        </button>
      </div>
    );
  } else if (!area) {
    content = (
      <p className="text-sm text-slate-500">
        We couldn't match your registered area to one on AreaFix BD.{" "}
        <Link to="/explore-areas" className="text-brand-700 font-medium">
          Explore all areas
        </Link>
      </p>
    );
  } else if (data.reports.length === 0) {
    content = <p className="text-sm text-slate-500">No problems reported in {area.name} yet.</p>;
  } else {
    content = (
      <>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {data.reports.map((r) => (
            <ProblemCard key={r._id} report={r} />
          ))}
        </div>
        {data.totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-5">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="px-3 py-1.5 text-sm rounded-lg border border-slate-300 bg-white disabled:opacity-40"
            >
              Previous
            </button>
            <span className="text-sm text-slate-500">
              Page {page} of {data.totalPages}
            </span>
            <button
              type="button"
              disabled={page >= data.totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="px-3 py-1.5 text-sm rounded-lg border border-slate-300 bg-white disabled:opacity-40"
            >
              Next
            </button>
          </div>
        )}
      </>
    );
  }

  return (
    <section className="mb-8">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div>
          <h2 className="font-semibold text-slate-800">
            Problems in My Area{!loading && !error && area ? ` (${data.total})` : ""}
          </h2>
          <p className="flex items-center gap-1 text-sm text-slate-500">
            <MapPin className="w-4 h-4" /> {userArea || "No area set"}
          </p>
        </div>
        {area && (
          <Link
            to={`/areas/${encodeURIComponent(area.name)}`}
            className="text-sm text-brand-700 font-medium"
          >
            View area details &rarr;
          </Link>
        )}
      </div>
      {content}
    </section>
  );
}
