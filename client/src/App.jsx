import { Routes, Route } from "react-router-dom";
import Navbar from "./components/common/Navbar.jsx";
import Footer from "./components/common/Footer.jsx";
import ProtectedRoute from "./components/common/ProtectedRoute.jsx";

import Home from "./pages/Home.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import NotFound from "./pages/NotFound.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import ReportProblem from "./pages/ReportProblem.jsx";
import AllReports from "./pages/AllReports.jsx";
import ProblemDetails from "./pages/ProblemDetails.jsx";
import MyReports from "./pages/MyReports.jsx";
import ModeratorDashboard from "./pages/moderator/ModeratorDashboard.jsx";
import AuthorityDashboard from "./pages/authority/AuthorityDashboard.jsx";
import Analytics from "./pages/Analytics.jsx";
import ExploreAreas from "./pages/ExploreAreas.jsx";
import AreaDetails from "./pages/AreaDetails.jsx";
import CompareAreas from "./pages/CompareAreas.jsx";
import MapView from "./pages/MapView.jsx";
import Profile from "./pages/Profile.jsx";
import Notifications from "./pages/Notifications.jsx";
import AdminDashboard from "./pages/admin/AdminDashboard.jsx";
import ManageUsers from "./pages/admin/ManageUsers.jsx";
import ManageAuthorities from "./pages/admin/ManageAuthorities.jsx";
import ManageAreas from "./pages/admin/ManageAreas.jsx";
import ManageCategories from "./pages/admin/ManageCategories.jsx";
import ManageReports from "./pages/admin/ManageReports.jsx";

export default function App() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route path="/reports" element={<AllReports />} />
          <Route path="/reports/:id" element={<ProblemDetails />} />
          <Route
            path="/my-reports"
            element={
              <ProtectedRoute>
                <MyReports />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />
          <Route
            path="/moderator"
            element={
              <ProtectedRoute roles={["moderator", "admin"]}>
                <ModeratorDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/authority"
            element={
              <ProtectedRoute roles={["authority", "admin"]}>
                <AuthorityDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin"
            element={
              <ProtectedRoute roles={["admin"]}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <ProtectedRoute roles={["admin"]}>
                <ManageUsers />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/authorities"
            element={
              <ProtectedRoute roles={["admin"]}>
                <ManageAuthorities />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/areas"
            element={
              <ProtectedRoute roles={["admin"]}>
                <ManageAreas />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/categories"
            element={
              <ProtectedRoute roles={["admin"]}>
                <ManageCategories />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/reports"
            element={
              <ProtectedRoute roles={["admin"]}>
                <ManageReports />
              </ProtectedRoute>
            }
          />

          <Route path="/analytics" element={<Analytics />} />
          <Route path="/explore-areas" element={<ExploreAreas />} />
          <Route path="/areas/:name" element={<AreaDetails />} />
          <Route path="/compare-areas" element={<CompareAreas />} />

          <Route path="/map" element={<MapView />} />
          <Route
            path="/report"
            element={
              <ProtectedRoute>
                <ReportProblem />
              </ProtectedRoute>
            }
          />
          <Route
            path="/notifications"
            element={
              <ProtectedRoute>
                <Notifications />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}
