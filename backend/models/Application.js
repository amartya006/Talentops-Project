import mongoose from "mongoose";

const applicationStatuses = [
  "Applied",
  "Under Review",
  "Shortlisted",
  "Interview Scheduled",
  "Selected",
  "Rejected",
  "Withdrawn",
];

const resumeSnapshotSchema = new mongoose.Schema(
  {
    originalName: {
      type: String,
      required: true,
      trim: true,
    },

    fileName: {
      type: String,
      required: true,
      trim: true,
    },

    url: {
      type: String,
      required: true,
      trim: true,
    },

    submittedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    _id: false,
  },
);

const statusHistorySchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: applicationStatuses,
      required: true,
    },

    changedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    note: {
      type: String,
      trim: true,
      maxlength: [500, "Status history note cannot exceed 500 characters"],
      default: "",
    },

    changedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    _id: true,
  },
);

const applicationSchema = new mongoose.Schema(
  {
    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Job",
      required: true,
      index: true,
    },

    candidate: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    candidateProfile: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CandidateProfile",
      required: true,
    },

    recruiter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    resume: {
      type: resumeSnapshotSchema,
      required: true,
    },

    coverLetter: {
      type: String,
      trim: true,
      maxlength: [3000, "Cover letter cannot exceed 3000 characters"],
      default: "",
    },

    status: {
      type: String,
      enum: applicationStatuses,
      default: "Applied",
      index: true,
    },

    statusHistory: {
      type: [statusHistorySchema],
      default: [],
    },

    appliedAt: {
      type: Date,
      default: Date.now,
      index: true,
    },

    withdrawnAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

/*
 * Prevents the same candidate from applying to
 * the same job more than once.
 */
applicationSchema.index(
  {
    job: 1,
    candidate: 1,
  },
  {
    unique: true,
  },
);

applicationSchema.index({
  candidate: 1,
  appliedAt: -1,
});

applicationSchema.index({
  recruiter: 1,
  status: 1,
  appliedAt: -1,
});

applicationSchema.index({
  job: 1,
  appliedAt: -1,
});

const Application = mongoose.model("Application", applicationSchema);

export default Application;
