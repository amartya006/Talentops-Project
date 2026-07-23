import { useEffect, useState } from "react";

import api from "../api/axios";
import InterviewCard from "../components/InterviewCard";

const CandidateInterviews = () => {
  const [interviews, setInterviews] = useState([]);

  const [scope, setScope] = useState("upcoming");

  const [loading, setLoading] = useState(true);

  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const fetchInterviews = async () => {
      setLoading(true);

      try {
        const response = await api.get("/interviews/candidate", {
          params: {
            scope,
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
  }, [scope]);

  return (
    <main className="interviews-page">
      <div className="page-heading">
        <div>
          <h1>My Interviews</h1>
          <p>View upcoming and previous interviews.</p>
        </div>

        <select
          value={scope}
          onChange={(event) => setScope(event.target.value)}
        >
          <option value="upcoming">Upcoming</option>

          <option value="past">Past</option>
        </select>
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
            <InterviewCard key={interview._id} interview={interview} />
          ))}
        </section>
      )}
    </main>
  );
};

export default CandidateInterviews;
