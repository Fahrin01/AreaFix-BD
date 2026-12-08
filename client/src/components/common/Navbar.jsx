import { Link, useNavigate } from "react-router-dom";
import { MapPinned, Bell, User, Menu } from "lucide-react";
import { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext.jsx";
import { getNotifications } from "../../services/notificationService.js";

const POLL_INTERVAL_MS = 20000;

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  // Polling, not websockets, per the notification system's requirements.
  useEffect(() => {
    if (!user) {
      setUnreadCount(0);
      return undefined;
    }

    let cancelled = false;
    async function poll() {
      try {
        const data = await getNotifications();
        if (!cancelled) setUnreadCount(data.unreadCount);
      } catch (err) {
        // silent — a failed poll shouldn't disrupt the UI
      }
    }

    poll();
    const interval = setInterval(poll, POLL_INTERVAL_MS);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [user]);

  function handleLogout() {
    logout();
    navigate("/");
  }

  // Regular users get an extra "Report a Problem" button, so their full
  // menu needs a wider screen. Below that, the button sits by the menu icon.
  const isRegularUser = user?.role === "user";
  const desktopOnly = isRegularUser ? "hidden xl:flex" : "hidden md:flex";
  const mobileOnly = isRegularUser ? "xl:hidden" : "md:hidden";

  const navLinks = [
    { to: "/reports", label: "All Reports" },
    { to: "/map", label: "Map" },
    { to: "/explore-areas", label: "Explore Areas" },
    { to: "/analytics", label: "Analytics" },
    { to: "/compare-areas", label: "Compare" },
  ];

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 font-bold text-brand-700 text-lg">
          <MapPinned className="w-6 h-6" />
          AreaFix <span className="text-slate-800">BD</span>
        </Link>

        <nav className={`${desktopOnly} items-center gap-6 text-sm font-medium text-slate-600`}>
          {navLinks.map((link) => (
            <Link key={link.to} to={link.to} className="hover:text-brand-700">
              {link.label}
            </Link>
          ))}
        </nav>

        <div className={`${desktopOnly} items-center gap-3`}>
          {user ? (
            <>
              <Link to="/dashboard" className="text-sm font-medium text-slate-600 hover:text-brand-700">
                Dashboard
              </Link>
              {isRegularUser && (
                <Link
                  to="/report"
                  className="px-4 py-2 rounded-full bg-brand-600 text-white text-sm font-semibold whitespace-nowrap hover:bg-brand-700"
                >
                  Report a Problem
                </Link>
              )}
              {(user.role === "moderator" || user.role === "admin") && (
                <Link to="/moderator" className="text-sm font-medium text-slate-600 hover:text-brand-700">
                  Moderation
                </Link>
              )}
              {(user.role === "authority" || user.role === "admin") && (
                <Link to="/authority" className="text-sm font-medium text-slate-600 hover:text-brand-700">
                  Authority
                </Link>
              )}
              {user.role === "admin" && (
                <Link to="/admin" className="text-sm font-medium text-slate-600 hover:text-brand-700">
                  Admin
                </Link>
              )}
              <Link to="/my-reports" className="text-sm font-medium text-slate-600 hover:text-brand-700">
                My Reports
              </Link>
              <Link to="/notifications" className="relative p-2 rounded-full hover:bg-slate-100">
                <Bell className="w-5 h-5 text-slate-600" />
                {unreadCount > 0 && (
                  <span className="absolute top-0.5 right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </span>
                )}
              </Link>
              <Link
                to="/profile"
                className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-sm font-medium"
              >
                <User className="w-4 h-4" /> {user.name?.split(" ")[0] || "Profile"}
              </Link>
              <button
                onClick={handleLogout}
                className="text-sm font-medium text-slate-500 hover:text-red-600"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-sm font-medium text-slate-600 hover:text-brand-700">
                Login
              </Link>
              <Link
                to="/register"
                className="px-4 py-2 rounded-full bg-brand-600 text-white text-sm font-semibold hover:bg-brand-700"
              >
                Report a Problem
              </Link>
            </>
          )}
        </div>

        <div className={`${mobileOnly} flex items-center gap-2`}>
          {isRegularUser && (
            <Link
              to="/report"
              onClick={() => setOpen(false)}
              className="px-3 py-1.5 rounded-full bg-brand-600 text-white text-xs sm:text-sm font-semibold whitespace-nowrap hover:bg-brand-700"
            >
              Report a Problem
            </Link>
          )}
          <button className="p-2" onClick={() => setOpen((o) => !o)}>
            <Menu className="w-6 h-6" />
          </button>
        </div>
      </div>

      {open && (
        <div className={`${mobileOnly} border-t border-slate-200 px-4 py-3 space-y-2`}>
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className="block py-1 text-slate-700"
              onClick={() => setOpen(false)}
            >
              {link.label}
            </Link>
          ))}
          {user ? (
            <>
              <Link to="/dashboard" className="block py-1 text-slate-700" onClick={() => setOpen(false)}>
                Dashboard
              </Link>
              {(user.role === "moderator" || user.role === "admin") && (
                <Link to="/moderator" className="block py-1 text-slate-700" onClick={() => setOpen(false)}>
                  Moderation
                </Link>
              )}
              {(user.role === "authority" || user.role === "admin") && (
                <Link to="/authority" className="block py-1 text-slate-700" onClick={() => setOpen(false)}>
                  Authority
                </Link>
              )}
              {user.role === "admin" && (
                <Link to="/admin" className="block py-1 text-slate-700" onClick={() => setOpen(false)}>
                  Admin
                </Link>
              )}
              <Link to="/my-reports" className="block py-1 text-slate-700" onClick={() => setOpen(false)}>
                My Reports
              </Link>
              <Link to="/profile" className="block py-1 text-slate-700" onClick={() => setOpen(false)}>
                Profile
              </Link>
              <button onClick={handleLogout} className="block py-1 text-red-600">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="block py-1 text-slate-700" onClick={() => setOpen(false)}>
                Login
              </Link>
              <Link to="/register" className="block py-1 text-brand-700 font-semibold" onClick={() => setOpen(false)}>
                Register
              </Link>
            </>
          )}
        </div>
      )}
    </header>
  );
}
