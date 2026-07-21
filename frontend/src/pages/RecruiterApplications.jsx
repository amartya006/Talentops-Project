import { useEffect, useState } from "react";

import api from "../api/axios";
import ApplicationCard from "../components/ApplicationCard";

const RecruiterApplications = () => {
  const [applications, setApplications] = useState([]);

  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);

  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
  });

  const [loading, setLoading] = useState(true);

  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const fetchApplications = async () => {
      setLoading(true);

      try {
        const response = await api.get("/applications/recruiter/all", {
          params: {
            status: status || undefined,
            page,
            limit: 10,
          },
        });

        setApplications(response.data.applications);

        setPagination(response.data.pagination);
      } catch (error) {
        setErrorMessage(
          error.response?.data?.message || "Unable to load applications",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchApplications();
  }, [status, page]);

  return (
    <main className="applications-page">
      <div className="page-heading">
        <div>
          <h1>Candidate Applications</h1>
          <p>Review applications across all your jobs.</p>
        </div>

        <select
          value={status}
          onChange={(event) => {
            setStatus(event.target.value);
            setPage(1);
          }}
        >
          <option value="">All statuses</option>
          <option value="Applied">Applied</option>
          <option value="Under Review">Under Review</option>
          <option value="Shortlisted">Shortlisted</option>
          <option value="Selected">Selected</option>
          <option value="Rejected">Rejected</option>
          <option value="Withdrawn">Withdrawn</option>
        </select>
      </div>

      {errorMessage && <p className="error-message">{errorMessage}</p>}

      {loading ? (
        <p className="page-message">Loading applications...</p>
      ) : applications.length === 0 ? (
        <div className="empty-state">
          <h2>No applications found</h2>
        </div>
      ) : (
        <>
          <section className="application-list">
            {applications.map((application) => (
              <ApplicationCard
                key={application._id}
                application={application}
                showCandidate
              />
            ))}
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

export default RecruiterApplications;
