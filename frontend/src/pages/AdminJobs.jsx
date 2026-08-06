import { useEffect, useState } from "react";

import api from "../api/axios";

const AdminJobs = () => {
  const [jobs, setJobs] = useState([]);

  const [filters, setFilters] = useState({
    search: "",
    status: "",
    effectiveStatus: "",
  });

  const [page, setPage] = useState(1);

  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
  });

  const [loading, setLoading] = useState(true);

  const [errorMessage, setErrorMessage] = useState("");

  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    const fetchJobs = async () => {
      setLoading(true);
      setErrorMessage("");

      try {
        const response = await api.get("/admin/jobs", {
          params: {
            search: filters.search || undefined,
            status: filters.status || undefined,
            effectiveStatus: filters.effectiveStatus || undefined,
            page,
            limit: 10,
          },
        });

        setJobs(response.data.jobs);

        setPagination(response.data.pagination);
      } catch (error) {
        setErrorMessage(error.response?.data?.message || "Unable to load jobs");
      } finally {
        setLoading(false);
      }
    };

    fetchJobs();
  }, [filters, page]);

  const updateFilter = (field, value) => {
    setFilters((currentFilters) => ({
      ...currentFilters,
      [field]: value,
    }));

    setPage(1);
  };

  const handleStatusChange = async (jobId, status) => {
    setErrorMessage("");
    setSuccessMessage("");

    try {
      const response = await api.patch(`/admin/jobs/${jobId}/status`, {
        status,
      });

      setJobs((currentJobs) =>
        currentJobs.map((job) => (job._id === jobId ? response.data.job : job)),
      );

      setSuccessMessage(response.data.message);
    } catch (error) {
      setErrorMessage(error.response?.data?.message || "Unable to update job");
    }
  };

  const handleDelete = async (job) => {
    const confirmed = window.confirm(`Remove "${job.title}"?`);

    if (!confirmed) {
      return;
    }

    try {
      const response = await api.delete(`/admin/jobs/${job._id}`);

      setJobs((currentJobs) =>
        currentJobs.filter((currentJob) => currentJob._id !== job._id),
      );

      setSuccessMessage(response.data.message);
    } catch (error) {
      setErrorMessage(error.response?.data?.message || "Unable to remove job");
    }
  };

  return (
    <main className="admin-page">
      <div className="page-heading">
        <div>
          <h1>Job Moderation</h1>
          <p>Review and manage Jobs across the platform.</p>
        </div>
      </div>

      <section className="admin-filters">
        <input
          value={filters.search}
          onChange={(event) => updateFilter("search", event.target.value)}
          placeholder="Search Jobs"
        />

        <select
          value={filters.status}
          onChange={(event) => updateFilter("status", event.target.value)}
        >
          <option value="">All stored statuses</option>
          <option value="Draft">Draft</option>
          <option value="Open">Open</option>
          <option value="Closed">Closed</option>
        </select>

        <select
          value={filters.effectiveStatus}
          onChange={(event) =>
            updateFilter("effectiveStatus", event.target.value)
          }
        >
          <option value="">All effective statuses</option>
          <option value="active">Active Open</option>
          <option value="expired">Expired</option>
        </select>
      </section>

      {errorMessage && <p className="error-message">{errorMessage}</p>}

      {successMessage && <p className="success-message">{successMessage}</p>}

      {loading ? (
        <p className="page-message">Loading jobs...</p>
      ) : jobs.length === 0 ? (
        <div className="empty-state">
          <h2>No Jobs found</h2>
        </div>
      ) : (
        <>
          <section className="admin-job-list">
            {jobs.map((job) => {
              const isExpired =
                job.status === "Open" &&
                new Date(job.applicationDeadline).getTime() < Date.now();

              return (
                <article className="admin-job-card" key={job._id}>
                  <div>
                    <h2>{job.title}</h2>

                    <p>{job.company?.companyName || "Company unavailable"}</p>

                    <p>
                      Posted by {job.recruiter?.name || "Unknown recruiter"}
                    </p>

                    <p>
                      {job.location} · {job.jobType} · {job.workplaceType}
                    </p>

                    <span
                      className={`job-effective-status ${
                        isExpired ? "expired" : job.status.toLowerCase()
                      }`}
                    >
                      {isExpired ? "Expired" : job.status}
                    </span>
                  </div>

                  <div className="admin-row-actions">
                    <select
                      value={job.status}
                      onChange={(event) =>
                        handleStatusChange(job._id, event.target.value)
                      }
                    >
                      <option value="Draft">Draft</option>
                      <option value="Open">Open</option>
                      <option value="Closed">Closed</option>
                    </select>

                    <button
                      className="danger-button"
                      type="button"
                      onClick={() => handleDelete(job)}
                    >
                      Remove
                    </button>
                  </div>
                </article>
              );
            })}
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

export default AdminJobs;
