import fs from "fs/promises";
import path from "path";

import CandidateProfile from "../models/CandidateProfile.js";
import RecruiterProfile from "../models/RecruiterProfile.js";
import { resumeUploadDirectory } from "../middleware/uploadMiddleware.js";

const hasOwnField = (object, field) => {
  return Object.prototype.hasOwnProperty.call(object, field);
};

const createBadRequestError = (message) => {
  const error = new Error(message);
  error.statusCode = 400;

  return error;
};

const formatPublicUser = (user) => {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    phone: user.phone,
    profileImage: user.profileImage,
    isActive: user.isActive,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
};

/**
 * Parses an array sent either as JSON or multipart form data.
 */
const parseArrayField = (value, fieldName) => {
  if (value === undefined) {
    return undefined;
  }

  if (Array.isArray(value)) {
    return value;
  }

  try {
    const parsedValue = JSON.parse(value);

    if (!Array.isArray(parsedValue)) {
      throw new Error();
    }

    return parsedValue;
  } catch {
    throw createBadRequestError(`${fieldName} must be a valid array`);
  }
};

const normalizeSkills = (skills) => {
  if (!skills) {
    return [];
  }

  const normalizedSkills = skills
    .map((skill) => String(skill).trim())
    .filter(Boolean);

  return [...new Set(normalizedSkills)];
};

const normalizeExperience = (experience) => {
  if (!experience) {
    return [];
  }

  return experience.map((item) => ({
    company: String(item.company || "").trim(),
    title: String(item.title || "").trim(),

    startDate: item.startDate || undefined,

    endDate: item.isCurrent ? undefined : item.endDate || undefined,

    isCurrent: Boolean(item.isCurrent),

    description: String(item.description || "").trim(),
  }));
};

const normalizeEducation = (education) => {
  if (!education) {
    return [];
  }

  return education.map((item) => ({
    institution: String(item.institution || "").trim(),
    degree: String(item.degree || "").trim(),
    fieldOfStudy: String(item.fieldOfStudy || "").trim(),

    startYear: item.startYear ? Number(item.startYear) : undefined,

    endYear: item.endYear ? Number(item.endYear) : undefined,
  }));
};

const calculateCandidateCompletion = (profile) => {
  if (!profile) {
    return 0;
  }

  const completedFields = [
    Boolean(profile.headline),
    Boolean(profile.bio),
    Boolean(profile.location),
    Boolean(profile.skills?.length),
    Boolean(profile.experience?.length),
    Boolean(profile.education?.length),
    Boolean(profile.resume?.url),
    Boolean(profile.linkedinUrl || profile.githubUrl || profile.portfolioUrl),
  ];

  const completedCount = completedFields.filter(Boolean).length;

  return Math.round((completedCount / completedFields.length) * 100);
};

const calculateRecruiterCompletion = (profile) => {
  if (!profile) {
    return 0;
  }

  const completedFields = [
    Boolean(profile.designation),
    Boolean(profile.companyName),
    Boolean(profile.companyWebsite),
    Boolean(profile.companyDescription),
    Boolean(profile.companyLogo),
    Boolean(profile.location),
  ];

  const completedCount = completedFields.filter(Boolean).length;

  return Math.round((completedCount / completedFields.length) * 100);
};

const removeResumeFile = async (fileName) => {
  if (!fileName) {
    return;
  }

  const filePath = path.join(resumeUploadDirectory, fileName);

  try {
    await fs.unlink(filePath);
  } catch (error) {
    if (error.code !== "ENOENT") {
      console.error(`Unable to delete resume ${fileName}:`, error);
    }
  }
};

const cleanupNewlyUploadedResume = async (req) => {
  if (req.file?.filename) {
    await removeResumeFile(req.file.filename);
  }
};

const updateBasicUserDetails = async (user, requestBody) => {
  if (hasOwnField(requestBody, "name")) {
    const normalizedName = String(requestBody.name || "").trim();

    if (normalizedName.length < 2) {
      throw createBadRequestError("Name must contain at least 2 characters");
    }

    user.name = normalizedName;
  }

  if (hasOwnField(requestBody, "phone")) {
    user.phone = String(requestBody.phone || "").trim();
  }

  await user.save();
};

const buildCandidateResponse = (profile) => {
  const profileObject = profile.toObject();

  const populatedUser = profileObject.user;

  delete profileObject.user;

  return {
    user: populatedUser,
    profile: profileObject,
    profileCompletion: calculateCandidateCompletion(profileObject),
  };
};

const buildRecruiterResponse = (profile) => {
  const profileObject = profile.toObject();

  const populatedUser = profileObject.user;

  delete profileObject.user;

  return {
    user: populatedUser,
    profile: profileObject,
    profileCompletion: calculateRecruiterCompletion(profileObject),
  };
};

/**
 * Returns the authenticated candidate or recruiter profile.
 *
 * GET /api/profile/me
 */
