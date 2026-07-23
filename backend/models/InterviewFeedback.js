import mongoose from "mongoose";

const interviewFeedbackSchema = new mongoose.Schema(
  {
    interview: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Interview",
      required: true,
      index: true,
    },

    application: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Application",
      required: true,
      index: true,
    },

    evaluator: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    technicalRating: {
      type: Number,
      min: [1, "Technical rating must be at least 1"],
      max: [5, "Technical rating cannot exceed 5"],
      default: null,
    },

    communicationRating: {
      type: Number,
      min: [1, "Communication rating must be at least 1"],
      max: [5, "Communication rating cannot exceed 5"],
      default: null,
    },

    problemSolvingRating: {
      type: Number,
      min: [1, "Problem-solving rating must be at least 1"],
      max: [5, "Problem-solving rating cannot exceed 5"],
      default: null,
    },

    roleFitRating: {
      type: Number,
      min: [1, "Role-fit rating must be at least 1"],
      max: [5, "Role-fit rating cannot exceed 5"],
      default: null,
    },

    strengths: {
      type: String,
      trim: true,
      maxlength: [2000, "Strengths cannot exceed 2000 characters"],
      default: "",
    },

    concerns: {
      type: String,
      trim: true,
      maxlength: [2000, "Concerns cannot exceed 2000 characters"],
      default: "",
    },

    recommendation: {
      type: String,
      enum: ["Strong Hire", "Hire", "Hold", "No Hire", "Strong No Hire"],
      required: [true, "Recommendation is required"],
    },

    comments: {
      type: String,
      trim: true,
      maxlength: [3000, "Feedback comments cannot exceed 3000 characters"],
      default: "",
    },

    submittedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  },
);

/*
 * One evaluator can submit only one feedback
 * document for the same interview.
 */
interviewFeedbackSchema.index(
  {
    interview: 1,
    evaluator: 1,
  },
  {
    unique: true,
  },
);

const InterviewFeedback = mongoose.model(
  "InterviewFeedback",
  interviewFeedbackSchema,
);

export default InterviewFeedback;
