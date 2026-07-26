import fs from "fs";
import fsPromises from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

import Application from "../models/Application.js";
import CandidateProfile from "../models/CandidateProfile.js";
import Job from "../models/Job.js";
import { resumeUploadDirectory } from "../middleware/uploadMiddleware.js";
import { createNotification } from "../services/notificationService.js";

const currentFilePath = fileURLToPath(import.meta.url);
const currentDirectory = path.dirname(currentFilePath);

const applicationResumeDirectory = path.resolve(
  currentDirectory,
  "../uploads/application-resumes",
);

fs.mkdirSync(applicationResumeDirectory, {
  recursive: true,
});

const recruiterStatuses = [
  "Under Review",
  "Shortlisted",
  "Selected",
  "Rejected",
];

const createRequestError = (message, statusCode = 400) => {
  const error = new Error(message);
  error.statusCode = statusCode;

  return error;
};

const parsePagination = (query) => {
  const page = Math.max(Number.parseInt(query.page, 10) || 1, 1);

  const limit = Math.min(
    Math.max(Number.parseInt(query.limit, 10) || 10, 1),
    50,
  );

  return {
    page,
    limit,
    skip: (page - 1) * limit,
  };
};

const buildPagination = ({ page, limit, totalItems }) => {
  const totalPages = Math.max(Math.ceil(totalItems / limit), 1);

  return {
    currentPage: page,
    totalPages,
    totalItems,
    pageSize: limit,
    hasNextPage: page < totalPages,
    hasPreviousPage: page > 1,
  };
};

const populateApplication = async (application) => {
  await application.populate([
    {
      path: "job",
      select:
        "title location jobType workplaceType experienceLevel status applicationDeadline totalApplications company",
      populate: {
        path: "company",
        select: "companyName companyLogo companyWebsite location",
      },
    },
    {
      path: "candidate",
      select: "name email phone profileImage role",
    },
    {
      path: "candidateProfile",
      select: "headline skills location linkedinUrl githubUrl portfolioUrl",
    },
    {
      path: "recruiter",
      select: "name email role",
    },
    {
      path: "statusHistory.changedBy",
      select: "name role",
    },
  ]);

  return application;
};

const removeApplicationResume = async (fileName) => {
  if (!fileName) {
    return;
  }

  const safeFileName = path.basename(fileName);

  try {
    await fsPromises.unlink(
      path.join(applicationResumeDirectory, safeFileName),
    );
  } catch (error) {
    if (error.code !== "ENOENT") {
      console.error(
        `Unable to remove application resume ${safeFileName}:`,
        error,
      );
    }
  }
};

const copyCandidateResume = async (candidateProfile, candidateId, jobId) => {
  const sourceFileName = candidateProfile.resume?.fileName;

  if (!sourceFileName) {
    throw createRequestError(
      "Upload a resume in your candidate profile before applying",
    );
  }

  const safeSourceFileName = path.basename(sourceFileName);

  const sourcePath = path.join(resumeUploadDirectory, safeSourceFileName);

  try {
    await fsPromises.access(sourcePath);
  } catch {
    throw createRequestError(
      "Your profile resume file is missing. Upload it again before applying",
    );
  }

  const destinationFileName =
    ["application", candidateId.toString(), jobId.toString(), Date.now()].join(
      "-",
    ) + ".pdf";

  const destinationPath = path.join(
    applicationResumeDirectory,
    destinationFileName,
  );

  await fsPromises.copyFile(sourcePath, destinationPath);

  return {
    originalName: candidateProfile.resume.originalName || safeSourceFileName,

    fileName: destinationFileName,

    url: `/uploads/application-resumes/${destinationFileName}`,

    submittedAt: new Date(),
  };
};

const handleApplicationError = (error, res, fallbackMessage) => {
  console.error(fallbackMessage, error);

  if (error.code === 11000) {
    return res.status(409).json({
      success: false,
      message: "You have already applied for this job",
    });
  }

  if (error.name === "ValidationError") {
    const validationMessage = Object.values(error.errors)[0]?.message;

    return res.status(400).json({
      success: false,
      message: validationMessage || "Application information is invalid",
    });
  }

  if (error.name === "CastError") {
    return res.status(400).json({
      success: false,
      message: "Invalid application or job ID",
    });
  }

  return res.status(error.statusCode || 500).json({
    success: false,
    message: error.statusCode ? error.message : fallbackMessage,
  });
};

/**
 * Submits a candidate application.
 *
 * POST /api/applications/jobs/:jobId/apply
 */
