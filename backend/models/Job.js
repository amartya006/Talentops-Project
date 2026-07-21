import mongoose from "mongoose";

const jobSchema = new mongoose.Schema(
  {
    recruiter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "RecruiterProfile",
      required: true,
    },

    title: {
      type: String,
      required: [true, "Job title is required"],
      trim: true,
      minlength: [2, "Job title must contain at least 2 characters"],
      maxlength: [150, "Job title cannot exceed 150 characters"],
    },

    description: {
      type: String,
      required: [true, "Job description is required"],
      trim: true,
      minlength: [20, "Job description must contain at least 20 characters"],
      maxlength: [5000, "Job description cannot exceed 5000 characters"],
    },

    responsibilities: [
      {
        type: String,
        trim: true,
        maxlength: [500, "A responsibility cannot exceed 500 characters"],
      },
    ],

    requirements: [
      {
        type: String,
        trim: true,
        maxlength: [500, "A requirement cannot exceed 500 characters"],
      },
    ],

    skills: [
      {
        type: String,
        trim: true,
        maxlength: [50, "A skill cannot exceed 50 characters"],
      },
    ],

    location: {
      type: String,
      required: [true, "Job location is required"],
      trim: true,
      maxlength: [150, "Location cannot exceed 150 characters"],
    },

    jobType: {
      type: String,
      enum: ["Full-time", "Part-time", "Internship", "Contract"],
      required: [true, "Job type is required"],
    },

    workplaceType: {
      type: String,
      enum: ["Remote", "Hybrid", "On-site"],
      required: [true, "Workplace type is required"],
    },

    experienceLevel: {
      type: String,
      enum: ["Fresher", "Entry Level", "Mid Level", "Senior Level", "Lead"],
      required: [true, "Experience level is required"],
    },

    salaryMin: {
      type: Number,
      min: [0, "Minimum salary cannot be negative"],
      default: null,
    },

    salaryMax: {
      type: Number,
      min: [0, "Maximum salary cannot be negative"],
      default: null,
    },

    applicationDeadline: {
      type: Date,
      required: [true, "Application deadline is required"],
    },

    status: {
      type: String,
      enum: ["Draft", "Open", "Closed"],
      default: "Draft",
      index: true,
    },

    totalApplications: {
      type: Number,
      default: 0,
      min: 0,
    },

    isDeleted: {
      type: Boolean,
      default: false,
      index: true,
    },

    deletedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

jobSchema.path("salaryMax").validate(function (salaryMax) {
  if (
    salaryMax === null ||
    salaryMax === undefined ||
    this.salaryMin === null ||
    this.salaryMin === undefined
  ) {
    return true;
  }

  return salaryMax >= this.salaryMin;
}, "Maximum salary must be greater than or equal to minimum salary");

jobSchema.index({
  recruiter: 1,
  createdAt: -1,
});

jobSchema.index({
  status: 1,
  isDeleted: 1,
  createdAt: -1,
});

const Job = mongoose.model("Job", jobSchema);

export default Job;
