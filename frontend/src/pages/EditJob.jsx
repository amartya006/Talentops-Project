import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";

import api from "../api/axios";
import JobForm from "../components/JobForm";

const EditJob = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const fetchJob = async () => {
      try {
        const response = await api.get(`/jobs/recruiter/${id}`);

        setJob(response.data.job);
      } catch (error) {
        setErrorMessage(error.response?.data?.message || "Unable to load job");
      } finally {
        setLoading(false);
      }
    };

    fetchJob();
  }, [id]);

  const handleUpdateJob = async (formData) => {
    setSaving(true);
    setErrorMessage("");

    try {
      await api.put(`/jobs/${id}`, formData);
      navigate("/recruiter/jobs");
    } catch (error) {
      setErrorMessage(error.response?.data?.message || "Unable to update job");

      throw error;
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p className="page-message">Loading job...</p>;
  }

  if (!job) {
    return (
      <main className="page-message">
        <h1>Job unavailable</h1>
        <p>{errorMessage}</p>
        <Link to="/recruiter/jobs">Return to jobs</Link>
      </main>
    );
  }

  return (
    <main className="profile-page">
      <div className="page-heading">
        <div>
          <h1>Edit Job</h1>
          <p>Update the job information.</p>
        </div>
      </div>

      <JobForm
        initialData={job}
        onSubmit={handleUpdateJob}
        saving={saving}
        submitLabel="Save changes"
        errorMessage={errorMessage}
      />
    </main>
  );
};

export default EditJob;
