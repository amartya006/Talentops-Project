import express from "express";

import {
  createJob,
  deleteJob,
  getJobById,
  getJobs,
  getMyJobs,
  getRecruiterJobById,
  updateJob,
  updateJobStatus,
} from "../controllers/jobController.js";

import { protect } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";

const router = express.Router();

router.get("/", getJobs);

router.get(
  "/recruiter/my-jobs",
  protect,
  authorizeRoles("recruiter"),
  getMyJobs,
);

router.get(
  "/recruiter/:id",
  protect,
  authorizeRoles("recruiter"),
  getRecruiterJobById,
);

router.post("/", protect, authorizeRoles("recruiter"), createJob);

router.put("/:id", protect, authorizeRoles("recruiter"), updateJob);

router.patch(
  "/:id/status",
  protect,
  authorizeRoles("recruiter"),
  updateJobStatus,
);

router.delete("/:id", protect, authorizeRoles("recruiter"), deleteJob);

router.get("/:id", getJobById);

export default router;
