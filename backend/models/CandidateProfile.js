import mongoose from "mongoose";

const experienceSchema = new mongoose.Schema(
  {
    company: {
      type: String,
      required: [true, "Company name is required"],
      trim: true,
      maxlength: [100, "Company name cannot exceed 100 characters"],
    },

    title: {
      type: String,
      required: [true, "Job title is required"],
      trim: true,
      maxlength: [100, "Job title cannot exceed 100 characters"],
    },

    startDate: {
      type: Date,
    },

    endDate: {
      type: Date,
    },

    isCurrent: {
      type: Boolean,
      default: false,
    },

    description: {
      type: String,
      trim: true,
      maxlength: [1000, "Experience description cannot exceed 1000 characters"],
    },
  },
  {
    timestamps: true,
  },
);

const educationSchema = new mongoose.Schema(
  {
    institution: {
      type: String,
      required: [true, "Institution name is required"],
      trim: true,
      maxlength: [150, "Institution name cannot exceed 150 characters"],
    },

    degree: {
      type: String,
      required: [true, "Degree is required"],
      trim: true,
      maxlength: [100, "Degree cannot exceed 100 characters"],
    },

    fieldOfStudy: {
      type: String,
      trim: true,
      maxlength: [100, "Field of study cannot exceed 100 characters"],
    },

    startYear: {
      type: Number,
      min: [1950, "Start year is invalid"],
      max: [2100, "Start year is invalid"],
    },

    endYear: {
      type: Number,
      min: [1950, "End year is invalid"],
      max: [2100, "End year is invalid"],
    },
  },
  {
    timestamps: true,
  },
);

const resumeSchema = new mongoose.Schema(
  {
    originalName: {
      type: String,
      trim: true,
    },

    fileName: {
      type: String,
      trim: true,
    },

    url: {
      type: String,
      trim: true,
    },

    uploadedAt: {
      type: Date,
    },
  },
  {
    _id: false,
  },
);

const candidateProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },

    headline: {
      type: String,
      trim: true,
      maxlength: [150, "Headline cannot exceed 150 characters"],
      default: "",
    },

    bio: {
      type: String,
      trim: true,
      maxlength: [2000, "Bio cannot exceed 2000 characters"],
      default: "",
    },

    skills: [
      {
        type: String,
        trim: true,
        maxlength: [50, "A skill cannot exceed 50 characters"],
      },
    ],

    experience: {
      type: [experienceSchema],
      default: [],
    },

    education: {
      type: [educationSchema],
      default: [],
    },

    location: {
      type: String,
      trim: true,
      maxlength: [100, "Location cannot exceed 100 characters"],
      default: "",
    },

    resume: {
      type: resumeSchema,
      default: undefined,
    },

    portfolioUrl: {
      type: String,
      trim: true,
      default: "",
    },

    linkedinUrl: {
      type: String,
      trim: true,
      default: "",
    },

    githubUrl: {
      type: String,
      trim: true,
      default: "",
    },
  },
  {
    timestamps: true,
  },
);

const CandidateProfile = mongoose.model(
  "CandidateProfile",
  candidateProfileSchema,
);

export default CandidateProfile;
