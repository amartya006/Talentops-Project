import { useEffect, useState } from "react";

const createEmptyInterviewer = () => ({
  name: "",
  email: "",
  designation: "",
});

const formatDateTimeForInput = (value) => {
  if (!value) {
    return "";
  }

  const date = new Date(value);
  const timezoneOffset = date.getTimezoneOffset() * 60 * 1000;

  return new Date(date.getTime() - timezoneOffset).toISOString().slice(0, 16);
};

const InterviewForm = ({
  initialData,
  onSubmit,
  saving,
  submitLabel,
  errorMessage,
}) => {
  const [formData, setFormData] = useState({
    roundName: "",
    interviewType: "Video",
    scheduledAt: "",
    durationMinutes: 60,

    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",

    meetingLink: "",
    location: "",
    notes: "",
    interviewers: [createEmptyInterviewer()],
  });

  useEffect(() => {
    if (!initialData) {
      return;
    }

    setFormData({
      roundName: initialData.roundName || "",
      interviewType: initialData.interviewType || "Video",

      scheduledAt: formatDateTimeForInput(initialData.scheduledAt),

      durationMinutes: initialData.durationMinutes || 60,

      timezone:
        initialData.timezone ||
        Intl.DateTimeFormat().resolvedOptions().timeZone ||
        "UTC",

      meetingLink: initialData.meetingLink || "",

      location: initialData.location || "",
      notes: initialData.notes || "",

      interviewers: initialData.interviewers?.length
        ? initialData.interviewers
        : [createEmptyInterviewer()],
    });
  }, [initialData]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((currentData) => ({
      ...currentData,
      [name]: value,
    }));
  };

  const handleInterviewerChange = (index, field, value) => {
    setFormData((currentData) => {
      const interviewers = [...currentData.interviewers];

      interviewers[index] = {
        ...interviewers[index],
        [field]: value,
      };

      return {
        ...currentData,
        interviewers,
      };
    });
  };

  const addInterviewer = () => {
    setFormData((currentData) => ({
      ...currentData,
      interviewers: [...currentData.interviewers, createEmptyInterviewer()],
    }));
  };

  const removeInterviewer = (index) => {
    setFormData((currentData) => ({
      ...currentData,

      interviewers:
        currentData.interviewers.length === 1
          ? [createEmptyInterviewer()]
          : currentData.interviewers.filter(
              (_, itemIndex) => itemIndex !== index,
            ),
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const requestData = {
      ...formData,

      durationMinutes: Number(formData.durationMinutes),

      scheduledAt: new Date(formData.scheduledAt).toISOString(),

      interviewers: formData.interviewers.filter((interviewer) =>
        interviewer.name.trim(),
      ),
    };

    await onSubmit(requestData);
  };

  return (
    <form className="profile-form" onSubmit={handleSubmit}>
      {errorMessage && <p className="error-message">{errorMessage}</p>}

      <section className="form-section">
        <h2>Interview information</h2>

        <div className="form-grid">
          <div>
            <label htmlFor="roundName">Round name</label>

            <input
              id="roundName"
              name="roundName"
              value={formData.roundName}
              onChange={handleChange}
              placeholder="Technical Round 1"
              required
            />
          </div>

          <div>
            <label htmlFor="interviewType">Interview type</label>

            <select
              id="interviewType"
              name="interviewType"
              value={formData.interviewType}
              onChange={handleChange}
            >
              <option value="Phone">Phone</option>
              <option value="Video">Video</option>
              <option value="In-person">In-person</option>
              <option value="Technical">Technical</option>
              <option value="HR">HR</option>
              <option value="Managerial">Managerial</option>
            </select>
          </div>

          <div>
            <label htmlFor="scheduledAt">Date and time</label>

            <input
              id="scheduledAt"
              name="scheduledAt"
              type="datetime-local"
              value={formData.scheduledAt}
              onChange={handleChange}
              required
            />
          </div>

          <div>
            <label htmlFor="durationMinutes">Duration in minutes</label>

            <input
              id="durationMinutes"
              name="durationMinutes"
              type="number"
              min="15"
              max="480"
              value={formData.durationMinutes}
              onChange={handleChange}
              required
            />
          </div>

          <div>
            <label htmlFor="meetingLink">Meeting link</label>

            <input
              id="meetingLink"
              name="meetingLink"
              type="url"
              value={formData.meetingLink}
              onChange={handleChange}
            />
          </div>

          <div>
            <label htmlFor="location">Physical location</label>

            <input
              id="location"
              name="location"
              value={formData.location}
              onChange={handleChange}
            />
          </div>

          <div className="full-width">
            <label htmlFor="notes">Preparation notes</label>

            <textarea
              id="notes"
              name="notes"
              rows="4"
              value={formData.notes}
              onChange={handleChange}
            />
          </div>
        </div>
      </section>

      <section className="form-section">
        <div className="section-heading">
          <h2>Interview panel</h2>

          <button
            className="secondary-button"
            type="button"
            onClick={addInterviewer}
          >
            Add interviewer
          </button>
        </div>

        {formData.interviewers.map((interviewer, index) => (
          <div className="repeatable-card" key={`interviewer-${index}`}>
            <div className="form-grid">
              <div>
                <label>Name</label>

                <input
                  value={interviewer.name}
                  onChange={(event) =>
                    handleInterviewerChange(index, "name", event.target.value)
                  }
                />
              </div>

              <div>
                <label>Email</label>

                <input
                  type="email"
                  value={interviewer.email}
                  onChange={(event) =>
                    handleInterviewerChange(index, "email", event.target.value)
                  }
                />
              </div>

              <div>
                <label>Designation</label>

                <input
                  value={interviewer.designation}
                  onChange={(event) =>
                    handleInterviewerChange(
                      index,
                      "designation",
                      event.target.value,
                    )
                  }
                />
              </div>
            </div>

            <button
              className="danger-button"
              type="button"
              onClick={() => removeInterviewer(index)}
            >
              Remove
            </button>
          </div>
        ))}
      </section>

      <button className="primary-button" type="submit" disabled={saving}>
        {saving ? "Saving interview..." : submitLabel}
      </button>
    </form>
  );
};

export default InterviewForm;
