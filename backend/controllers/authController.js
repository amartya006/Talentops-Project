import User from "../models/User.js";
import {
  clearTokenCookie,
  generateToken,
  setTokenCookie,
} from "../utils/authToken.js";

/**
 * Returns only fields that are safe to expose to the frontend.
 *
 * @param {object} user Mongoose user document.
 * @returns {object} Public user information.
 */
const formatUserResponse = (user) => {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    phone: user.phone,
    profileImage: user.profileImage,
    isActive: user.isActive,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
};

/**
 * Registers a candidate or recruiter.
 *
 * POST /api/auth/register
 */
export const register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password are required",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 6 characters",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const selectedRole = role || "candidate";

    const allowedRegistrationRoles = ["candidate", "recruiter"];

    if (!allowedRegistrationRoles.includes(selectedRole)) {
      return res.status(400).json({
        success: false,
        message: "You can only register as a candidate or recruiter",
      });
    }

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "An account already exists with this email",
      });
    }

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
      role: selectedRole,
    });

    const token = generateToken(user._id.toString());

    setTokenCookie(res, token);

    return res.status(201).json({
      success: true,
      message: "Account created successfully",
      user: formatUserResponse(user),
    });
  } catch (error) {
    console.error("Registration error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "An account already exists with this email",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to create account",
    });
  }
};

/**
 * Authenticates an existing user.
 *
 * POST /api/auth/login
 */
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const user = await User.findOne({
      email: normalizedEmail,
    }).select("+password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    if (user.isDeleted === true) {
      return res.status(403).json({
        success: false,
        message: "This account no longer exists",
      });
    }

    if (user.isActive === false) {
      return res.status(403).json({
        success: false,
        message: "Your account has been disabled. Contact the administrator.",
      });
    }

    // if (!user.isActive) {
    //   return res.status(403).json({
    //     success: false,
    //     message: "Your account has been deactivated",
    //   });
    // }

    const passwordMatches = await user.comparePassword(password);

    if (!passwordMatches) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const token = generateToken(user._id.toString());

    setTokenCookie(res, token);

    return res.status(200).json({
      success: true,
      message: "Logged in successfully",
      user: formatUserResponse(user),
    });
  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to log in",
    });
  }
};

/**
 * Logs out the currently authenticated user.
 *
 * POST /api/auth/logout
 */
export const logout = async (req, res) => {
  clearTokenCookie(res);

  return res.status(200).json({
    success: true,
    message: "Logged out successfully",
  });
};

/**
 * Returns the currently authenticated user.
 *
 * GET /api/auth/me
 */
export const getCurrentUser = async (req, res) => {
  return res.status(200).json({
    success: true,
    user: formatUserResponse(req.user),
  });
};
