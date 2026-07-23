import { useEffect, useState } from "react";

const FeedbackForm = ({ initialData, onSubmit, saving, errorMessage }) => {
  const [formData, setFormData] = useState({
    technicalRating: "",
    communicationRating: "",
    problemSolvingRating: "",
    roleFitRating: "",
    strengths: "",
    concerns: "",
    recommendation: "Hold",
    comments: "",
  });

  useEffect(() => {
    if (!initialData) {
      return;
    }

    setFormData({
      technicalRating: initialData.technicalRating ?? "",

      communicationRating: initialData.communicationRating ?? "",

      problemSolvingRating: initialData.problemSolvingRating ?? "",

      roleFitRating: initialData.roleFitRating ?? "",

      strengths: initialData.strengths || "",
      concerns: initialData.concerns || "",

      recommendation: initialData.recommendation || "Hold",

      comments: initialData.comments || "",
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
      ...formData,

      technicalRating:
        formData.technicalRating === ""
          ? null
          : Number(formData.technicalRating),

      communicationRating:
        formData.communicationRating === ""
          ? null
          : Number(formData.communicationRating),

      problemSolvingRating:
        formData.problemSolvingRating === ""
          ? null
          : Number(formData.problemSolvingRating),

      roleFitRating:
        formData.roleFitRating === "" ? null : Number(formData.roleFitRating),
    };

    await onSubmit(requestData);
  };

  return (
    <form className="profile-form" onSubmit={handleSubmit}>
      {errorMessage && <p className="error-message">{errorMessage}</p>}

      <section className="form-section">
        <h2>Interview ratings</h2>

        <div className="form-grid">
          {[
            ["technicalRating", "Technical knowledge"],
            ["communicationRating", "Communication"],
            ["problemSolvingRating", "Problem solving"],
            ["roleFitRating", "Role fit"],
          ].map(([name, label]) => (
            <div key={name}>
              <label htmlFor={name}>{label}</label>

              <select
                id={name}
                name={name}
                value={formData[name]}
                onChange={handleChange}
              >
                <option value="">Not rated</option>

                <option value="1">1 — Poor</option>

                <option value="2">2 — Below average</option>

                <option value="3">3 — Average</option>

                <option value="4">4 — Good</option>

                <option value="5">5 — Excellent</option>
              </select>
            </div>
          ))}
        </div>
      </section>

      <section className="form-section">
        <h2>Written feedback</h2>

        <label htmlFor="strengths">Strengths</label>

        <textarea
          id="strengths"
          name="strengths"
          rows="5"
          value={formData.strengths}
          onChange={handleChange}
        />

        <label htmlFor="concerns">Concerns or development areas</label>

        <textarea
          id="concerns"
          name="concerns"
          rows="5"
          value={formData.concerns}
          onChange={handleChange}
        />

        <label htmlFor="recommendation">Recommendation</label>

        <select
          id="recommendation"
          name="recommendation"
          value={formData.recommendation}
          onChange={handleChange}
          required
        >
          <option value="Strong Hire">Strong Hire</option>

          <option value="Hire">Hire</option>
          <option value="Hold">Hold</option>

          <option value="No Hire">No Hire</option>

          <option value="Strong No Hire">Strong No Hire</option>
        </select>

        <label htmlFor="comments">Additional comments</label>

        <textarea
          id="comments"
          name="comments"
          rows="6"
          value={formData.comments}
          onChange={handleChange}
        />
      </section>

      <button className="primary-button" type="submit" disabled={saving}>
        {saving ? "Saving feedback..." : "Save feedback"}
      </button>
    </form>
  );
};

export default FeedbackForm;
