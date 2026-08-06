import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";

import api from "../api/axios";
import AnalyticsBarList from "../components/AnalyticsBarList";
import ApplicationStatusBadge from "../components/ApplicationStatusBadge";
import NotificationItem from "../components/NotificationItem";
import StatCard from "../components/StatCard";

const formatDateTime = (value) => {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
};

const RecruiterDashboard = () => {
  const navigate = useNavigate();

  const [dashboard, setDashboard] = useState(null);

  const [loading, setLoading] = useState(true);

  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const response = await api.get("/dashboard/recruiter");

        setDashboard(response.data);
      } catch (error) {
        setErrorMessage(
          error.response?.data?.message || "Unable to load dashboard",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  const handleNotificationOpen = async (notification) => {
    if (!notification.isRead) {
      try {
        await api.patch(`/notifications/${notification._id}/read`);
      } catch (error) {
        console.error("Unable to mark notification as read:", error);
      }
    }

    navigate(notification.actionUrl || "/notifications");
  };

  if (loading) {
    return <p className="page-message">Loading dashboard...</p>;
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
          <h1>Recruiter Dashboard</h1>

          <p>Monitor jobs, applicants and interviews.</p>
        </div>

        <Link className="primary-link" to="/recruiter/jobs/create">
          Create Job
        </Link>
      </div>

      <section className="stats-grid">
        <StatCard title="Total Jobs" value={stats.totalJobs} />

        <StatCard title="Open Jobs" value={stats.openJobs} />

        <StatCard title="Expired Jobs" value={stats.expiredJobs} />

        <StatCard title="Applications" value={stats.totalApplications} />

        <StatCard title="Under Review" value={stats.underReview} />

        <StatCard title="Shortlisted" value={stats.shortlisted} />

        <StatCard
          title="Upcoming Interviews"
          value={stats.upcomingInterviews}
        />

        <StatCard title="Selected" value={stats.selected} />

        <StatCard title="Rejected" value={stats.rejected} />
      </section>

      <section className="dashboard-grid">
        <AnalyticsBarList
          title="Applications by Status"
          items={dashboard.applicationsByStatus}
        />

        <AnalyticsBarList
          title="Applications by Job"
          items={dashboard.applicationsByJob}
        />
      </section>

      <section className="dashboard-grid">
        <AnalyticsBarList
          title="Interviews by Status"
          items={dashboard.interviewsByStatus}
        />

        <section className="dashboard-panel">
          <div className="dashboard-panel-heading">
            <h2>Upcoming Interviews</h2>

            <Link to="/recruiter/interviews">View all</Link>
          </div>

          {dashboard.upcomingInterviews.length === 0 ? (
            <p>No upcoming interviews.</p>
          ) : (
            <div className="dashboard-list">
              {dashboard.upcomingInterviews.map((interview) => (
                <Link
                  className="dashboard-list-item"
                  key={interview._id}
                  to={`/interviews/${interview._id}`}
                >
                  <strong>{interview.candidate?.name}</strong>

                  <span>{interview.job?.title}</span>

                  <span>{formatDateTime(interview.scheduledAt)}</span>
                </Link>
              ))}
            </div>
          )}
        </section>
      </section>

      <section className="dashboard-grid">
        <section className="dashboard-panel">
          <div className="dashboard-panel-heading">
            <h2>Recent Applicants</h2>

            <Link to="/recruiter/applications">View all</Link>
          </div>

          {dashboard.recentApplications.length === 0 ? (
            <p>No applications yet.</p>
          ) : (
            <div className="dashboard-list">
              {dashboard.recentApplications.map((application) => (
                <Link
                  className="dashboard-list-item"
                  key={application._id}
                  to={`/applications/${application._id}`}
                >
                  <strong>{application.candidate?.name}</strong>

                  <span>{application.job?.title}</span>

                  <ApplicationStatusBadge status={application.status} />
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className="dashboard-panel">
          <div className="dashboard-panel-heading">
            <h2>Recent Notifications</h2>

            <Link to="/notifications">View all</Link>
          </div>

          {dashboard.recentNotifications.length === 0 ? (
            <p>No notifications yet.</p>
          ) : (
            <div className="notification-menu-list">
              {dashboard.recentNotifications.map((notification) => (
                <NotificationItem
                  key={notification._id}
                  notification={notification}
                  onOpen={handleNotificationOpen}
                />
              ))}
            </div>
          )}
        </section>
      </section>
    </main>
  );
};

export default RecruiterDashboard;
