import { useEffect, useState } from "react";

import api from "../api/axios";
import JobCard from "../components/JobCard";
import JobFilters from "../components/JobFilters";

const initialFilters = {
  search: "",
  location: "",
  jobType: "",
  workplaceType: "",
  experienceLevel: "",
  sort: "newest",
};

const Jobs = () => {
  const [jobs, setJobs] = useState([]);
  const [filters, setFilters] = useState(initialFilters);

  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalJobs: 0,
  });

  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const fetchJobs = async () => {
    setLoading(true);
    setErrorMessage("");

    try {
      const params = {
        ...filters,
        page,
        limit: 6,
      };

      Object.keys(params).forEach((key) => {
        if (
          params[key] === "" ||
          params[key] === null ||
          params[key] === undefined
        ) {
          delete params[key];
        }
      });

      const response = await api.get("/jobs", {
        params,
      });

      setJobs(response.data.jobs);
      setPagination(response.data.pagination);
    } catch (error) {
      setErrorMessage(error.response?.data?.message || "Unable to load jobs");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, [filters, page]);

  const handleFilterChange = (updatedFilters) => {
    setFilters(updatedFilters);
    setPage(1);
  };

  const handleReset = () => {
    setFilters(initialFilters);
    setPage(1);
  };

  return (
    <main className="jobs-page">
      <div className="page-heading">
        <div>
          <h1>Explore Jobs</h1>
          <p>Browse currently open opportunities.</p>
        </div>
      </div>

      <JobFilters
        filters={filters}
        onChange={handleFilterChange}
        onReset={handleReset}
      />

      {errorMessage && <p className="error-message">{errorMessage}</p>}

      {loading ? (
        <p className="page-message">Loading jobs...</p>
      ) : jobs.length === 0 ? (
        <div className="empty-state">
          <h2>No jobs found</h2>
          <p>Try changing your search or filters.</p>
        </div>
      ) : (
        <>
          <p>Found {pagination.totalJobs} open jobs.</p>

          <section className="job-grid">
            {jobs.map((job) => (
              <JobCard key={job._id} job={job} />
            ))}
          </section>

          <div className="pagination-controls">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() =>
                setPage((currentPage) => Math.max(currentPage - 1, 1))
              }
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

export default Jobs;
