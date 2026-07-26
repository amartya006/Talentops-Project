import express from "express";

import {
  getCandidateDashboard,
  getRecruiterDashboard,
} from "../controllers/dashboardController.js";

import { protect } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";

const router = express.Router();

router.get(
  "/candidate",
  protect,
  authorizeRoles("candidate"),
  getCandidateDashboard,
);

router.get(
  "/recruiter",
  protect,
  authorizeRoles("recruiter"),
  getRecruiterDashboard,
);

export default router;
