import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";

import api from "../api/axios";
import ApplicationStatusBadge from "../components/ApplicationStatusBadge";
import ApplicationTimeline from "../components/ApplicationTimeline";
import { useAuth } from "../context/AuthContext";

const formatDate = (dateValue) => {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(dateValue));
};

const ApplicationDetails = () => {
  const { id } = useParams();
  const { user } = useAuth();

  const [application, setApplication] = useState(null);

  const [loading, setLoading] = useState(true);
  const [withdrawing, setWithdrawing] = useState(false);

  const [errorMessage, setErrorMessage] = useState("");

  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    const fetchApplication = async () => {
      try {
        const response = await api.get(`/applications/${id}`);

        setApplication(response.data.application);
      } catch (error) {
        setErrorMessage(
          error.response?.data?.message || "Unable to load application",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchApplication();
  }, [id]);

  const handleWithdraw = async () => {
    const confirmed = window.confirm("Withdraw this application?");

    if (!confirmed) {
      return;
    }

    setWithdrawing(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      const response = await api.patch(`/applications/${id}/withdraw`, {
        note: "Withdrawn by candidate",
      });

      setApplication(response.data.application);

      setSuccessMessage(response.data.message);
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message || "Unable to withdraw application",
      );
    } finally {
      setWithdrawing(false);
    }
  };

  if (loading) {
    return <p className="page-message">Loading application...</p>;
  }

  if (!application) {
    return (
      <main className="page-message">
        <h1>Application unavailable</h1>
        <p>{errorMessage}</p>
      </main>
    );
  }

  const canWithdraw =
    user.role === "candidate" &&
    !["Selected", "Rejected", "Withdrawn"].includes(application.status);

  return (
    <main className="application-details-page">
      <Link
        to={
          user.role === "candidate"
            ? "/candidate/applications"
            : "/recruiter/applications"
        }
      >
        ← Back to applications
      </Link>

      <section className="application-details-card">
        <div className="application-card-heading">
          <div>
            <h1>{application.job?.title}</h1>

            <h2>{application.job?.company?.companyName}</h2>
          </div>

          <ApplicationStatusBadge status={application.status} />
        </div>

        {user.role === "recruiter" && (
          <section>
            <h2>Candidate</h2>
            <p>
              <strong>Name:</strong> {application.candidate?.name}
            </p>

            <p>
              <strong>Email:</strong> {application.candidate?.email}
            </p>

            <p>
              <strong>Headline:</strong>{" "}
              {application.candidateProfile?.headline || "Not provided"}
            </p>

            <div className="skill-list">
              {application.candidateProfile?.skills?.map((skill) => (
                <span key={skill}>{skill}</span>
              ))}
            </div>
          </section>
        )}

        <section>
          <h2>Submitted resume</h2>

          <a
            href={`http://localhost:5050${application.resume.url}`}
            target="_blank"
            rel="noreferrer"
          >
            {application.resume.originalName}
          </a>

          <p>Submitted {formatDate(application.resume.submittedAt)}</p>
        </section>

        <section>
          <h2>Cover letter</h2>

          <p className="formatted-text">
            {application.coverLetter || "No cover letter provided."}
          </p>
        </section>

        <section>
          <h2>Application timeline</h2>

          <ApplicationTimeline statusHistory={application.statusHistory} />
        </section>

        {user.role === "recruiter" &&
          !["Selected", "Rejected", "Withdrawn"].includes(
            application.status,
          ) && (
            <section>
              <Link
                className="primary-link"
                to={`/recruiter/applications/${application._id}/schedule-interview`}
              >
                Schedule Interview
              </Link>
            </section>
          )}

        {errorMessage && <p className="error-message">{errorMessage}</p>}

        {successMessage && <p className="success-message">{successMessage}</p>}

        {canWithdraw && (
          <button
            className="danger-button"
            type="button"
            disabled={withdrawing}
            onClick={handleWithdraw}
          >
            {withdrawing ? "Withdrawing..." : "Withdraw application"}
          </button>
        )}
      </section>
    </main>
  );
};

export default ApplicationDetails;
