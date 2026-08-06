import { useEffect, useState } from "react";
import { Link } from "react-router";

import api from "../api/axios";
import AnalyticsBarList from "../components/AnalyticsBarList";
import StatCard from "../components/StatCard";

const formatDate = (value) => {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
  }).format(new Date(value));
};

const AdminDashboard = () => {
  const [dashboard, setDashboard] = useState(null);

  const [loading, setLoading] = useState(true);

  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const response = await api.get("/admin/dashboard");

        setDashboard(response.data);
      } catch (error) {
        setErrorMessage(
          error.response?.data?.message || "Unable to load Admin dashboard",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  if (loading) {
    return <p className="page-message">Loading Admin dashboard...</p>;
  }

  if (!dashboard) {
    return (
      <main className="page-message">
        <h1>Dashboard unavailable</h1>
        <p>{errorMessage}</p>
      </main>
    );
  }

  const { stats } = dashboard;

  return (
    <main className="dashboard-page">
      <div className="page-heading">
        <div>
          <h1>Admin Dashboard</h1>

          <p>
            Monitor users, jobs, applications and interviews across TalentOps.
          </p>
        </div>

        <div className="admin-heading-actions">
          <Link className="secondary-link" to="/admin/users">
            Manage Users
          </Link>

          <Link className="primary-link" to="/admin/jobs">
            Moderate Jobs
          </Link>
        </div>
      </div>

      <section className="stats-grid">
        <StatCard title="Total Users" value={stats.totalUsers} />

        <StatCard title="Candidates" value={stats.candidates} />

        <StatCard title="Recruiters" value={stats.recruiters} />

        <StatCard title="Disabled Users" value={stats.disabledUsers} />

        <StatCard title="Total Jobs" value={stats.totalJobs} />

        <StatCard title="Active Jobs" value={stats.activeOpenJobs} />

        <StatCard title="Expired Jobs" value={stats.expiredJobs} />

        <StatCard title="Applications" value={stats.totalApplications} />

        <StatCard title="Interviews" value={stats.totalInterviews} />
      </section>

      <section className="dashboard-grid">
        <AnalyticsBarList title="Users by Role" items={dashboard.usersByRole} />

        <AnalyticsBarList
          title="Jobs by Stored Status"
          items={dashboard.jobsByStatus}
        />
      </section>

      <section className="dashboard-grid">
        <AnalyticsBarList
          title="Applications by Status"
          items={dashboard.applicationsByStatus}
        />

        <AnalyticsBarList
          title="Interviews by Status"
          items={dashboard.interviewsByStatus}
        />
      </section>

      <section className="dashboard-grid">
        <section className="dashboard-panel">
          <div className="dashboard-panel-heading">
            <h2>Recent Users</h2>

            <Link to="/admin/users">View all</Link>
          </div>

          <div className="dashboard-list">
            {dashboard.recentUsers.map((user) => (
              <Link
                className="dashboard-list-item"
                key={user._id}
                to={`/admin/users/${user._id}`}
              >
                <strong>{user.name}</strong>
                <span>{user.email}</span>
                <span>
                  {user.role} ·{" "}
                  {user.isActive === false ? "Disabled" : "Active"}
                </span>
                <span>Joined {formatDate(user.createdAt)}</span>
              </Link>
            ))}
          </div>
        </section>

        <section className="dashboard-panel">
          <div className="dashboard-panel-heading">
            <h2>Recent Jobs</h2>

            <Link to="/admin/jobs">View all</Link>
          </div>

          <div className="dashboard-list">
            {dashboard.recentJobs.map((job) => (
              <div className="dashboard-list-item" key={job._id}>
                <strong>{job.title}</strong>

                <span>{job.company?.companyName || "Company unavailable"}</span>

                <span>
                  Posted by {job.recruiter?.name || "Unknown recruiter"}
                </span>

                <span>{job.status}</span>
              </div>
            ))}
          </div>
        </section>
      </section>
    </main>
  );
};

export default AdminDashboard;
