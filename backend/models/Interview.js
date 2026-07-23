import mongoose from "mongoose";

export const interviewStatuses = [
  "Scheduled",
  "Completed",
  "Cancelled",
  "No Show",
];

export const interviewTypes = [
  "Phone",
  "Video",
  "In-person",
  "Technical",
  "HR",
  "Managerial",
];

const interviewerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Interviewer name is required"],
      trim: true,
      maxlength: [100, "Interviewer name cannot exceed 100 characters"],
    },

    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: "",
    },

    designation: {
      type: String,
      trim: true,
      maxlength: [100, "Interviewer designation cannot exceed 100 characters"],
      default: "",
    },
  },
  {
    _id: false,
  },
);

const scheduleHistorySchema = new mongoose.Schema(
  {
    action: {
      type: String,
      enum: ["Scheduled", "Rescheduled", "Status Changed"],
      required: true,
    },

    status: {
      type: String,
      enum: interviewStatuses,
      required: true,
    },

    scheduledAt: {
      type: Date,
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
      maxlength: [500, "Schedule history note cannot exceed 500 characters"],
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

const interviewSchema = new mongoose.Schema(
  {
    application: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Application",
      required: true,
      index: true,
    },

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

    recruiter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    roundName: {
      type: String,
      required: [true, "Interview round name is required"],
      trim: true,
      maxlength: [100, "Round name cannot exceed 100 characters"],
    },

    interviewType: {
      type: String,
      enum: interviewTypes,
      required: [true, "Interview type is required"],
    },

    scheduledAt: {
      type: Date,
      required: [true, "Interview date and time are required"],
      index: true,
    },

    durationMinutes: {
      type: Number,
      required: [true, "Interview duration is required"],
      min: [15, "Interview duration must be at least 15 minutes"],
      max: [480, "Interview duration cannot exceed 8 hours"],
    },

    timezone: {
      type: String,
      trim: true,
      default: "UTC",
    },

    meetingLink: {
      type: String,
      trim: true,
      default: "",
    },

    location: {
      type: String,
      trim: true,
      maxlength: [250, "Interview location cannot exceed 250 characters"],
      default: "",
    },

    interviewers: {
      type: [interviewerSchema],
      default: [],
    },

    status: {
      type: String,
      enum: interviewStatuses,
      default: "Scheduled",
      index: true,
    },

    notes: {
      type: String,
      trim: true,
      maxlength: [1000, "Interview notes cannot exceed 1000 characters"],
      default: "",
    },

    scheduleHistory: {
      type: [scheduleHistorySchema],
      default: [],
    },

    completedAt: {
      type: Date,
      default: null,
    },

    cancelledAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

interviewSchema.index({
  candidate: 1,
  scheduledAt: 1,
});

interviewSchema.index({
  recruiter: 1,
  scheduledAt: 1,
});

interviewSchema.index({
  application: 1,
  scheduledAt: 1,
});

const Interview = mongoose.model("Interview", interviewSchema);

export default Interview;
