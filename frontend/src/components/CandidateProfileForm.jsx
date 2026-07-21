import { useEffect, useState } from "react";

const createEmptyExperience = () => ({
  company: "",
  title: "",
  startDate: "",
  endDate: "",
  isCurrent: false,
  description: "",
});

const createEmptyEducation = () => ({
  institution: "",
  degree: "",
  fieldOfStudy: "",
  startYear: "",
  endYear: "",
});

const formatDateForInput = (dateValue) => {
  if (!dateValue) {
    return "";
  }

  return new Date(dateValue).toISOString().split("T")[0];
};

const CandidateProfileForm = ({
  profileData,
  onSubmit,
  saving,
  errorMessage,
  successMessage,
}) => {
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    headline: "",
    bio: "",
    location: "",
    skills: "",
    portfolioUrl: "",
    linkedinUrl: "",
    githubUrl: "",
    experience: [createEmptyExperience()],
    education: [createEmptyEducation()],
  });

  const [resumeFile, setResumeFile] = useState(null);

  useEffect(() => {
    const user = profileData?.user || {};
    const profile = profileData?.profile || {};

    setFormData({
      name: user.name || "",
      phone: user.phone || "",
      headline: profile.headline || "",
      bio: profile.bio || "",
      location: profile.location || "",

      skills: Array.isArray(profile.skills) ? profile.skills.join(", ") : "",

      portfolioUrl: profile.portfolioUrl || "",
      linkedinUrl: profile.linkedinUrl || "",
      githubUrl: profile.githubUrl || "",

      experience: profile.experience?.length
        ? profile.experience.map((item) => ({
            company: item.company || "",
            title: item.title || "",
            startDate: formatDateForInput(item.startDate),
            endDate: formatDateForInput(item.endDate),
            isCurrent: Boolean(item.isCurrent),
            description: item.description || "",
          }))
        : [createEmptyExperience()],

      education: profile.education?.length
        ? profile.education.map((item) => ({
            institution: item.institution || "",
            degree: item.degree || "",
            fieldOfStudy: item.fieldOfStudy || "",
            startYear: item.startYear || "",
            endYear: item.endYear || "",
          }))
        : [createEmptyEducation()],
    });
  }, [profileData]);

  const handleFieldChange = (event) => {
    const { name, value } = event.target;

    setFormData((currentData) => ({
      ...currentData,
      [name]: value,
    }));
  };

  const handleExperienceChange = (index, field, value) => {
    setFormData((currentData) => {
      const updatedExperience = [...currentData.experience];

      updatedExperience[index] = {
        ...updatedExperience[index],
        [field]: value,
      };

      if (field === "isCurrent" && value) {
        updatedExperience[index].endDate = "";
      }

      return {
        ...currentData,
        experience: updatedExperience,
      };
    });
  };

  const addExperience = () => {
    setFormData((currentData) => ({
      ...currentData,
      experience: [...currentData.experience, createEmptyExperience()],
    }));
  };

  const removeExperience = (index) => {
    setFormData((currentData) => ({
      ...currentData,

      experience:
        currentData.experience.length === 1
          ? [createEmptyExperience()]
          : currentData.experience.filter(
              (_, itemIndex) => itemIndex !== index,
            ),
    }));
  };

  const handleEducationChange = (index, field, value) => {
    setFormData((currentData) => {
      const updatedEducation = [...currentData.education];

      updatedEducation[index] = {
        ...updatedEducation[index],
        [field]: value,
      };

      return {
        ...currentData,
        education: updatedEducation,
      };
    });
  };

  const addEducation = () => {
    setFormData((currentData) => ({
      ...currentData,
      education: [...currentData.education, createEmptyEducation()],
    }));
  };

  const removeEducation = (index) => {
    setFormData((currentData) => ({
      ...currentData,

      education:
        currentData.education.length === 1
          ? [createEmptyEducation()]
          : currentData.education.filter((_, itemIndex) => itemIndex !== index),
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const skills = formData.skills
      .split(",")
      .map((skill) => skill.trim())
      .filter(Boolean);

    const experience = formData.experience.filter(
      (item) => item.company.trim() || item.title.trim(),
    );

    const education = formData.education.filter(
      (item) => item.institution.trim() || item.degree.trim(),
    );

    const requestData = new FormData();

    requestData.append("name", formData.name);
    requestData.append("phone", formData.phone);
    requestData.append("headline", formData.headline);
    requestData.append("bio", formData.bio);
    requestData.append("location", formData.location);

    requestData.append("portfolioUrl", formData.portfolioUrl);

    requestData.append("linkedinUrl", formData.linkedinUrl);

    requestData.append("githubUrl", formData.githubUrl);

    requestData.append("skills", JSON.stringify(skills));

    requestData.append("experience", JSON.stringify(experience));

    requestData.append("education", JSON.stringify(education));

    if (resumeFile) {
      requestData.append("resume", resumeFile);
    }

    await onSubmit(requestData);
    setResumeFile(null);
  };

  const currentResumeUrl = profileData?.profile?.resume?.url;

  return (
    <form className="profile-form" onSubmit={handleSubmit}>
      <div className="profile-heading">
        <div>
          <h1>Candidate Profile</h1>
          <p>
            Completion: <strong>{profileData?.profileCompletion || 0}%</strong>
          </p>
        </div>
      </div>

      {errorMessage && <p className="error-message">{errorMessage}</p>}

      {successMessage && <p className="success-message">{successMessage}</p>}

      <section className="form-section">
        <h2>Basic information</h2>

        <div className="form-grid">
          <div>
            <label htmlFor="name">Full name</label>
            <input
              id="name"
              name="name"
              value={formData.name}
              onChange={handleFieldChange}
              required
            />
          </div>

          <div>
            <label htmlFor="phone">Phone</label>
            <input
              id="phone"
              name="phone"
              value={formData.phone}
              onChange={handleFieldChange}
            />
          </div>

          <div className="full-width">
            <label htmlFor="headline">Professional headline</label>
            <input
              id="headline"
              name="headline"
              value={formData.headline}
              onChange={handleFieldChange}
              placeholder="Full-Stack Developer | MERN"
            />
          </div>

          <div className="full-width">
            <label htmlFor="bio">Professional bio</label>
            <textarea
              id="bio"
              name="bio"
              rows="5"
              value={formData.bio}
              onChange={handleFieldChange}
            />
          </div>

          <div>
            <label htmlFor="location">Location</label>
            <input
              id="location"
              name="location"
              value={formData.location}
              onChange={handleFieldChange}
            />
          </div>

          <div>
            <label htmlFor="skills">Skills separated by commas</label>
            <input
              id="skills"
              name="skills"
              value={formData.skills}
              onChange={handleFieldChange}
              placeholder="JavaScript, React, Node.js"
            />
          </div>
        </div>
      </section>

      <section className="form-section">
        <h2>Professional links</h2>

        <div className="form-grid">
          <div>
            <label htmlFor="linkedinUrl">LinkedIn URL</label>
            <input
              id="linkedinUrl"
              name="linkedinUrl"
              type="url"
              value={formData.linkedinUrl}
              onChange={handleFieldChange}
            />
          </div>

          <div>
            <label htmlFor="githubUrl">GitHub URL</label>
            <input
              id="githubUrl"
              name="githubUrl"
              type="url"
              value={formData.githubUrl}
              onChange={handleFieldChange}
            />
          </div>

          <div className="full-width">
            <label htmlFor="portfolioUrl">Portfolio URL</label>
            <input
              id="portfolioUrl"
              name="portfolioUrl"
              type="url"
              value={formData.portfolioUrl}
              onChange={handleFieldChange}
            />
          </div>
        </div>
      </section>

      <section className="form-section">
        <div className="section-heading">
          <h2>Experience</h2>

          <button
            type="button"
            className="secondary-button"
            onClick={addExperience}
          >
            Add experience
          </button>
        </div>

        {formData.experience.map((item, index) => (
          <div className="repeatable-card" key={`experience-${index}`}>
            <div className="form-grid">
              <div>
                <label>Company</label>
                <input
                  value={item.company}
                  onChange={(event) =>
                    handleExperienceChange(index, "company", event.target.value)
                  }
                />
              </div>

              <div>
                <label>Job title</label>
                <input
                  value={item.title}
                  onChange={(event) =>
                    handleExperienceChange(index, "title", event.target.value)
                  }
                />
              </div>

              <div>
                <label>Start date</label>
                <input
                  type="date"
                  value={item.startDate}
                  onChange={(event) =>
                    handleExperienceChange(
                      index,
                      "startDate",
                      event.target.value,
                    )
                  }
                />
              </div>

              <div>
                <label>End date</label>
                <input
                  type="date"
                  value={item.endDate}
                  disabled={item.isCurrent}
                  onChange={(event) =>
                    handleExperienceChange(index, "endDate", event.target.value)
                  }
                />
              </div>

              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={item.isCurrent}
                  onChange={(event) =>
                    handleExperienceChange(
                      index,
                      "isCurrent",
                      event.target.checked,
                    )
                  }
                />
                Currently working here
              </label>

              <div className="full-width">
                <label>Description</label>
                <textarea
                  rows="3"
                  value={item.description}
                  onChange={(event) =>
                    handleExperienceChange(
                      index,
                      "description",
                      event.target.value,
                    )
                  }
                />
              </div>
            </div>

            <button
              type="button"
              className="danger-button"
              onClick={() => removeExperience(index)}
            >
              Remove
            </button>
          </div>
        ))}
      </section>

      <section className="form-section">
        <div className="section-heading">
          <h2>Education</h2>

          <button
            type="button"
            className="secondary-button"
            onClick={addEducation}
          >
            Add education
          </button>
        </div>

        {formData.education.map((item, index) => (
          <div className="repeatable-card" key={`education-${index}`}>
            <div className="form-grid">
              <div>
                <label>Institution</label>
                <input
                  value={item.institution}
                  onChange={(event) =>
                    handleEducationChange(
                      index,
                      "institution",
                      event.target.value,
                    )
                  }
                />
              </div>

              <div>
                <label>Degree</label>
                <input
                  value={item.degree}
                  onChange={(event) =>
                    handleEducationChange(index, "degree", event.target.value)
                  }
                />
              </div>

              <div>
                <label>Field of study</label>
                <input
                  value={item.fieldOfStudy}
                  onChange={(event) =>
                    handleEducationChange(
                      index,
                      "fieldOfStudy",
                      event.target.value,
                    )
                  }
                />
              </div>

              <div>
                <label>Start year</label>
                <input
                  type="number"
                  min="1950"
                  max="2100"
                  value={item.startYear}
                  onChange={(event) =>
                    handleEducationChange(
                      index,
                      "startYear",
                      event.target.value,
                    )
                  }
                />
              </div>

              <div>
                <label>End year</label>
                <input
                  type="number"
                  min="1950"
                  max="2100"
                  value={item.endYear}
                  onChange={(event) =>
                    handleEducationChange(index, "endYear", event.target.value)
                  }
                />
              </div>
            </div>

            <button
              type="button"
              className="danger-button"
              onClick={() => removeEducation(index)}
            >
              Remove
            </button>
          </div>
        ))}
      </section>

      <section className="form-section">
        <h2>Resume</h2>

        {currentResumeUrl && (
          <p>
            Current resume:{" "}
            <a
              href={`http://localhost:5050${currentResumeUrl}`}
              target="_blank"
              rel="noreferrer"
            >
              View resume
            </a>
          </p>
        )}

        <input
          type="file"
          accept=".pdf,application/pdf"
          onChange={(event) => setResumeFile(event.target.files?.[0] || null)}
        />

        <small>PDF only. Maximum size: 5 MB.</small>
      </section>

      <button className="primary-button" type="submit" disabled={saving}>
        {saving ? "Saving candidate profile..." : "Save candidate profile"}
      </button>
    </form>
  );
};

export default CandidateProfileForm;
