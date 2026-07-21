import { useEffect, useState } from "react";

const RecruiterProfileForm = ({
  profileData,
  onSubmit,
  saving,
  errorMessage,
  successMessage,
}) => {
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    designation: "",
    companyName: "",
    companyWebsite: "",
    companyDescription: "",
    companyLogo: "",
    location: "",
  });

  useEffect(() => {
    const user = profileData?.user || {};
    const profile = profileData?.profile || {};

    setFormData({
      name: user.name || "",
      phone: user.phone || "",
      designation: profile.designation || "",
      companyName: profile.companyName || "",
      companyWebsite: profile.companyWebsite || "",
      companyDescription: profile.companyDescription || "",
      companyLogo: profile.companyLogo || "",
      location: profile.location || "",
    });
  }, [profileData]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((currentData) => ({
      ...currentData,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    await onSubmit(formData);
  };

  return (
    <form className="profile-form" onSubmit={handleSubmit}>
      <div className="profile-heading">
        <div>
          <h1>Recruiter Profile</h1>

          <p>
            Completion: <strong>{profileData?.profileCompletion || 0}%</strong>
          </p>
        </div>
      </div>

      {errorMessage && <p className="error-message">{errorMessage}</p>}

      {successMessage && <p className="success-message">{successMessage}</p>}

      <section className="form-section">
        <h2>Recruiter information</h2>

        <div className="form-grid">
          <div>
            <label htmlFor="name">Full name</label>
            <input
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          <div>
            <label htmlFor="phone">Phone</label>
            <input
              id="phone"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
            />
          </div>

          <div className="full-width">
            <label htmlFor="designation">Designation</label>
            <input
              id="designation"
              name="designation"
              value={formData.designation}
              onChange={handleChange}
              placeholder="Technical Recruiter"
              required
            />
          </div>
        </div>
      </section>

      <section className="form-section">
        <h2>Company information</h2>

        <div className="form-grid">
          <div>
            <label htmlFor="companyName">Company name</label>
            <input
              id="companyName"
              name="companyName"
              value={formData.companyName}
              onChange={handleChange}
              required
            />
          </div>

          <div>
            <label htmlFor="location">Company location</label>
            <input
              id="location"
              name="location"
              value={formData.location}
              onChange={handleChange}
            />
          </div>

          <div>
            <label htmlFor="companyWebsite">Company website</label>
            <input
              id="companyWebsite"
              name="companyWebsite"
              type="url"
              value={formData.companyWebsite}
              onChange={handleChange}
            />
          </div>

          <div>
            <label htmlFor="companyLogo">Company logo URL</label>
            <input
              id="companyLogo"
              name="companyLogo"
              type="url"
              value={formData.companyLogo}
              onChange={handleChange}
            />
          </div>

          <div className="full-width">
            <label htmlFor="companyDescription">Company description</label>
            <textarea
              id="companyDescription"
              name="companyDescription"
              rows="6"
              value={formData.companyDescription}
              onChange={handleChange}
            />
          </div>
        </div>
      </section>

      <button className="primary-button" type="submit" disabled={saving}>
        {saving ? "Saving recruiter profile..." : "Save recruiter profile"}
      </button>
    </form>
  );
};

export default RecruiterProfileForm;
