import express from "express";
import {
  getCurrentUser,
  login,
  logout,
  register,
} from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.post("/logout", logout);

router.get("/me", protect, getCurrentUser);

/*
 * Temporary Day 1 routes used to verify backend RBAC.
 * We can remove them after building real role-specific APIs.
 */
router.get(
  "/candidate-test",
  protect,
  authorizeRoles("candidate"),
  (req, res) => {
    res.status(200).json({
      success: true,
      message: "Candidate route accessed successfully",
    });
  },
);

router.get(
  "/recruiter-test",
  protect,
  authorizeRoles("recruiter"),
  (req, res) => {
    res.status(200).json({
      success: true,
      message: "Recruiter route accessed successfully",
    });
  },
);

router.get("/admin-test", protect, authorizeRoles("admin"), (req, res) => {
  res.status(200).json({
    success: true,
    message: "Admin route accessed successfully",
  });
});

export default router;
