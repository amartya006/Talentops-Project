import { useEffect, useState } from "react";
import { Link } from "react-router";

import api from "../api/axios";

const AdminUsers = () => {
  const [users, setUsers] = useState([]);

  const [filters, setFilters] = useState({
    search: "",
    role: "",
    status: "",
  });

  const [page, setPage] = useState(1);

  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
  });

  const [loading, setLoading] = useState(true);

  const [errorMessage, setErrorMessage] = useState("");

  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    const fetchUsers = async () => {
      setLoading(true);
      setErrorMessage("");

      try {
        const response = await api.get("/admin/users", {
          params: {
            search: filters.search || undefined,
            role: filters.role || undefined,
            status: filters.status || undefined,
            page,
            limit: 10,
          },
        });

        setUsers(response.data.users);

        setPagination(response.data.pagination);
      } catch (error) {
        setErrorMessage(
          error.response?.data?.message || "Unable to load users",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, [filters, page]);

  const updateFilter = (field, value) => {
    setFilters((currentFilters) => ({
      ...currentFilters,
      [field]: value,
    }));

    setPage(1);
  };

  const handleStatusChange = async (user) => {
    setErrorMessage("");
    setSuccessMessage("");

    const nextStatus = user.isActive === false;

    try {
      const response = await api.patch(`/admin/users/${user._id}/status`, {
        isActive: nextStatus,
      });

      setUsers((currentUsers) =>
        currentUsers.map((currentUser) =>
          currentUser._id === user._id ? response.data.user : currentUser,
        ),
      );

      setSuccessMessage(response.data.message);
    } catch (error) {
      setErrorMessage(error.response?.data?.message || "Unable to update user");
    }
  };

  const handleDelete = async (user) => {
    const confirmed = window.confirm(`Delete ${user.name}'s account?`);

    if (!confirmed) {
      return;
    }

    setErrorMessage("");
    setSuccessMessage("");

    try {
      const response = await api.delete(`/admin/users/${user._id}`);

      setUsers((currentUsers) =>
        currentUsers.filter((currentUser) => currentUser._id !== user._id),
      );

      setSuccessMessage(response.data.message);
    } catch (error) {
      setErrorMessage(error.response?.data?.message || "Unable to delete user");
    }
  };

  return (
    <main className="admin-page">
      <div className="page-heading">
        <div>
          <h1>User Management</h1>
          <p>Search, disable or remove platform accounts.</p>
        </div>
      </div>

      <section className="admin-filters">
        <input
          value={filters.search}
          onChange={(event) => updateFilter("search", event.target.value)}
          placeholder="Search name or email"
        />

        <select
          value={filters.role}
          onChange={(event) => updateFilter("role", event.target.value)}
        >
          <option value="">All roles</option>
          <option value="candidate">Candidates</option>
          <option value="recruiter">Recruiters</option>
          <option value="admin">Admins</option>
        </select>

        <select
          value={filters.status}
          onChange={(event) => updateFilter("status", event.target.value)}
        >
          <option value="">All account statuses</option>
          <option value="active">Active</option>
          <option value="disabled">Disabled</option>
        </select>
      </section>

      {errorMessage && <p className="error-message">{errorMessage}</p>}

      {successMessage && <p className="success-message">{successMessage}</p>}

      {loading ? (
        <p className="page-message">Loading users...</p>
      ) : users.length === 0 ? (
        <div className="empty-state">
          <h2>No users found</h2>
        </div>
      ) : (
        <>
          <section className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {users.map((user) => {
                  const isActive = user.isActive !== false;

                  return (
                    <tr key={user._id}>
                      <td>
                        <strong>{user.name}</strong>
                        <span>{user.email}</span>
                      </td>

                      <td>{user.role}</td>

                      <td>
                        <span
                          className={`account-status ${
                            isActive ? "active" : "disabled"
                          }`}
                        >
                          {isActive ? "Active" : "Disabled"}
                        </span>
                      </td>

                      <td>
                        <div className="admin-row-actions">
                          <Link to={`/admin/users/${user._id}`}>View</Link>

                          {user.role !== "admin" && (
                            <>
                              <button
                                type="button"
                                onClick={() => handleStatusChange(user)}
                              >
                                {isActive ? "Disable" : "Enable"}
                              </button>

                              <button
                                className="danger-button"
                                type="button"
                                onClick={() => handleDelete(user)}
                              >
                                Delete
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </section>

          <div className="pagination-controls">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((currentPage) => currentPage - 1)}
            >
              Previous
            </button>

            <span>
              Page {pagination.currentPage} of {pagination.totalPages}
            </span>

            <button
              type="button"
              disabled={page >= pagination.totalPages}
              onClick={() => setPage((currentPage) => currentPage + 1)}
            >
              Next
            </button>
          </div>
        </>
      )}
    </main>
  );
};

export default AdminUsers;
