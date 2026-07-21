import { Link } from "react-router";

import ApplicationStatusBadge from "./ApplicationStatusBadge";

const formatDate = (dateValue) => {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
  }).format(new Date(dateValue));
};

const ApplicationCard = ({ application, showCandidate = false }) => {
  const heading = showCandidate
    ? application.candidate?.name || "Candidate"
    : application.job?.title || "Job unavailable";

  const subheading = showCandidate
    ? application.candidateProfile?.headline || application.candidate?.email
    : application.job?.company?.companyName || "Company unavailable";

  return (
    <article className="application-card">
      <div className="application-card-heading">
        <div>
          <h2>{heading}</h2>
          <p>{subheading}</p>
        </div>

        <ApplicationStatusBadge status={application.status} />
      </div>

      {!showCandidate && application.job && (
        <div className="job-meta">
          <span>{application.job.location}</span>

          <span>{application.job.workplaceType}</span>

          <span>{application.job.jobType}</span>
        </div>
      )}

      {showCandidate && application.candidateProfile?.skills && (
        <div className="skill-list">
          {application.candidateProfile.skills.slice(0, 5).map((skill) => (
            <span key={skill}>{skill}</span>
          ))}
        </div>
      )}

      <div className="application-card-footer">
        <span>Applied {formatDate(application.appliedAt)}</span>

        <Link
          className="secondary-link"
          to={`/applications/${application._id}`}
        >
          View application
        </Link>
      </div>
    </article>
  );
};

export default ApplicationCard;
