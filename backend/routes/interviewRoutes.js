import express from "express";

import {
  getCandidateInterviews,
  getInterviewById,
  getRecruiterInterviews,
  scheduleInterview,
  updateInterview,
  updateInterviewStatus,
} from "../controllers/interviewController.js";

import {
  createInterviewFeedback,
  getInterviewFeedback,
  updateInterviewFeedback,
} from "../controllers/feedbackController.js";

import { protect } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";

const router = express.Router();

router.post("/", protect, authorizeRoles("recruiter"), scheduleInterview);

router.get(
  "/candidate",
  protect,
  authorizeRoles("candidate"),
  getCandidateInterviews,
);

router.get(
  "/recruiter",
  protect,
  authorizeRoles("recruiter"),
  getRecruiterInterviews,
);

router.post(
  "/:id/feedback",
  protect,
  authorizeRoles("recruiter"),
  createInterviewFeedback,
);

router.get(
  "/:id/feedback",
  protect,
  authorizeRoles("recruiter", "admin"),
  getInterviewFeedback,
);

router.put(
  "/:id/feedback",
  protect,
  authorizeRoles("recruiter"),
  updateInterviewFeedback,
);

router.patch(
  "/:id/status",
  protect,
  authorizeRoles("recruiter"),
  updateInterviewStatus,
);

router.put("/:id", protect, authorizeRoles("recruiter"), updateInterview);

router.get(
  "/:id",
  protect,
  authorizeRoles("candidate", "recruiter", "admin"),
  getInterviewById,
);

export default router;
