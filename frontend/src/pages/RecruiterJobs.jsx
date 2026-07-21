import { useEffect, useState } from "react";
import { Link } from "react-router";

import api from "../api/axios";

const RecruiterJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  const [errorMessage, setErrorMessage] = useState("");

  const [successMessage, setSuccessMessage] = useState("");

  const fetchJobs = async () => {
    try {
      const response = await api.get("/jobs/recruiter/my-jobs");

      setJobs(response.data.jobs);
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message || "Unable to retrieve your jobs",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const handleStatusChange = async (jobId, status) => {
    setErrorMessage("");
    setSuccessMessage("");

    try {
      const response = await api.patch(`/jobs/${jobId}/status`, {
        status,
      });

      setJobs((currentJobs) =>
        currentJobs.map((job) =>
          job._id === jobId
            ? {
                ...job,
                status: response.data.job.status,
              }
            : job,
        ),
      );

      setSuccessMessage(response.data.message);
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message || "Unable to change job status",
      );
    }
  };

  const handleDelete = async (jobId) => {
    const confirmed = window.confirm(
      "Delete this job? This action will hide it from your dashboard.",
    );

    if (!confirmed) {
      return;
    }

    setErrorMessage("");
    setSuccessMessage("");

    try {
      const response = await api.delete(`/jobs/${jobId}`);

      setJobs((currentJobs) => currentJobs.filter((job) => job._id !== jobId));

      setSuccessMessage(response.data.message);
    } catch (error) {
      setErrorMessage(error.response?.data?.message || "Unable to delete job");
    }
  };

  if (loading) {
    return <p className="page-message">Loading your jobs...</p>;
  }

  return (
    <main className="jobs-page">
      <div className="page-heading">
        <div>
          <h1>Manage Jobs</h1>
          <p>Create and manage your job postings.</p>
        </div>

        <Link className="primary-link" to="/recruiter/jobs/create">
          Create job
        </Link>
      </div>

      {errorMessage && <p className="error-message">{errorMessage}</p>}

      {successMessage && <p className="success-message">{successMessage}</p>}

      {jobs.length === 0 ? (
        <div className="empty-state">
          <h2>No jobs created</h2>
          <p>Create your first job posting.</p>
        </div>
      ) : (
        <section className="recruiter-job-list">
          {jobs.map((job) => (
            <article className="recruiter-job-card" key={job._id}>
              <div>
                <h2>{job.title}</h2>

                <p>
                  {job.location} · {job.workplaceType} · {job.jobType}
                </p>

                <p>Applications: {job.totalApplications}</p>
              </div>

              <div className="job-management-actions">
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

                <Link
                  className="secondary-link"
                  to={`/recruiter/jobs/${job._id}/applicants`}
                >
                  Applicants ({job.totalApplications})
                </Link>

                <Link
                  className="secondary-link"
                  to={`/recruiter/jobs/${job._id}/edit`}
                >
                  Edit
                </Link>

                {job.status === "Open" && (
                  <Link className="secondary-link" to={`/jobs/${job._id}`}>
                    View
                  </Link>
                )}

                <button
                  className="danger-button"
                  type="button"
                  onClick={() => handleDelete(job._id)}
                >
                  Delete
                </button>
              </div>
            </article>
          ))}
        </section>
      )}
    </main>
  );
};

export default RecruiterJobs;
