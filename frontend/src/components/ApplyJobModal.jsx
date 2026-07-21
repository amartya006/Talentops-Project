import { useEffect, useState } from "react";

import api from "../api/axios";

const ApplyJobModal = ({ job, onClose, onApplied }) => {
  const [profileData, setProfileData] = useState(null);

  const [coverLetter, setCoverLetter] = useState("");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [errorMessage, setErrorMessage] = useState("");

  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    const fetchCandidateProfile = async () => {
      try {
        const response = await api.get("/profile/me");

        setProfileData(response.data);
      } catch (error) {
        setErrorMessage(
          error.response?.data?.message ||
            "Unable to load your candidate profile",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchCandidateProfile();
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();

    setSubmitting(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      const response = await api.post(`/applications/jobs/${job._id}/apply`, {
        coverLetter,
      });

      setSuccessMessage(response.data.message);
      onApplied(response.data.application);
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message || "Unable to submit application",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const resume = profileData?.profile?.resume;
  const canApply = Boolean(resume?.url);

  return (
    <div className="modal-backdrop">
      <div
        className="modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="apply-job-title"
      >
        <div className="modal-heading">
          <div>
            <h2 id="apply-job-title">Apply for {job.title}</h2>

            <p>{job.company?.companyName}</p>
          </div>

          <button className="modal-close" type="button" onClick={onClose}>
            ×
          </button>
        </div>

        {loading ? (
          <p>Loading your profile...</p>
        ) : (
          <form onSubmit={handleSubmit}>
            {errorMessage && <p className="error-message">{errorMessage}</p>}

            {successMessage && (
              <p className="success-message">{successMessage}</p>
            )}

            {resume ? (
              <p>
                Resume:{" "}
                <a
                  href={`http://localhost:5050${resume.url}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  {resume.originalName || "View current resume"}
                </a>
              </p>
            ) : (
              <p className="error-message">
                Upload a resume in your candidate profile before applying.
              </p>
            )}

            <label htmlFor="coverLetter">Cover letter</label>

            <textarea
              id="coverLetter"
              rows="8"
              maxLength="3000"
              value={coverLetter}
              onChange={(event) => setCoverLetter(event.target.value)}
              placeholder="Explain why you are suitable for this role."
            />

            <div className="modal-actions">
              <button
                className="secondary-button"
                type="button"
                onClick={onClose}
              >
                Close
              </button>

              <button
                className="primary-button"
                type="submit"
                disabled={!canApply || submitting || Boolean(successMessage)}
              >
                {submitting
                  ? "Submitting..."
                  : successMessage
                    ? "Application submitted"
                    : "Submit application"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default ApplyJobModal;
