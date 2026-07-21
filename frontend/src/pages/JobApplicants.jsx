import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";

import api from "../api/axios";
import ApplicationStatusBadge from "../components/ApplicationStatusBadge";

const JobApplicants = () => {
  const { jobId } = useParams();

  const [job, setJob] = useState(null);

  const [applications, setApplications] = useState([]);

  const [statusFilter, setStatusFilter] = useState("");

  const [loading, setLoading] = useState(true);

  const [errorMessage, setErrorMessage] = useState("");

  const [successMessage, setSuccessMessage] = useState("");

  const fetchApplications = async () => {
    setLoading(true);

    try {
      const response = await api.get(`/applications/jobs/${jobId}`, {
        params: {
          status: statusFilter || undefined,
          limit: 50,
        },
      });

      setJob(response.data.job);

      setApplications(response.data.applications);
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message || "Unable to load job applicants",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, [jobId, statusFilter]);

  const handleStatusUpdate = async (applicationId, status) => {
    setErrorMessage("");
    setSuccessMessage("");

    try {
      const response = await api.patch(
        `/applications/${applicationId}/status`,
        {
          status,
          note: `Application moved to ${status}`,
        },
      );

      setApplications((currentApplications) =>
        currentApplications.map((application) =>
          application._id === applicationId
            ? response.data.application
            : application,
        ),
      );

      setSuccessMessage(response.data.message);
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message || "Unable to update application status",
      );
    }
  };

  return (
    <main className="applications-page">
      <Link to="/recruiter/jobs">← Back to jobs</Link>

      <div className="page-heading">
        <div>
          <h1>{job?.title || "Job Applicants"}</h1>
          <p>Review and manage candidates for this job.</p>
        </div>

        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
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

      {successMessage && <p className="success-message">{successMessage}</p>}

      {loading ? (
        <p className="page-message">Loading applicants...</p>
      ) : applications.length === 0 ? (
        <div className="empty-state">
          <h2>No applicants found</h2>
        </div>
      ) : (
        <section className="applicant-list">
          {applications.map((application) => (
            <article className="applicant-card" key={application._id}>
              <div>
                <h2>{application.candidate?.name}</h2>

                <p>{application.candidate?.email}</p>

                <p>
                  {application.candidateProfile?.headline ||
                    "No headline provided"}
                </p>

                <div className="skill-list">
                  {application.candidateProfile?.skills
                    ?.slice(0, 6)
                    .map((skill) => (
                      <span key={skill}>{skill}</span>
                    ))}
                </div>
              </div>

              <div className="applicant-actions">
                <ApplicationStatusBadge status={application.status} />

                {application.status !== "Withdrawn" && (
                  <select
                    value={application.status}
                    onChange={(event) =>
                      handleStatusUpdate(application._id, event.target.value)
                    }
                  >
                    <option value={application.status} disabled>
                      {application.status}
                    </option>

                    <option value="Under Review">Under Review</option>

                    <option value="Shortlisted">Shortlisted</option>

                    <option value="Selected">Selected</option>

                    <option value="Rejected">Rejected</option>
                  </select>
                )}

                <Link
                  className="secondary-link"
                  to={`/applications/${application._id}`}
                >
                  View details
                </Link>
              </div>
            </article>
          ))}
        </section>
      )}
    </main>
  );
};

export default JobApplicants;