export const applyToJob = async (req, res) => {
  let resumeSnapshot = null;
  let createdApplication = null;
  let applicationCommitted = false;

  try {
    const { jobId } = req.params;

    const candidateProfile = await CandidateProfile.findOne({
      user: req.user._id,
    });

    if (!candidateProfile) {
      throw createRequestError(
        "Complete your candidate profile before applying",
      );
    }

    if (!candidateProfile.resume?.fileName) {
      throw createRequestError("Upload a resume before applying");
    }

    const job = await Job.findOne({
      _id: jobId,
      status: "Open",
      isDeleted: false,
      applicationDeadline: {
        $gte: new Date(),
      },
    });

    if (!job) {
      throw createRequestError("This job is not accepting applications", 404);
    }

    const existingApplication = await Application.findOne({
      job: job._id,
      candidate: req.user._id,
    });

    if (existingApplication) {
      throw createRequestError("You have already applied for this job", 409);
    }

    resumeSnapshot = await copyCandidateResume(
      candidateProfile,
      req.user._id,
      job._id,
    );

    createdApplication = await Application.create({
      job: job._id,
      candidate: req.user._id,
      candidateProfile: candidateProfile._id,
      recruiter: job.recruiter,
      resume: resumeSnapshot,

      coverLetter: String(req.body.coverLetter || "").trim(),

      status: "Applied",

      statusHistory: [
        {
          status: "Applied",
          changedBy: req.user._id,
          note: "Application submitted",
          changedAt: new Date(),
        },
      ],
    });

    /*
     * Rechecks job availability while incrementing
     * the application count.
     */
    const updatedJob = await Job.findOneAndUpdate(
      {
        _id: job._id,
        status: "Open",
        isDeleted: false,
        applicationDeadline: {
          $gte: new Date(),
        },
      },
      {
        $inc: {
          totalApplications: 1,
        },
      },
      {
        new: true,
      },
    );

    if (!updatedJob) {
      throw createRequestError(
        "This job stopped accepting applications before your submission completed",
      );
    }

    applicationCommitted = true;

    await populateApplication(createdApplication);

    await createNotification({
      recipient: job.recruiter,
      sender: req.user._id,

      type: "APPLICATION_SUBMITTED",

      title: "New job application",

      message: `${req.user.name || "A candidate"} applied for ${job.title}.`,

      relatedJob: job._id,

      relatedApplication: createdApplication._id,

      actionUrl: `/applications/${createdApplication._id}`,
    });

    return res.status(201).json({
      success: true,
      message: "Application submitted successfully",
      application: createdApplication,
    });
  } catch (error) {
    /*
     * Roll back the application and copied resume
     * if the Job count was not successfully updated.
     */
    if (!applicationCommitted) {
      if (createdApplication?._id) {
        try {
          await Application.findByIdAndDelete(createdApplication._id);
        } catch (rollbackError) {
          console.error("Application rollback failed:", rollbackError);
        }
      }

      if (resumeSnapshot?.fileName) {
        await removeApplicationResume(resumeSnapshot.fileName);
      }
    }

    return handleApplicationError(error, res, "Unable to submit application");
  }
};

/**
 * Returns applications belonging to the candidate.
 *
 * GET /api/applications/my-applications
 */
export const getMyApplications = async (req, res) => {
  try {
    const { page, limit, skip } = parsePagination(req.query);

    const query = {
      candidate: req.user._id,
    };

    if (req.query.status) {
      query.status = req.query.status;
    }

    const [applications, totalItems] = await Promise.all([
      Application.find(query)
        .populate({
          path: "job",
          select:
            "title location jobType workplaceType experienceLevel status applicationDeadline company",
          populate: {
            path: "company",
            select: "companyName companyLogo location",
          },
        })
        .populate("statusHistory.changedBy", "name role")
        .sort({
          appliedAt: -1,
        })
        .skip(skip)
        .limit(limit),

      Application.countDocuments(query),
    ]);

    return res.status(200).json({
      success: true,
      applications,
      pagination: buildPagination({
        page,
        limit,
        totalItems,
      }),
    });
  } catch (error) {
    return handleApplicationError(
      error,
      res,
      "Unable to retrieve your applications",
    );
  }
};

/**
 * Returns one application when the current user
 * is allowed to see it.
 *
 * GET /api/applications/:id
 */
export const getApplicationById = async (req, res) => {
  try {
    const query = {
      _id: req.params.id,
    };

    if (req.user.role === "candidate") {
      query.candidate = req.user._id;
    } else if (req.user.role === "recruiter") {
      query.recruiter = req.user._id;
    } else if (req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to view this application",
      });
    }

    const application = await Application.findOne(query);

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found or you cannot access it",
      });
    }

    await populateApplication(application);

    return res.status(200).json({
      success: true,
      application,
    });
  } catch (error) {
    return handleApplicationError(error, res, "Unable to retrieve application");
  }
};

/**
 * Withdraws the authenticated candidate's
 * application.
 *
 * PATCH /api/applications/:id/withdraw
 */
