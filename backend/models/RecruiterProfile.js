import mongoose from "mongoose";

const recruiterProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },

    designation: {
      type: String,
      trim: true,
      maxlength: [100, "Designation cannot exceed 100 characters"],
      default: "",
    },

    companyName: {
      type: String,
      trim: true,
      maxlength: [150, "Company name cannot exceed 150 characters"],
      default: "",
    },

    companyWebsite: {
      type: String,
      trim: true,
      default: "",
    },

    companyDescription: {
      type: String,
      trim: true,
      maxlength: [3000, "Company description cannot exceed 3000 characters"],
      default: "",
    },

    companyLogo: {
      type: String,
      trim: true,
      default: "",
    },

    location: {
      type: String,
      trim: true,
      maxlength: [100, "Location cannot exceed 100 characters"],
      default: "",
    },
  },
  {
    timestamps: true,
  },
);

const RecruiterProfile = mongoose.model(
  "RecruiterProfile",
  recruiterProfileSchema,
);

export default RecruiterProfile;
