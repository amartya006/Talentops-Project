import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";

import api from "../api/axios";
import FeedbackForm from "../components/FeedbackForm";

const InterviewFeedback = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [feedback, setFeedback] = useState(null);

  const [saving, setSaving] = useState(false);

  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const fetchFeedback = async () => {
      try {
        const response = await api.get(`/interviews/${id}/feedback`);

        setFeedback(response.data.feedback);
      } catch (error) {
        if (error.response?.status !== 404) {
          setErrorMessage(
            error.response?.data?.message || "Unable to load feedback",
          );
        }
      }
    };

    fetchFeedback();
  }, [id]);

  const handleSubmit = async (formData) => {
    setSaving(true);
    setErrorMessage("");

    try {
      if (feedback) {
        await api.put(`/interviews/${id}/feedback`, formData);
      } else {
        await api.post(`/interviews/${id}/feedback`, formData);
      }

      navigate(`/interviews/${id}`);
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message || "Unable to save feedback",
      );

      throw error;
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="profile-page">
      <div className="page-heading">
        <div>
          <h1>Interview Feedback</h1>

          <p>Record the interview evaluation and hiring recommendation.</p>
        </div>
      </div>

      <FeedbackForm
        initialData={feedback}
        onSubmit={handleSubmit}
        saving={saving}
        errorMessage={errorMessage}
      />
    </main>
  );
};

export default InterviewFeedback;