export const withdrawApplication = async (req, res) => {
  try {
    const application = await Application.findOne({
      _id: req.params.id,
      candidate: req.user._id,
    });

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found or you do not own it",
      });
    }

    const nonWithdrawableStatuses = ["Selected", "Rejected", "Withdrawn"];

    if (nonWithdrawableStatuses.includes(application.status)) {
      return res.status(400).json({
        success: false,
        message: `An application with status "${application.status}" cannot be withdrawn`,
      });
    }

    application.status = "Withdrawn";
    application.withdrawnAt = new Date();

    application.statusHistory.push({
      status: "Withdrawn",
      changedBy: req.user._id,
      note: String(req.body.note || "Withdrawn by candidate").trim(),
      changedAt: new Date(),
    });

    await application.save();
    await populateApplication(application);

    await createNotification({
      recipient: application.recruiter,
      sender: req.user._id,

      type: "APPLICATION_WITHDRAWN",

      title: "Application withdrawn",

      message: `${
        req.user.name || "A candidate"
      } withdrew their application for ${application.job?.title || "a job"}.`,

      relatedJob: application.job?._id || application.job,

      relatedApplication: application._id,

      actionUrl: `/applications/${application._id}`,
    });

    return res.status(200).json({
      success: true,
      message: "Application withdrawn successfully",
      application,
    });
  } catch (error) {
    return handleApplicationError(error, res, "Unable to withdraw application");
  }
};

/**
 * Returns all applications for jobs owned
 * by the recruiter.
 *
 * GET /api/applications/recruiter/all
 */
export const getRecruiterApplications = async (req, res) => {
  try {
    const { page, limit, skip } = parsePagination(req.query);

    const query = {
      recruiter: req.user._id,
    };

    if (req.query.status) {
      query.status = req.query.status;
    }

    if (req.query.jobId) {
      query.job = req.query.jobId;
    }

    const [applications, totalItems] = await Promise.all([
      Application.find(query)
        .populate({
          path: "job",
          select: "title location workplaceType jobType status company",
          populate: {
            path: "company",
            select: "companyName companyLogo location",
          },
        })
        .populate("candidate", "name email phone profileImage")
        .populate("candidateProfile", "headline skills location")
        .sort({
          appliedAt: -1,
        })
        .skip(skip)
        .limit(limit),

      Application.countDocuments(query),
    ]);

    return res.status(200).json({
      success: true,
      applications,
      pagination: buildPagination({
        page,
        limit,
        totalItems,
      }),
    });
  } catch (error) {
    return handleApplicationError(
      error,
      res,
      "Unable to retrieve recruiter applications",
    );
  }
};

/**
 * Returns applications for one recruiter-owned job.
 *
 * GET /api/applications/jobs/:jobId
 */
export const getJobApplications = async (req, res) => {
  try {
    const job = await Job.findOne({
      _id: req.params.jobId,
      recruiter: req.user._id,
      isDeleted: false,
    });

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found or you do not own it",
      });
    }

    const { page, limit, skip } = parsePagination(req.query);

    const query = {
      job: job._id,
      recruiter: req.user._id,
    };

    if (req.query.status) {
      query.status = req.query.status;
    }

    const [applications, totalItems] = await Promise.all([
      Application.find(query)
        .populate("candidate", "name email phone profileImage")
        .populate(
          "candidateProfile",
          "headline skills location linkedinUrl githubUrl",
        )
        .populate("statusHistory.changedBy", "name role")
        .sort({
          appliedAt: -1,
        })
        .skip(skip)
        .limit(limit),

      Application.countDocuments(query),
    ]);

    return res.status(200).json({
      success: true,
      job: {
        id: job._id,
        title: job.title,
        status: job.status,
      },
      applications,
      pagination: buildPagination({
        page,
        limit,
        totalItems,
      }),
    });
  } catch (error) {
    return handleApplicationError(
      error,
      res,
      "Unable to retrieve job applications",
    );
  }
};

/**
 * Updates the application status for a job
 * owned by the recruiter.
 *
 * PATCH /api/applications/:id/status
 */
export const updateApplicationStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!recruiterStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message:
          "Recruiters can set status to Under Review, Shortlisted, Selected or Rejected",
      });
    }

    const application = await Application.findOne({
      _id: req.params.id,
      recruiter: req.user._id,
    });

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found or you cannot manage it",
      });
    }

    if (application.status === "Withdrawn") {
      return res.status(400).json({
        success: false,
        message: "A withdrawn application cannot be updated",
      });
    }

    if (application.status === status) {
      return res.status(400).json({
        success: false,
        message: `Application already has status "${status}"`,
      });
    }

    application.status = status;

    application.statusHistory.push({
      status,
      changedBy: req.user._id,
      note: String(req.body.note || "").trim(),
      changedAt: new Date(),
    });

    await application.save();
    await populateApplication(application);

    await createNotification({
      recipient: application.candidate?._id || application.candidate,

      sender: req.user._id,

      type: "APPLICATION_STATUS_UPDATED",

      title: "Application status updated",

      message: `Your application for ${
        application.job?.title || "the job"
      } was moved to ${status}.`,

      relatedJob: application.job?._id || application.job,

      relatedApplication: application._id,

      actionUrl: `/applications/${application._id}`,
    });

    return res.status(200).json({
      success: true,
      message: `Application status changed to ${status}`,
      application,
    });
  } catch (error) {
    return handleApplicationError(
      error,
      res,
      "Unable to update application status",
    );
  }
};
