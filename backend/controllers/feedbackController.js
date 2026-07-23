import Interview from "../models/Interview.js";
import InterviewFeedback from "../models/InterviewFeedback.js";

const ratingFields = [
  "technicalRating",
  "communicationRating",
  "problemSolvingRating",
  "roleFitRating",
];

const createRequestError = (message, statusCode = 400) => {
  const error = new Error(message);
  error.statusCode = statusCode;

  return error;
};

const normalizeRating = (value, fieldName) => {
  if (value === undefined || value === null || value === "") {
    return null;
  }

  const rating = Number(value);

  if (Number.isNaN(rating) || rating < 1 || rating > 5) {
    throw createRequestError(`${fieldName} must be between 1 and 5`);
  }

  return rating;
};

const assignFeedbackFields = (feedback, requestBody) => {
  ratingFields.forEach((field) => {
    if (Object.prototype.hasOwnProperty.call(requestBody, field)) {
      feedback[field] = normalizeRating(requestBody[field], field);
    }
  });

  const textFields = ["strengths", "concerns", "recommendation", "comments"];

  textFields.forEach((field) => {
    if (Object.prototype.hasOwnProperty.call(requestBody, field)) {
      feedback[field] = String(requestBody[field] || "").trim();
    }
  });
};

const populateFeedback = async (feedback) => {
  await feedback.populate([
    {
      path: "interview",
      select: "roundName interviewType scheduledAt status candidate job",
      populate: [
        {
          path: "candidate",
          select: "name email",
        },
        {
          path: "job",
          select: "title",
        },
      ],
    },
    {
      path: "evaluator",
      select: "name email role",
    },
  ]);

  return feedback;
};

const handleFeedbackError = (error, res, fallbackMessage) => {
  console.error(fallbackMessage, error);

  if (error.code === 11000) {
    return res.status(409).json({
      success: false,
      message: "You have already submitted feedback for this interview",
    });
  }

  if (error.name === "ValidationError") {
    const message = Object.values(error.errors)[0]?.message;

    return res.status(400).json({
      success: false,
      message: message || "Feedback information is invalid",
    });
  }

  if (error.name === "CastError") {
    return res.status(400).json({
      success: false,
      message: "Invalid interview ID",
    });
  }

  return res.status(error.statusCode || 500).json({
    success: false,
    message: error.statusCode ? error.message : fallbackMessage,
  });
};

/**
 * Creates feedback for a completed interview.
 *
 * POST /api/interviews/:id/feedback
 */
export const createInterviewFeedback = async (req, res) => {
  try {
    const interview = await Interview.findOne({
      _id: req.params.id,
      recruiter: req.user._id,
    });

    if (!interview) {
      throw createRequestError(
        "Interview not found or you cannot manage it",
        404,
      );
    }

    if (interview.status !== "Completed") {
      throw createRequestError(
        "Feedback can be submitted only after the interview is completed",
      );
    }

    const feedback = new InterviewFeedback({
      interview: interview._id,
      application: interview.application,
      evaluator: req.user._id,
    });

    assignFeedbackFields(feedback, req.body);

    await feedback.save();
    await populateFeedback(feedback);

    return res.status(201).json({
      success: true,
      message: "Interview feedback submitted successfully",
      feedback,
    });
  } catch (error) {
    return handleFeedbackError(
      error,
      res,
      "Unable to submit interview feedback",
    );
  }
};

/**
 * Returns feedback for an interview.
 *
 * GET /api/interviews/:id/feedback
 */
export const getInterviewFeedback = async (req, res) => {
  try {
    const interviewQuery = {
      _id: req.params.id,
    };

    if (req.user.role === "recruiter") {
      interviewQuery.recruiter = req.user._id;
    }

    const interview = await Interview.findOne(interviewQuery);

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: "Interview not found or you cannot access it",
      });
    }

    const feedback = await InterviewFeedback.findOne({
      interview: interview._id,
      evaluator:
        req.user.role === "recruiter"
          ? req.user._id
          : {
              $exists: true,
            },
    });

    if (!feedback) {
      return res.status(404).json({
        success: false,
        message: "Feedback has not been submitted",
      });
    }

    await populateFeedback(feedback);

    return res.status(200).json({
      success: true,
      feedback,
    });
  } catch (error) {
    return handleFeedbackError(
      error,
      res,
      "Unable to retrieve interview feedback",
    );
  }
};

/**
 * Updates existing feedback.
 *
 * PUT /api/interviews/:id/feedback
 */
export const updateInterviewFeedback = async (req, res) => {
  try {
    const interview = await Interview.findOne({
      _id: req.params.id,
      recruiter: req.user._id,
    });

    if (!interview) {
      throw createRequestError(
        "Interview not found or you cannot manage it",
        404,
      );
    }

    const feedback = await InterviewFeedback.findOne({
      interview: interview._id,
      evaluator: req.user._id,
    });

    if (!feedback) {
      throw createRequestError("Feedback has not been submitted", 404);
    }

    assignFeedbackFields(feedback, req.body);

    await feedback.save();
    await populateFeedback(feedback);

    return res.status(200).json({
      success: true,
      message: "Interview feedback updated successfully",
      feedback,
    });
  } catch (error) {
    return handleFeedbackError(
      error,
      res,
      "Unable to update interview feedback",
    );
  }
};
