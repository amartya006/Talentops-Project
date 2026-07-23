import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";

import api from "../api/axios";
import InterviewForm from "../components/InterviewForm";

const ScheduleInterview = () => {
  const { applicationId, id } = useParams();
  const navigate = useNavigate();

  const isEditing = Boolean(id);

  const [initialData, setInitialData] = useState(null);

  const [application, setApplication] = useState(null);

  const [loading, setLoading] = useState(isEditing);

  const [saving, setSaving] = useState(false);

  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (!isEditing) {
      return;
    }

    const fetchInterview = async () => {
      try {
        const response = await api.get(`/interviews/${id}`);

        setInitialData(response.data.interview);
      } catch (error) {
        setErrorMessage(
          error.response?.data?.message || "Unable to load interview",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchInterview();
  }, [id, isEditing]);

  useEffect(() => {
    if (isEditing || !applicationId) {
      return;
    }

    const fetchApplication = async () => {
      try {
        const response = await api.get(`/applications/${applicationId}`);

        setApplication(response.data.application);
      } catch (error) {
        setErrorMessage(
          error.response?.data?.message || "Unable to load application",
        );
      }
    };

    fetchApplication();
  }, [applicationId, isEditing]);

  const handleSubmit = async (formData) => {
    setSaving(true);
    setErrorMessage("");

    try {
      if (isEditing) {
        await api.put(`/interviews/${id}`, formData);
      } else {
        await api.post("/interviews", {
          ...formData,
          applicationId,
        });
      }

      navigate("/recruiter/interviews");
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message || "Unable to save interview",
      );

      throw error;
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p className="page-message">Loading interview...</p>;
  }

  return (
    <main className="profile-page">
      <div className="page-heading">
        <div>
          <h1>{isEditing ? "Edit Interview" : "Schedule Interview"}</h1>

          {!isEditing && application && (
            <p>
              {application.candidate?.name} — {application.job?.title}
            </p>
          )}
        </div>
      </div>

      <InterviewForm
        initialData={initialData}
        onSubmit={handleSubmit}
        saving={saving}
        submitLabel={isEditing ? "Save changes" : "Schedule interview"}
        errorMessage={errorMessage}
      />
    </main>
  );
};

export default ScheduleInterview;
