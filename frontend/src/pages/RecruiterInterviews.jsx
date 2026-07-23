import { useEffect, useState } from "react";

import api from "../api/axios";
import InterviewCard from "../components/InterviewCard";

const RecruiterInterviews = () => {
  const [interviews, setInterviews] = useState([]);

  const [scope, setScope] = useState("upcoming");

  const [status, setStatus] = useState("");

  const [loading, setLoading] = useState(true);

  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const fetchInterviews = async () => {
      setLoading(true);

      try {
        const response = await api.get("/interviews/recruiter", {
          params: {
            scope,
            status: status || undefined,
            limit: 50,
          },
        });

        setInterviews(response.data.interviews);
      } catch (error) {
        setErrorMessage(
          error.response?.data?.message || "Unable to load interviews",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchInterviews();
  }, [scope, status]);

  return (
    <main className="interviews-page">
      <div className="page-heading">
        <div>
          <h1>Manage Interviews</h1>
          <p>Track scheduled interview rounds.</p>
        </div>

        <div className="filter-row">
          <select
            value={scope}
            onChange={(event) => setScope(event.target.value)}
          >
            <option value="upcoming">Upcoming</option>

            <option value="past">Past</option>
          </select>

          <select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
          >
            <option value="">All statuses</option>

            <option value="Scheduled">Scheduled</option>

            <option value="Completed">Completed</option>

            <option value="Cancelled">Cancelled</option>

            <option value="No Show">No Show</option>
          </select>
        </div>
      </div>

      {errorMessage && <p className="error-message">{errorMessage}</p>}

      {loading ? (
        <p className="page-message">Loading interviews...</p>
      ) : interviews.length === 0 ? (
        <div className="empty-state">
          <h2>No interviews found</h2>
        </div>
      ) : (
        <section className="interview-list">
          {interviews.map((interview) => (
            <InterviewCard
              key={interview._id}
              interview={interview}
              showCandidate
            />
          ))}
        </section>
      )}
    </main>
  );
};

export default RecruiterInterviews;
