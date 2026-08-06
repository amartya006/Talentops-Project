import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";

import api from "../api/axios";
import StatCard from "../components/StatCard";

const AdminUserDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [user, setUser] = useState(null);

  const [activity, setActivity] = useState(null);

  const [loading, setLoading] = useState(true);

  const [errorMessage, setErrorMessage] = useState("");

  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await api.get(`/admin/users/${id}`);

        setUser(response.data.user);
        setActivity(response.data.activity);
      } catch (error) {
        setErrorMessage(error.response?.data?.message || "Unable to load user");
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [id]);

  const handleStatusChange = async () => {
    try {
      const response = await api.patch(`/admin/users/${id}/status`, {
        isActive: user.isActive === false,
      });

      setUser(response.data.user);
      setSuccessMessage(response.data.message);
    } catch (error) {
      setErrorMessage(error.response?.data?.message || "Unable to update user");
    }
  };

  const handleDelete = async () => {
    const confirmed = window.confirm(`Delete ${user.name}'s account?`);

    if (!confirmed) {
      return;
    }

    try {
      await api.delete(`/admin/users/${id}`);

      navigate("/admin/users");
    } catch (error) {
      setErrorMessage(error.response?.data?.message || "Unable to delete user");
    }
  };

  if (loading) {
    return <p className="page-message">Loading user...</p>;
  }

  if (!user) {
    return (
      <main className="page-message">
        <h1>User unavailable</h1>
        <p>{errorMessage}</p>
      </main>
    );
  }

  const isActive = user.isActive !== false;

  return (
    <main className="admin-page">
      <Link to="/admin/users">← Back to Users</Link>

      <section className="admin-details-card">
        <div className="page-heading">
          <div>
            <h1>{user.name}</h1>
            <p>{user.email}</p>
          </div>

          <span
            className={`account-status ${isActive ? "active" : "disabled"}`}
          >
            {isActive ? "Active" : "Disabled"}
          </span>
        </div>

        <p>
          <strong>Role:</strong> {user.role}
        </p>

        <p>
          <strong>Joined:</strong>{" "}
          {new Date(user.createdAt).toLocaleString("en-IN")}
        </p>

        {activity && (
          <section className="stats-grid">
            <StatCard title="Jobs" value={activity.jobs} />

            <StatCard title="Applications" value={activity.applications} />

            <StatCard title="Interviews" value={activity.interviews} />
          </section>
        )}

        {errorMessage && <p className="error-message">{errorMessage}</p>}

        {successMessage && <p className="success-message">{successMessage}</p>}

        {user.role !== "admin" && (
          <div className="admin-heading-actions">
            <button
              className="secondary-button"
              type="button"
              onClick={handleStatusChange}
            >
              {isActive ? "Disable Account" : "Enable Account"}
            </button>

            <button
              className="danger-button"
              type="button"
              onClick={handleDelete}
            >
              Delete Account
            </button>
          </div>
        )}
      </section>
    </main>
  );
};

export default AdminUserDetails;
