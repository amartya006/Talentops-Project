import { useEffect, useState } from "react";

const createInitialState = () => ({
  title: "",
  description: "",
  responsibilities: "",
  requirements: "",
  skills: "",
  location: "",
  jobType: "Full-time",
  workplaceType: "Remote",
  experienceLevel: "Entry Level",
  salaryMin: "",
  salaryMax: "",
  applicationDeadline: "",
  status: "Draft",
});

const formatDateForInput = (dateValue) => {
  if (!dateValue) {
    return "";
  }

  return new Date(dateValue).toISOString().split("T")[0];
};

const JobForm = ({
  initialData,
  onSubmit,
  saving,
  submitLabel,
  errorMessage,
}) => {
  const [formData, setFormData] = useState(createInitialState());

  useEffect(() => {
    if (!initialData) {
      return;
    }

    setFormData({
      title: initialData.title || "",
      description: initialData.description || "",

      responsibilities: initialData.responsibilities?.join("\n") || "",

      requirements: initialData.requirements?.join("\n") || "",

      skills: initialData.skills?.join(", ") || "",

      location: initialData.location || "",
      jobType: initialData.jobType || "Full-time",

      workplaceType: initialData.workplaceType || "Remote",

      experienceLevel: initialData.experienceLevel || "Entry Level",

      salaryMin: initialData.salaryMin ?? "",
      salaryMax: initialData.salaryMax ?? "",

      applicationDeadline: formatDateForInput(initialData.applicationDeadline),

      status: initialData.status || "Draft",
    });
  }, [initialData]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((currentData) => ({
      ...currentData,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const requestData = {
      title: formData.title,
      description: formData.description,

      responsibilities: formData.responsibilities
        .split("\n")
        .map((item) => item.trim())
        .filter(Boolean),

      requirements: formData.requirements
        .split("\n")
        .map((item) => item.trim())
        .filter(Boolean),

      skills: formData.skills
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),

      location: formData.location,
      jobType: formData.jobType,
      workplaceType: formData.workplaceType,
      experienceLevel: formData.experienceLevel,

      salaryMin: formData.salaryMin === "" ? null : Number(formData.salaryMin),

      salaryMax: formData.salaryMax === "" ? null : Number(formData.salaryMax),

      applicationDeadline: formData.applicationDeadline,

      status: formData.status,
    };

    await onSubmit(requestData);
  };

  return (
    <form className="profile-form" onSubmit={handleSubmit}>
      {errorMessage && <p className="error-message">{errorMessage}</p>}

      <section className="form-section">
        <h2>Basic job information</h2>

        <div className="form-grid">
          <div className="full-width">
            <label htmlFor="title">Job title</label>
            <input
              id="title"
              name="title"
              value={formData.title}
              onChange={handleChange}
              required
            />
          </div>

          <div className="full-width">
            <label htmlFor="description">Job description</label>

            <textarea
              id="description"
              name="description"
              rows="8"
              value={formData.description}
              onChange={handleChange}
              required
            />
          </div>

          <div className="full-width">
            <label htmlFor="responsibilities">
              Responsibilities — one per line
            </label>

            <textarea
              id="responsibilities"
              name="responsibilities"
              rows="6"
              value={formData.responsibilities}
              onChange={handleChange}
            />
          </div>

          <div className="full-width">
            <label htmlFor="requirements">Requirements — one per line</label>

            <textarea
              id="requirements"
              name="requirements"
              rows="6"
              value={formData.requirements}
              onChange={handleChange}
            />
          </div>

          <div className="full-width">
            <label htmlFor="skills">Skills separated by commas</label>

            <input
              id="skills"
              name="skills"
              value={formData.skills}
              onChange={handleChange}
              placeholder="JavaScript, React, Node.js"
            />
          </div>
        </div>
      </section>

      <section className="form-section">
        <h2>Job classification</h2>

        <div className="form-grid">
          <div>
            <label htmlFor="location">Location</label>
            <input
              id="location"
              name="location"
              value={formData.location}
              onChange={handleChange}
              required
            />
          </div>

          <div>
            <label htmlFor="jobType">Job type</label>
            <select
              id="jobType"
              name="jobType"
              value={formData.jobType}
              onChange={handleChange}
            >
              <option value="Full-time">Full-time</option>
              <option value="Part-time">Part-time</option>
              <option value="Internship">Internship</option>
              <option value="Contract">Contract</option>
            </select>
          </div>

          <div>
            <label htmlFor="workplaceType">Workplace type</label>

            <select
              id="workplaceType"
              name="workplaceType"
              value={formData.workplaceType}
              onChange={handleChange}
            >
              <option value="Remote">Remote</option>
              <option value="Hybrid">Hybrid</option>
              <option value="On-site">On-site</option>
            </select>
          </div>

          <div>
            <label htmlFor="experienceLevel">Experience level</label>

            <select
              id="experienceLevel"
              name="experienceLevel"
              value={formData.experienceLevel}
              onChange={handleChange}
            >
              <option value="Fresher">Fresher</option>
              <option value="Entry Level">Entry Level</option>
              <option value="Mid Level">Mid Level</option>
              <option value="Senior Level">Senior Level</option>
              <option value="Lead">Lead</option>
            </select>
          </div>
        </div>
      </section>

      <section className="form-section">
        <h2>Salary and publishing</h2>

        <div className="form-grid">
          <div>
            <label htmlFor="salaryMin">Minimum annual salary</label>

            <input
              id="salaryMin"
              name="salaryMin"
              type="number"
              min="0"
              value={formData.salaryMin}
              onChange={handleChange}
            />
          </div>

          <div>
            <label htmlFor="salaryMax">Maximum annual salary</label>

            <input
              id="salaryMax"
              name="salaryMax"
              type="number"
              min="0"
              value={formData.salaryMax}
              onChange={handleChange}
            />
          </div>

          <div>
            <label htmlFor="applicationDeadline">Application deadline</label>

            <input
              id="applicationDeadline"
              name="applicationDeadline"
              type="date"
              value={formData.applicationDeadline}
              onChange={handleChange}
              required
            />
          </div>

          <div>
            <label htmlFor="status">Job status</label>

            <select
              id="status"
              name="status"
              value={formData.status}
              onChange={handleChange}
            >
              <option value="Draft">Draft</option>
              <option value="Open">Open</option>
              <option value="Closed">Closed</option>
            </select>
          </div>
        </div>
      </section>

      <button className="primary-button" type="submit" disabled={saving}>
        {saving ? "Saving job..." : submitLabel}
      </button>
    </form>
  );
};

export default JobForm;
