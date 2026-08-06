import { Navigate, Route, Routes } from "react-router";

import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import RoleRoute from "./components/RoleRoute";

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

import ApplicationDetails from "./pages/ApplicationDetails";
import JobApplicants from "./pages/JobApplicants";
import MyApplications from "./pages/MyApplications";
import RecruiterApplications from "./pages/RecruiterApplications";

import CandidateInterviews from "./pages/CandidateInterviews";
import InterviewDetails from "./pages/InterviewDetails";
import InterviewFeedback from "./pages/InterviewFeedback";
import RecruiterInterviews from "./pages/RecruiterInterviews";
import ScheduleInterview from "./pages/ScheduleInterview";

import Notifications from "./pages/Notifications";

import AdminDashboard from "./pages/AdminDashboard";
import AdminJobs from "./pages/AdminJobs";
import AdminUserDetails from "./pages/AdminUserDetails";
import AdminUsers from "./pages/AdminUsers";
import NotFound from "./pages/NotFound";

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

        <Route
          path="/candidate/applications"
          element={
            <RoleRoute allowedRoles={["candidate"]}>
              <MyApplications />
            </RoleRoute>
          }
        />

        <Route
          path="/recruiter/applications"
          element={
            <RoleRoute allowedRoles={["recruiter"]}>
              <RecruiterApplications />
            </RoleRoute>
          }
        />

        <Route
          path="/recruiter/jobs/:jobId/applicants"
          element={
            <RoleRoute allowedRoles={["recruiter"]}>
              <JobApplicants />
            </RoleRoute>
          }
        />

        <Route
          path="/applications/:id"
          element={
            <RoleRoute allowedRoles={["candidate", "recruiter", "admin"]}>
              <ApplicationDetails />
            </RoleRoute>
          }
        />

        <Route
          path="/candidate/interviews"
          element={
            <RoleRoute allowedRoles={["candidate"]}>
              <CandidateInterviews />
            </RoleRoute>
          }
        />

        <Route
          path="/recruiter/interviews"
          element={
            <RoleRoute allowedRoles={["recruiter"]}>
              <RecruiterInterviews />
            </RoleRoute>
          }
        />

        <Route
          path="/recruiter/applications/:applicationId/schedule-interview"
          element={
            <RoleRoute allowedRoles={["recruiter"]}>
              <ScheduleInterview />
            </RoleRoute>
          }
        />

        <Route
          path="/recruiter/interviews/:id/edit"
          element={
            <RoleRoute allowedRoles={["recruiter"]}>
              <ScheduleInterview />
            </RoleRoute>
          }
        />

        <Route
          path="/recruiter/interviews/:id/feedback"
          element={
            <RoleRoute allowedRoles={["recruiter"]}>
              <InterviewFeedback />
            </RoleRoute>
          }
        />

        <Route
          path="/interviews/:id"
          element={
            <RoleRoute allowedRoles={["candidate", "recruiter", "admin"]}>
              <InterviewDetails />
            </RoleRoute>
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
          path="/notifications"
          element={
            <ProtectedRoute>
              <Notifications />
            </ProtectedRoute>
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
          path="/admin/users"
          element={
            <RoleRoute allowedRoles={["admin"]}>
              <AdminUsers />
            </RoleRoute>
          }
        />

        <Route
          path="/admin/users/:id"
          element={
            <RoleRoute allowedRoles={["admin"]}>
              <AdminUserDetails />
            </RoleRoute>
          }
        />

        <Route
          path="/admin/jobs"
          element={
            <RoleRoute allowedRoles={["admin"]}>
              <AdminJobs />
            </RoleRoute>
          }
        />

        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
};

export default App;
