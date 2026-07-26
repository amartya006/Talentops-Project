import Application from "../models/Application.js";
import { createNotification } from "../services/notificationService.js";
import Interview, {
  interviewStatuses,
  interviewTypes,
} from "../models/Interview.js";

const createRequestError = (message, statusCode = 400) => {
  const error = new Error(message);
  error.statusCode = statusCode;

  return error;
};

const hasOwnField = (object, field) => {
  return Object.prototype.hasOwnProperty.call(object, field);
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

const normalizeInterviewers = (value) => {
  if (value === undefined) {
    return undefined;
  }

  if (!Array.isArray(value)) {
    throw createRequestError("Interviewers must be an array");
  }

  return value
    .map((interviewer) => ({
      name: String(interviewer.name || "").trim(),

      email: String(interviewer.email || "")
        .trim()
        .toLowerCase(),

      designation: String(interviewer.designation || "").trim(),
    }))
    .filter((interviewer) => interviewer.name);
};

const validateScheduledAt = (value) => {
  const scheduledAt = new Date(value);

  if (Number.isNaN(scheduledAt.getTime())) {
    throw createRequestError("Interview date and time are invalid");
  }

  if (scheduledAt.getTime() <= Date.now()) {
    throw createRequestError("Interview must be scheduled for a future time");
  }

  return scheduledAt;
};

const validateInterviewLocation = ({
  interviewType,
  meetingLink,
  location,
}) => {
  if (interviewType === "Video" && !String(meetingLink || "").trim()) {
    throw createRequestError("Meeting link is required for a video interview");
  }

  if (interviewType === "In-person" && !String(location || "").trim()) {
    throw createRequestError("Location is required for an in-person interview");
  }
};

const populateInterview = async (interview) => {
  await interview.populate([
    {
      path: "application",
      select: "status coverLetter appliedAt resume candidateProfile",
    },
    {
      path: "job",
      select: "title location workplaceType jobType company",
      populate: {
        path: "company",
        select: "companyName companyLogo companyWebsite location",
      },
    },
    {
      path: "candidate",
      select: "name email phone profileImage",
    },
    {
      path: "recruiter",
      select: "name email",
    },
    {
      path: "scheduleHistory.changedBy",
      select: "name role",
    },
  ]);

  return interview;
};

const assignInterviewFields = (interview, requestBody) => {
  const textFields = [
    "roundName",
    "interviewType",
    "timezone",
    "meetingLink",
    "location",
    "notes",
  ];

  textFields.forEach((field) => {
    if (hasOwnField(requestBody, field)) {
      interview[field] = String(requestBody[field] || "").trim();
    }
  });

  if (hasOwnField(requestBody, "durationMinutes")) {
    const duration = Number(requestBody.durationMinutes);

    if (Number.isNaN(duration) || duration < 15 || duration > 480) {
      throw createRequestError(
        "Interview duration must be between 15 and 480 minutes",
      );
    }

    interview.durationMinutes = duration;
  }

  if (hasOwnField(requestBody, "scheduledAt")) {
    interview.scheduledAt = validateScheduledAt(requestBody.scheduledAt);
  }

  const interviewers = normalizeInterviewers(requestBody.interviewers);

  if (interviewers !== undefined) {
    interview.interviewers = interviewers;
  }

  if (!interviewTypes.includes(interview.interviewType)) {
    throw createRequestError("Invalid interview type");
  }

  validateInterviewLocation({
    interviewType: interview.interviewType,
    meetingLink: interview.meetingLink,
    location: interview.location,
  });
};

const handleInterviewError = (error, res, fallbackMessage) => {
  console.error(fallbackMessage, error);

  if (error.name === "ValidationError") {
    const validationMessage = Object.values(error.errors)[0]?.message;

    return res.status(400).json({
      success: false,
      message: validationMessage || "Interview information is invalid",
    });
  }

  if (error.name === "CastError") {
    return res.status(400).json({
      success: false,
      message: "Invalid interview or application ID",
    });
  }

  return res.status(error.statusCode || 500).json({
    success: false,
    message: error.statusCode ? error.message : fallbackMessage,
  });
};

/**
 * Schedules an interview for a recruiter-owned
 * application.
 *
 * POST /api/interviews
 */
export const scheduleInterview = async (req, res) => {
  let interview = null;
  let applicationUpdated = false;

  try {
    const application = await Application.findOne({
      _id: req.body.applicationId,
      recruiter: req.user._id,
    });

    if (!application) {
      throw createRequestError(
        "Application not found or you cannot manage it",
        404,
      );
    }

    const blockedStatuses = ["Rejected", "Selected", "Withdrawn"];

    if (blockedStatuses.includes(application.status)) {
      throw createRequestError(
        `An application with status "${application.status}" cannot be scheduled for interview`,
      );
    }

    interview = new Interview({
      application: application._id,
      job: application.job,
      candidate: application.candidate,
      recruiter: req.user._id,
      status: "Scheduled",
    });

    assignInterviewFields(interview, req.body);

    interview.scheduleHistory.push({
      action: "Scheduled",
      status: "Scheduled",
      scheduledAt: interview.scheduledAt,
      changedBy: req.user._id,
      note: String(req.body.historyNote || "Interview scheduled").trim(),
      changedAt: new Date(),
    });

    await interview.save();

    application.status = "Interview Scheduled";

    application.statusHistory.push({
      status: "Interview Scheduled",
      changedBy: req.user._id,
      note: `${interview.roundName} scheduled`,
      changedAt: new Date(),
    });

    await application.save();
    applicationUpdated = true;

    await populateInterview(interview);

    await createNotification({
      recipient: interview.candidate?._id || interview.candidate,

      sender: req.user._id,

      type: "INTERVIEW_SCHEDULED",

      title: "Interview scheduled",

      message: `${interview.roundName} has been scheduled for ${
        interview.job?.title || "your application"
      }.`,

      relatedJob: interview.job?._id || interview.job,

      relatedApplication: interview.application?._id || interview.application,

      relatedInterview: interview._id,

      actionUrl: `/interviews/${interview._id}`,
    });

    return res.status(201).json({
      success: true,
      message: "Interview scheduled successfully",
      interview,
    });
  } catch (error) {
    if (interview?._id && !applicationUpdated) {
      try {
        await Interview.findByIdAndDelete(interview._id);
      } catch (rollbackError) {
        console.error("Interview rollback failed:", rollbackError);
      }
    }

    return handleInterviewError(error, res, "Unable to schedule interview");
  }
};

/**
 * Returns interviews for the authenticated
 * candidate.
 *
 * GET /api/interviews/candidate
 */
export const getCandidateInterviews = async (req, res) => {
  try {
    const { page, limit, skip } = parsePagination(req.query);

    const query = {
      candidate: req.user._id,
    };

    if (req.query.status) {
      query.status = req.query.status;
    }

    if (req.query.scope === "upcoming") {
      query.scheduledAt = {
        $gte: new Date(),
      };
    }

    if (req.query.scope === "past") {
      query.scheduledAt = {
        $lt: new Date(),
      };
    }

    const [interviews, totalItems] = await Promise.all([
      Interview.find(query)
        .populate({
          path: "job",
          select: "title location company",
          populate: {
            path: "company",
            select: "companyName companyLogo",
          },
        })
        .populate("recruiter", "name email")
        .sort({
          scheduledAt: 1,
        })
        .skip(skip)
        .limit(limit),

      Interview.countDocuments(query),
    ]);

    return res.status(200).json({
      success: true,
      interviews,
      pagination: buildPagination({
        page,
        limit,
        totalItems,
      }),
    });
  } catch (error) {
    return handleInterviewError(error, res, "Unable to retrieve interviews");
  }
};

/**
 * Returns recruiter-owned interviews.
 *
 * GET /api/interviews/recruiter
 */
export const getRecruiterInterviews = async (req, res) => {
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

    if (req.query.scope === "upcoming") {
      query.scheduledAt = {
        $gte: new Date(),
      };
    }

    if (req.query.scope === "past") {
      query.scheduledAt = {
        $lt: new Date(),
      };
    }

    const [interviews, totalItems] = await Promise.all([
      Interview.find(query)
        .populate({
          path: "job",
          select: "title company",
          populate: {
            path: "company",
            select: "companyName",
          },
        })
        .populate("candidate", "name email phone profileImage")
        .sort({
          scheduledAt: 1,
        })
        .skip(skip)
        .limit(limit),

      Interview.countDocuments(query),
    ]);

    return res.status(200).json({
      success: true,
      interviews,
      pagination: buildPagination({
        page,
        limit,
        totalItems,
      }),
    });
  } catch (error) {
    return handleInterviewError(
      error,
      res,
      "Unable to retrieve recruiter interviews",
    );
  }
};

