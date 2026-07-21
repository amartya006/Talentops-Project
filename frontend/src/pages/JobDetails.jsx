import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router";

import api from "../api/axios";
import ApplyJobModal from "../components/ApplyJobModal";
import { useAuth } from "../context/AuthContext";

const formatDate = (dateValue) => {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
  }).format(new Date(dateValue));
};

const formatSalary = (salary) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(salary);
};

const JobDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);

  const [showApplyModal, setShowApplyModal] = useState(false);

  const [applicationSubmitted, setApplicationSubmitted] = useState(false);

  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const fetchJob = async () => {
      try {
        const response = await api.get(`/jobs/${id}`);

        setJob(response.data.job);
      } catch (error) {
        setErrorMessage(
          error.response?.data?.message || "Unable to load job details",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchJob();
  }, [id]);

  const handleApplyClick = () => {
    if (!user) {
      navigate("/login", {
        state: {
          from: location.pathname,
        },
      });

      return;
    }

    if (user.role !== "candidate") {
      return;
    }

    setShowApplyModal(true);
  };

  if (loading) {
    return <p className="page-message">Loading job details...</p>;
  }

  if (errorMessage || !job) {
    return (
      <main className="page-message">
        <h1>Job unavailable</h1>
        <p>{errorMessage}</p>
        <Link to="/jobs">Return to jobs</Link>
      </main>
    );
  }

  const salaryText =
    job.salaryMin !== null && job.salaryMax !== null
      ? `${formatSalary(job.salaryMin)} – ${formatSalary(job.salaryMax)}`
      : "Not disclosed";

  return (
    <main className="job-details-page">
      <Link to="/jobs">← Back to jobs</Link>

      <section className="job-details-card">
        <div className="job-card-heading">
          <div>
            <h1>{job.title}</h1>
            <h2>{job.company?.companyName}</h2>
          </div>

          <span className="status-badge open">{job.status}</span>
        </div>

        <div className="job-meta">
          <span>{job.location}</span>
          <span>{job.workplaceType}</span>
          <span>{job.jobType}</span>
          <span>{job.experienceLevel}</span>
        </div>

        <p>
          <strong>Salary:</strong> {salaryText}
        </p>

        <p>
          <strong>Application deadline:</strong>{" "}
          {formatDate(job.applicationDeadline)}
        </p>

        <section>
          <h2>Job description</h2>
          <p className="formatted-text">{job.description}</p>
        </section>

        <section>
          <h2>Responsibilities</h2>

          <ul>
            {job.responsibilities?.map((responsibility) => (
              <li key={responsibility}>{responsibility}</li>
            ))}
          </ul>
        </section>

        <section>
          <h2>Requirements</h2>

          <ul>
            {job.requirements?.map((requirement) => (
              <li key={requirement}>{requirement}</li>
            ))}
          </ul>
        </section>

        <section>
          <h2>Required skills</h2>

          <div className="skill-list">
            {job.skills?.map((skill) => (
              <span key={skill}>{skill}</span>
            ))}
          </div>
        </section>

        <section>
          <h2>About the company</h2>

          <p>
            {job.company?.companyDescription ||
              "Company description not available."}
          </p>
        </section>

        {!user || user.role === "candidate" ? (
          <button
            className="primary-button"
            type="button"
            disabled={applicationSubmitted}
            onClick={handleApplyClick}
          >
            {applicationSubmitted
              ? "Application submitted"
              : "Apply for this job"}
          </button>
        ) : (
          <p>Only Candidate accounts can apply for jobs.</p>
        )}
      </section>

      {showApplyModal && (
        <ApplyJobModal
          job={job}
          onClose={() => setShowApplyModal(false)}
          onApplied={() => setApplicationSubmitted(true)}
        />
      )}
    </main>
  );
};

export default JobDetails;
