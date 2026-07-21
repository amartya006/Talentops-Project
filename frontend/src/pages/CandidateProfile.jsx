import { useEffect, useState } from "react";

import api from "../api/axios";
import CandidateProfileForm from "../components/CandidateProfileForm";
import { useAuth } from "../context/AuthContext";

const CandidateProfile = () => {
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
        error.response?.data?.message || "Unable to load candidate profile",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleProfileSubmit = async (requestData) => {
    setSaving(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      const response = await api.put("/profile/candidate", requestData);

      setProfileData(response.data);

      setSuccessMessage(response.data.message);

      await fetchCurrentUser();
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message || "Unable to save candidate profile",
      );

      throw error;
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p className="page-message">Loading candidate profile...</p>;
  }

  return (
    <main className="profile-page">
      <CandidateProfileForm
        profileData={profileData}
        onSubmit={handleProfileSubmit}
        saving={saving}
        errorMessage={errorMessage}
        successMessage={successMessage}
      />
    </main>
  );
};

export default CandidateProfile;
