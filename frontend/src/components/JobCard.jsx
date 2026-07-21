import { Link } from "react-router";

const formatSalary = (salary) => {
  if (salary === null || salary === undefined) {
    return null;
  }

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(salary);
};

const JobCard = ({ job }) => {
  const companyName = job.company?.companyName || "Company not available";

  const salaryText =
    job.salaryMin !== null && job.salaryMax !== null
      ? `${formatSalary(job.salaryMin)} – ${formatSalary(job.salaryMax)}`
      : "Salary not disclosed";

  return (
    <article className="job-card">
      <div className="job-card-heading">
        <div>
          <h2>{job.title}</h2>
          <p>{companyName}</p>
        </div>

        <span className="status-badge open">{job.status}</span>
      </div>

      <div className="job-meta">
        <span>{job.location}</span>
        <span>{job.workplaceType}</span>
        <span>{job.jobType}</span>
        <span>{job.experienceLevel}</span>
      </div>

      <p className="job-description-preview">{job.description}</p>

      <div className="skill-list">
        {job.skills?.slice(0, 5).map((skill) => (
          <span key={skill}>{skill}</span>
        ))}
      </div>

      <div className="job-card-footer">
        <strong>{salaryText}</strong>

        <Link className="primary-link" to={`/jobs/${job._id}`}>
          View details
        </Link>
      </div>
    </article>
  );
};

export default JobCard;
