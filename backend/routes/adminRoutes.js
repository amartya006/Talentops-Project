import express from "express";

import {
  deleteAdminJob,
  deleteAdminUser,
  getAdminDashboard,
  getAdminJobs,
  getAdminUserById,
  getAdminUsers,
  updateAdminJobStatus,
  updateAdminUserStatus,
} from "../controllers/adminController.js";

import { protect } from "../middleware/authMiddleware.js";

import { authorizeRoles } from "../middleware/roleMiddleware.js";

const router = express.Router();

/*
 * Every route below requires:
 * 1. A valid authenticated session
 * 2. Admin role
 */
router.use(protect, authorizeRoles("admin"));

router.get("/dashboard", getAdminDashboard);

router.get("/users", getAdminUsers);

router.get("/users/:id", getAdminUserById);

router.patch("/users/:id/status", updateAdminUserStatus);

router.delete("/users/:id", deleteAdminUser);

router.get("/jobs", getAdminJobs);

router.patch("/jobs/:id/status", updateAdminJobStatus);

router.delete("/jobs/:id", deleteAdminJob);

export default router;
