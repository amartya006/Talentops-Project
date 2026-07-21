import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";

import api from "../api/axios";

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

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);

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

  if (loading) {
    return <p className="page-message">Loading job details...</p>;
  }

  if (errorMessage) {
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

          {job.company?.companyWebsite && (
            <a
              href={job.company.companyWebsite}
              target="_blank"
              rel="noreferrer"
            >
              Visit company website
            </a>
          )}
        </section>

        <button className="primary-button" type="button" disabled>
          Apply for job — available on Day 4
        </button>
      </section>
    </main>
  );
};

export default JobDetails;