/**
 * Returns one interview if the authenticated
 * user is allowed to access it.
 *
 * GET /api/interviews/:id
 */
export const getInterviewById = async (req, res) => {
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
        message: "You are not authorized to view this interview",
      });
    }

    const interview = await Interview.findOne(query);

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: "Interview not found or you cannot access it",
      });
    }

    await populateInterview(interview);

    return res.status(200).json({
      success: true,
      interview,
    });
  } catch (error) {
    return handleInterviewError(error, res, "Unable to retrieve interview");
  }
};

/**
 * Reschedules or edits a recruiter-owned
 * scheduled interview.
 *
 * PUT /api/interviews/:id
 */
export const updateInterview = async (req, res) => {
  try {
    const interview = await Interview.findOne({
      _id: req.params.id,
      recruiter: req.user._id,
    });

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: "Interview not found or you cannot manage it",
      });
    }

    if (interview.status !== "Scheduled") {
      return res.status(400).json({
        success: false,
        message: "Only scheduled interviews can be edited",
      });
    }

    const previousScheduledAt = interview.scheduledAt.getTime();

    assignInterviewFields(interview, req.body);

    const wasRescheduled =
      interview.scheduledAt.getTime() !== previousScheduledAt;

    if (wasRescheduled) {
      interview.scheduleHistory.push({
        action: "Rescheduled",
        status: "Scheduled",
        scheduledAt: interview.scheduledAt,
        changedBy: req.user._id,
        note: String(req.body.historyNote || "Interview rescheduled").trim(),
        changedAt: new Date(),
      });
    }

    await interview.save();
    await populateInterview(interview);

    if (wasRescheduled) {
      await createNotification({
        recipient: interview.candidate?._id || interview.candidate,

        sender: req.user._id,

        type: "INTERVIEW_RESCHEDULED",

        title: "Interview rescheduled",

        message: `${interview.roundName} has been rescheduled.`,

        relatedJob: interview.job?._id || interview.job,

        relatedApplication: interview.application?._id || interview.application,

        relatedInterview: interview._id,

        actionUrl: `/interviews/${interview._id}`,
      });
    }

    return res.status(200).json({
      success: true,
      message: wasRescheduled
        ? "Interview rescheduled successfully"
        : "Interview updated successfully",
      interview,
    });
  } catch (error) {
    return handleInterviewError(error, res, "Unable to update interview");
  }
};

