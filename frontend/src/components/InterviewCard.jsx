import { Link } from "react-router";

const formatDateTime = (dateValue) => {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(dateValue));
};

const InterviewCard = ({ interview, showCandidate = false }) => {
  return (
    <article className="interview-card">
      <div className="interview-card-heading">
        <div>
          <h2>{interview.roundName}</h2>

          <p>
            {showCandidate ? interview.candidate?.name : interview.job?.title}
          </p>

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

      <div className="job-meta">
        <span>{interview.interviewType}</span>

        <span>{interview.durationMinutes} minutes</span>

        <span>{formatDateTime(interview.scheduledAt)}</span>
      </div>

      <Link className="secondary-link" to={`/interviews/${interview._id}`}>
        View interview
      </Link>
    </article>
  );
};

export default InterviewCard;
