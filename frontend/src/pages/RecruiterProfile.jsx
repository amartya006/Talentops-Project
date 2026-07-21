import { useEffect, useState } from "react";

import api from "../api/axios";
import RecruiterProfileForm from "../components/RecruiterProfileForm";
import { useAuth } from "../context/AuthContext";

const RecruiterProfile = () => {
  const { fetchCurrentUser } = useAuth();

  const [profileData, setProfileData] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [errorMessage, setErrorMessage] = useState("");

  const [successMessage, setSuccessMessage] = useState("");

  const fetchProfile = async () => {
    try {
      const response = await api.get("/profile/me");
      setProfileData(response.data);
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message || "Unable to load recruiter profile",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleProfileSubmit = async (formData) => {
    setSaving(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      const response = await api.put("/profile/recruiter", formData);

      setProfileData(response.data);

      setSuccessMessage(response.data.message);

      await fetchCurrentUser();
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message || "Unable to save recruiter profile",
      );

      throw error;
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p className="page-message">Loading recruiter profile...</p>;
  }

  return (
    <main className="profile-page">
      <RecruiterProfileForm
        profileData={profileData}
        onSubmit={handleProfileSubmit}
        saving={saving}
        errorMessage={errorMessage}
        successMessage={successMessage}
      />
    </main>
  );
};

export default RecruiterProfile;