/**
 * Changes the status of a recruiter-owned
 * interview.
 *
 * PATCH /api/interviews/:id/status
 */
export const updateInterviewStatus = async (req, res) => {
  try {
    const allowedStatuses = ["Completed", "Cancelled", "No Show"];

    const { status } = req.body;

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be Completed, Cancelled or No Show",
      });
    }

    const interview = await Interview.findOne({
      _id: req.params.id,
      recruiter: req.user._id,
    });

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: "Interview not found or you cannot manage it",
      });
    }

    if (interview.status !== "Scheduled") {
      return res.status(400).json({
        success: false,
        message: `A "${interview.status}" interview cannot be changed`,
      });
    }

    interview.status = status;

    if (status === "Completed") {
      interview.completedAt = new Date();
    }

    if (status === "Cancelled") {
      interview.cancelledAt = new Date();
    }

    interview.scheduleHistory.push({
      action: "Status Changed",
      status,
      scheduledAt: interview.scheduledAt,
      changedBy: req.user._id,
      note: String(req.body.note || "").trim(),
      changedAt: new Date(),
    });

    await interview.save();
    await populateInterview(interview);

    await createNotification({
      recipient: interview.candidate?._id || interview.candidate,

      sender: req.user._id,

      type: "INTERVIEW_STATUS_UPDATED",

      title: "Interview status updated",

      message: `${interview.roundName} was marked as ${status}.`,

      relatedJob: interview.job?._id || interview.job,

      relatedApplication: interview.application?._id || interview.application,

      relatedInterview: interview._id,

      actionUrl: `/interviews/${interview._id}`,
    });

    return res.status(200).json({
      success: true,
      message: `Interview status changed to ${status}`,
      interview,
    });
  } catch (error) {
    return handleInterviewError(
      error,
      res,
      "Unable to change interview status",
    );
  }
};