export const getMyProfile = async (req, res) => {
  try {
    let profile;

    if (req.user.role === "candidate") {
      profile = await CandidateProfile.findOne({
        user: req.user._id,
      }).populate(
        "user",
        "name email role phone profileImage isActive createdAt updatedAt",
      );

      if (!profile) {
        return res.status(200).json({
          success: true,
          user: formatPublicUser(req.user),
          profile: null,
          profileCompletion: 0,
        });
      }

      return res.status(200).json({
        success: true,
        ...buildCandidateResponse(profile),
      });
    }

    profile = await RecruiterProfile.findOne({
      user: req.user._id,
    }).populate(
      "user",
      "name email role phone profileImage isActive createdAt updatedAt",
    );

    if (!profile) {
      return res.status(200).json({
        success: true,
        user: formatPublicUser(req.user),
        profile: null,
        profileCompletion: 0,
      });
    }

    return res.status(200).json({
      success: true,
      ...buildRecruiterResponse(profile),
    });
  } catch (error) {
    console.error("Get profile error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve profile",
    });
  }
};

/**
 * Creates or updates the authenticated candidate profile.
 *
 * PUT /api/profile/candidate
 */
export const updateCandidateProfile = async (req, res) => {
  let previousResumeFileName = "";

  try {
    let profile = await CandidateProfile.findOne({
      user: req.user._id,
    });

    if (!profile) {
      profile = new CandidateProfile({
        user: req.user._id,
      });
    }

    previousResumeFileName = profile.resume?.fileName || "";

    await updateBasicUserDetails(req.user, req.body);

    const textFields = [
      "headline",
      "bio",
      "location",
      "portfolioUrl",
      "linkedinUrl",
      "githubUrl",
    ];

    textFields.forEach((field) => {
      if (hasOwnField(req.body, field)) {
        profile[field] = String(req.body[field] || "").trim();
      }
    });

    const parsedSkills = parseArrayField(req.body.skills, "Skills");

    const parsedExperience = parseArrayField(req.body.experience, "Experience");

    const parsedEducation = parseArrayField(req.body.education, "Education");

    if (parsedSkills !== undefined) {
      profile.skills = normalizeSkills(parsedSkills);
    }

    if (parsedExperience !== undefined) {
      profile.experience = normalizeExperience(parsedExperience);
    }

    if (parsedEducation !== undefined) {
      profile.education = normalizeEducation(parsedEducation);
    }

    if (req.file) {
      profile.resume = {
        originalName: req.file.originalname,
        fileName: req.file.filename,
        url: `/uploads/resumes/${req.file.filename}`,
        uploadedAt: new Date(),
      };
    }

    await profile.save();

    await profile.populate(
      "user",
      "name email role phone profileImage isActive createdAt updatedAt",
    );

    if (
      req.file &&
      previousResumeFileName &&
      previousResumeFileName !== req.file.filename
    ) {
      await removeResumeFile(previousResumeFileName);
    }

    return res.status(200).json({
      success: true,
      message: "Candidate profile updated successfully",
      ...buildCandidateResponse(profile),
    });
  } catch (error) {
    await cleanupNewlyUploadedResume(req);

    console.error("Update candidate profile error:", error);

    if (error.name === "ValidationError") {
      const validationMessage = Object.values(error.errors)[0]?.message;

      return res.status(400).json({
        success: false,
        message: validationMessage || "Candidate profile data is invalid",
      });
    }

    return res.status(error.statusCode || 500).json({
      success: false,
      message:
        error.statusCode === 400
          ? error.message
          : "Unable to update candidate profile",
    });
  }
};

/**
 * Creates or updates the authenticated recruiter profile.
 *
 * PUT /api/profile/recruiter
 */
export const updateRecruiterProfile = async (req, res) => {
  try {
    let profile = await RecruiterProfile.findOne({
      user: req.user._id,
    });

    if (!profile) {
      profile = new RecruiterProfile({
        user: req.user._id,
      });
    }

    await updateBasicUserDetails(req.user, req.body);

    const recruiterFields = [
      "designation",
      "companyName",
      "companyWebsite",
      "companyDescription",
      "companyLogo",
      "location",
    ];

    recruiterFields.forEach((field) => {
      if (hasOwnField(req.body, field)) {
        profile[field] = String(req.body[field] || "").trim();
      }
    });

    await profile.save();

    await profile.populate(
      "user",
      "name email role phone profileImage isActive createdAt updatedAt",
    );

    return res.status(200).json({
      success: true,
      message: "Recruiter profile updated successfully",
      ...buildRecruiterResponse(profile),
    });
  } catch (error) {
    console.error("Update recruiter profile error:", error);

    if (error.name === "ValidationError") {
      const validationMessage = Object.values(error.errors)[0]?.message;

      return res.status(400).json({
        success: false,
        message: validationMessage || "Recruiter profile data is invalid",
      });
    }

    return res.status(error.statusCode || 500).json({
      success: false,
      message:
        error.statusCode === 400
          ? error.message
          : "Unable to update recruiter profile",
    });
  }
};
