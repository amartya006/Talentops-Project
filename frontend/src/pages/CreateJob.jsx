import { useState } from "react";
import { useNavigate } from "react-router";

import api from "../api/axios";
import JobForm from "../components/JobForm";

const CreateJob = () => {
  const navigate = useNavigate();

  const [saving, setSaving] = useState(false);

  const [errorMessage, setErrorMessage] = useState("");

  const handleCreateJob = async (formData) => {
    setSaving(true);
    setErrorMessage("");

    try {
      await api.post("/jobs", formData);

      navigate("/recruiter/jobs");
    } catch (error) {
      setErrorMessage(error.response?.data?.message || "Unable to create job");

      throw error;
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="profile-page">
      <div className="page-heading">
        <div>
          <h1>Create Job</h1>
          <p>Publish a new opportunity for candidates.</p>
        </div>
      </div>

      <JobForm
        onSubmit={handleCreateJob}
        saving={saving}
        submitLabel="Create job"
        errorMessage={errorMessage}
      />
    </main>
  );
};

export default CreateJob;
