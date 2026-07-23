import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";

import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

const formatDateTime = (value) => {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "full",
    timeStyle: "short",
  }).format(new Date(value));
};

const InterviewDetails = () => {
  const { id } = useParams();
  const { user } = useAuth();

  const [interview, setInterview] = useState(null);

  const [loading, setLoading] = useState(true);

  const [errorMessage, setErrorMessage] = useState("");

  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    const fetchInterview = async () => {
      try {
        const response = await api.get(`/interviews/${id}`);

        setInterview(response.data.interview);
      } catch (error) {
        setErrorMessage(
          error.response?.data?.message || "Unable to load interview",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchInterview();
  }, [id]);

  const handleStatusChange = async (status) => {
    setErrorMessage("");
    setSuccessMessage("");

    try {
      const response = await api.patch(`/interviews/${id}/status`, {
        status,
      });

      setInterview(response.data.interview);
      setSuccessMessage(response.data.message);
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message || "Unable to update interview",
      );
    }
  };

  if (loading) {
    return <p className="page-message">Loading interview...</p>;
  }

  if (!interview) {
    return (
      <main className="page-message">
        <h1>Interview unavailable</h1>
        <p>{errorMessage}</p>
      </main>
    );
  }

  return (
    <main className="interview-details-page">
      <Link
        to={
          user.role === "candidate"
            ? "/candidate/interviews"
            : "/recruiter/interviews"
        }
      >
        ← Back to interviews
      </Link>

      <section className="interview-details-card">
        <div className="interview-card-heading">
          <div>
            <h1>{interview.roundName}</h1>

            <h2>{interview.job?.title}</h2>

            <p>{interview.job?.company?.companyName}</p>
          </div>

          <span
            className={`interview-status ${interview.status
              .toLowerCase()
              .replace(/\s+/g, "-")}`}
          >
            {interview.status}
          </span>
        </div>

        <p>
          <strong>Type:</strong> {interview.interviewType}
        </p>

        <p>
          <strong>Date:</strong> {formatDateTime(interview.scheduledAt)}
        </p>

        <p>
          <strong>Duration:</strong> {interview.durationMinutes} minutes
        </p>

        {interview.meetingLink && (
          <p>
            <a href={interview.meetingLink} target="_blank" rel="noreferrer">
              Open meeting link
            </a>
          </p>
        )}

        {interview.location && (
          <p>
            <strong>Location:</strong> {interview.location}
          </p>
        )}

        <section>
          <h2>Interview panel</h2>

          {interview.interviewers.length === 0 ? (
            <p>No panel information provided.</p>
          ) : (
            <ul>
              {interview.interviewers.map((interviewer) => (
                <li key={interviewer.email || interviewer.name}>
                  {interviewer.name}
                  {interviewer.designation
                    ? ` — ${interviewer.designation}`
                    : ""}
                </li>
              ))}
            </ul>
          )}
        </section>

        {interview.notes && (
          <section>
            <h2>Preparation notes</h2>
            <p>{interview.notes}</p>
          </section>
        )}

        {user.role === "recruiter" && (
          <section className="interview-actions">
            {interview.status === "Scheduled" && (
              <>
                <Link
                  className="secondary-link"
                  to={`/recruiter/interviews/${interview._id}/edit`}
                >
                  Reschedule or edit
                </Link>

                <button
                  className="primary-button"
                  type="button"
                  onClick={() => handleStatusChange("Completed")}
                >
                  Mark completed
                </button>

                <button
                  className="secondary-button"
                  type="button"
                  onClick={() => handleStatusChange("No Show")}
                >
                  Mark no show
                </button>

                <button
                  className="danger-button"
                  type="button"
                  onClick={() => handleStatusChange("Cancelled")}
                >
                  Cancel interview
                </button>
              </>
            )}

            {interview.status === "Completed" && (
              <Link
                className="primary-link"
                to={`/recruiter/interviews/${interview._id}/feedback`}
              >
                Add or edit feedback
              </Link>
            )}
          </section>
        )}

        {errorMessage && <p className="error-message">{errorMessage}</p>}

        {successMessage && <p className="success-message">{successMessage}</p>}
      </section>
    </main>
  );
};

export default InterviewDetails;
