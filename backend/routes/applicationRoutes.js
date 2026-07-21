import express from "express";

import {
  applyToJob,
  getApplicationById,
  getJobApplications,
  getMyApplications,
  getRecruiterApplications,
  updateApplicationStatus,
  withdrawApplication,
} from "../controllers/applicationController.js";

import { protect } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";

const router = express.Router();

router.post(
  "/jobs/:jobId/apply",
  protect,
  authorizeRoles("candidate"),
  applyToJob,
);

router.get(
  "/my-applications",
  protect,
  authorizeRoles("candidate"),
  getMyApplications,
);

router.get(
  "/recruiter/all",
  protect,
  authorizeRoles("recruiter"),
  getRecruiterApplications,
);

router.get(
  "/jobs/:jobId",
  protect,
  authorizeRoles("recruiter"),
  getJobApplications,
);

router.patch(
  "/:id/withdraw",
  protect,
  authorizeRoles("candidate"),
  withdrawApplication,
);

router.patch(
  "/:id/status",
  protect,
  authorizeRoles("recruiter"),
  updateApplicationStatus,
);

router.get(
  "/:id",
  protect,
  authorizeRoles("candidate", "recruiter", "admin"),
  getApplicationById,
);

export default router;
