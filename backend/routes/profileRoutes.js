import express from "express";

import {
  getMyProfile,
  updateCandidateProfile,
  updateRecruiterProfile,
} from "../controllers/profileController.js";

import { protect } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";
import { uploadSingleResume } from "../middleware/uploadMiddleware.js";

const router = express.Router();

router.get(
  "/me",
  protect,
  authorizeRoles("candidate", "recruiter"),
  getMyProfile,
);

router.put(
  "/candidate",
  protect,
  authorizeRoles("candidate"),
  uploadSingleResume,
  updateCandidateProfile,
);

router.put(
  "/recruiter",
  protect,
  authorizeRoles("recruiter"),
  updateRecruiterProfile,
);

export default router;
