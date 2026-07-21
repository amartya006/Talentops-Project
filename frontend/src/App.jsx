import { Navigate, Route, Routes } from "react-router";

import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import RoleRoute from "./components/RoleRoute";

import AdminDashboard from "./pages/AdminDashboard";
import CandidateDashboard from "./pages/CandidateDashboard";
import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import RecruiterDashboard from "./pages/RecruiterDashboard";
import Register from "./pages/Register";
import Unauthorized from "./pages/Unauthorized";

import CandidateProfile from "./pages/CandidateProfile";
import RecruiterProfile from "./pages/RecruiterProfile";

import CreateJob from "./pages/CreateJob";
import EditJob from "./pages/EditJob";
import JobDetails from "./pages/JobDetails";
import Jobs from "./pages/Jobs";
import RecruiterJobs from "./pages/RecruiterJobs";

const App = () => {
  return (
    <>
      <Navbar />

      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />

        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/unauthorized" element={<Unauthorized />} />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/candidate"
          element={
            <RoleRoute allowedRoles={["candidate"]}>
              <CandidateDashboard />
            </RoleRoute>
          }
        />

        <Route
          path="/recruiter"
          element={
            <RoleRoute allowedRoles={["recruiter"]}>
              <RecruiterDashboard />
            </RoleRoute>
          }
        />

        <Route
          path="/admin"
          element={
            <RoleRoute allowedRoles={["admin"]}>
              <AdminDashboard />
            </RoleRoute>
          }
        />

        <Route
          path="*"
          element={
            <main className="page-message">
              <h1>404 — Page not found</h1>
            </main>
          }
        />

        <Route
          path="/candidate/profile"
          element={
            <RoleRoute allowedRoles={["candidate"]}>
              <CandidateProfile />
            </RoleRoute>
          }
        />

        <Route
          path="/recruiter/profile"
          element={
            <RoleRoute allowedRoles={["recruiter"]}>
              <RecruiterProfile />
            </RoleRoute>
          }
        />

        <Route path="/jobs" element={<Jobs />} />

        <Route path="/jobs/:id" element={<JobDetails />} />

        <Route
          path="/recruiter/jobs"
          element={
            <RoleRoute allowedRoles={["recruiter"]}>
              <RecruiterJobs />
            </RoleRoute>
          }
        />

        <Route
          path="/recruiter/jobs/create"
          element={
            <RoleRoute allowedRoles={["recruiter"]}>
              <CreateJob />
            </RoleRoute>
          }
        />

        <Route
          path="/recruiter/jobs/:id/edit"
          element={
            <RoleRoute allowedRoles={["recruiter"]}>
              <EditJob />
            </RoleRoute>
          }
        />
      </Routes>
    </>
  );
};

export default App;
