import Application from "../models/Application.js";
import Interview from "../models/Interview.js";
import Job from "../models/Job.js";
import User from "../models/User.js";

const userRoles = ["candidate", "recruiter", "admin"];

const jobStatuses = ["Draft", "Open", "Closed"];

const createRequestError = (message, statusCode = 400) => {
  const error = new Error(message);
  error.statusCode = statusCode;

  return error;
};

const escapeRegularExpression = (value) => {
  return String(value || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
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
  return {
    currentPage: page,
    totalPages: Math.max(Math.ceil(totalItems / limit), 1),
    totalItems,
    pageSize: limit,
    hasNextPage: page < Math.ceil(totalItems / limit),
    hasPreviousPage: page > 1,
  };
};

const createCountMap = (rows) => {
  return rows.reduce((countMap, row) => {
    countMap[row._id] = row.count;
    return countMap;
  }, {});
};

const formatCountRows = (rows) => {
  return rows.map((row) => ({
    label: row._id,
    count: row.count,
  }));
};

const sumCountRows = (rows) => {
  return rows.reduce((total, row) => total + row.count, 0);
};

const handleAdminError = (error, res, fallbackMessage) => {
  console.error(fallbackMessage, error);

  if (error.name === "CastError") {
    return res.status(400).json({
      success: false,
      message: "Invalid resource ID",
    });
  }

  if (error.name === "ValidationError") {
    const validationMessage = Object.values(error.errors)[0]?.message;

    return res.status(400).json({
      success: false,
      message: validationMessage || "The provided information is invalid",
    });
  }

  return res.status(error.statusCode || 500).json({
    success: false,
    message: error.statusCode ? error.message : fallbackMessage,
  });
};

/**
 * Returns platform-wide Admin analytics.
 *
 * GET /api/admin/dashboard
 */
export const getAdminDashboard = async (req, res) => {
  try {
    const now = new Date();

    const [
      userRoleRows,
      activeUserCount,
      disabledUserCount,
      jobStatusRows,
      activeOpenJobs,
      expiredJobs,
      applicationStatusRows,
      interviewStatusRows,
      recentUsers,
      recentJobs,
    ] = await Promise.all([
      User.aggregate([
        {
          $match: {
            isDeleted: {
              $ne: true,
            },
          },
        },
        {
          $group: {
            _id: "$role",
            count: {
              $sum: 1,
            },
          },
        },
        {
          $sort: {
            count: -1,
          },
        },
      ]),

      User.countDocuments({
        isDeleted: {
          $ne: true,
        },
        isActive: {
          $ne: false,
        },
      }),

      User.countDocuments({
        isDeleted: {
          $ne: true,
        },
        isActive: false,
      }),

      Job.aggregate([
        {
          $match: {
            isDeleted: {
              $ne: true,
            },
          },
        },
        {
          $group: {
            _id: "$status",
            count: {
              $sum: 1,
            },
          },
        },
      ]),

      Job.countDocuments({
        isDeleted: {
          $ne: true,
        },
        status: "Open",
        applicationDeadline: {
          $gte: now,
        },
      }),

      Job.countDocuments({
        isDeleted: {
          $ne: true,
        },
        status: "Open",
        applicationDeadline: {
          $lt: now,
        },
      }),

      Application.aggregate([
        {
          $group: {
            _id: "$status",
            count: {
              $sum: 1,
            },
          },
        },
        {
          $sort: {
            count: -1,
          },
        },
      ]),

      Interview.aggregate([
        {
          $group: {
            _id: "$status",
            count: {
              $sum: 1,
            },
          },
        },
        {
          $sort: {
            count: -1,
          },
        },
      ]),

      User.find({
        isDeleted: {
          $ne: true,
        },
      })
        .select("name email role isActive createdAt")
        .sort({
          createdAt: -1,
        })
        .limit(5)
        .lean(),

      Job.find({
        isDeleted: {
          $ne: true,
        },
      })
        .populate("recruiter", "name email")
        .populate("company", "companyName")
        .sort({
          createdAt: -1,
        })
        .limit(5)
        .lean(),
    ]);

    const userCounts = createCountMap(userRoleRows);

    const jobCounts = createCountMap(jobStatusRows);

    return res.status(200).json({
      success: true,

      stats: {
        totalUsers: sumCountRows(userRoleRows),

        candidates: userCounts.candidate || 0,

        recruiters: userCounts.recruiter || 0,

        admins: userCounts.admin || 0,

        activeUsers: activeUserCount,
        disabledUsers: disabledUserCount,

        totalJobs: sumCountRows(jobStatusRows),

        activeOpenJobs,
        expiredJobs,

        draftJobs: jobCounts.Draft || 0,

        closedJobs: jobCounts.Closed || 0,

        totalApplications: sumCountRows(applicationStatusRows),

        totalInterviews: sumCountRows(interviewStatusRows),
      },

      usersByRole: formatCountRows(userRoleRows),

      jobsByStatus: formatCountRows(jobStatusRows),

      applicationsByStatus: formatCountRows(applicationStatusRows),

      interviewsByStatus: formatCountRows(interviewStatusRows),

      recentUsers,
      recentJobs,
    });
  } catch (error) {
    return handleAdminError(error, res, "Unable to load Admin dashboard");
  }
};

/**
 * Returns paginated platform users.
 *
 * GET /api/admin/users
 */
export const getAdminUsers = async (req, res) => {
  try {
    const { page, limit, skip } = parsePagination(req.query);

    const query = {
      isDeleted: {
        $ne: true,
      },
    };

    if (req.query.role && userRoles.includes(req.query.role)) {
      query.role = req.query.role;
    }

    if (req.query.status === "active") {
      query.isActive = {
        $ne: false,
      };
    }

    if (req.query.status === "disabled") {
      query.isActive = false;
    }

    if (req.query.search?.trim()) {
      const searchExpression = new RegExp(
        escapeRegularExpression(req.query.search.trim()),
        "i",
      );

      query.$or = [
        {
          name: searchExpression,
        },
        {
          email: searchExpression,
        },
      ];
    }

    const sort =
      req.query.sort === "oldest"
        ? {
            createdAt: 1,
          }
        : {
            createdAt: -1,
          };

    const [users, totalItems] = await Promise.all([
      User.find(query)
        .select("-password")
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),

      User.countDocuments(query),
    ]);

    return res.status(200).json({
      success: true,
      users,
      pagination: buildPagination({
        page,
        limit,
        totalItems,
      }),
    });
  } catch (error) {
    return handleAdminError(error, res, "Unable to retrieve users");
  }
};

/**
 * Returns one user with activity counts.
 *
 * GET /api/admin/users/:id
 */
export const getAdminUserById = async (req, res) => {
  try {
    const user = await User.findOne({
      _id: req.params.id,
      isDeleted: {
        $ne: true,
      },
    })
      .select("-password")
      .lean();

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const [
      jobCount,
      candidateApplicationCount,
      recruiterApplicationCount,
      candidateInterviewCount,
      recruiterInterviewCount,
    ] = await Promise.all([
      Job.countDocuments({
        recruiter: user._id,
        isDeleted: {
          $ne: true,
        },
      }),

      Application.countDocuments({
        candidate: user._id,
      }),

      Application.countDocuments({
        recruiter: user._id,
      }),

      Interview.countDocuments({
        candidate: user._id,
      }),

      Interview.countDocuments({
        recruiter: user._id,
      }),
    ]);

    return res.status(200).json({
      success: true,
      user,

      activity: {
        jobs: jobCount,

        applications:
          user.role === "candidate"
            ? candidateApplicationCount
            : recruiterApplicationCount,

        interviews:
          user.role === "candidate"
            ? candidateInterviewCount
            : recruiterInterviewCount,
      },
    });
  } catch (error) {
    return handleAdminError(error, res, "Unable to retrieve user");
  }
};

/**
 * Enables or disables a user.
 *
 * PATCH /api/admin/users/:id/status
 */
export const updateAdminUserStatus = async (req, res) => {
  try {
    if (typeof req.body.isActive !== "boolean") {
      throw createRequestError("isActive must be true or false");
    }

    if (req.params.id === req.user._id.toString()) {
      throw createRequestError("You cannot change your own account status");
    }

    const user = await User.findOne({
      _id: req.params.id,
      isDeleted: {
        $ne: true,
      },
    }).select("-password");

    if (!user) {
      throw createRequestError("User not found", 404);
    }

    if (user.role === "admin") {
      throw createRequestError(
        "Admin accounts cannot be disabled through this operation",
        403,
      );
    }

    user.isActive = req.body.isActive;

    await user.save();

    return res.status(200).json({
      success: true,

      message: user.isActive
        ? "User account enabled successfully"
        : "User account disabled successfully",

      user,
    });
  } catch (error) {
    return handleAdminError(error, res, "Unable to update user status");
  }
};

/**
 * Soft-deletes a candidate or recruiter.
 *
 * DELETE /api/admin/users/:id
 */
export const deleteAdminUser = async (req, res) => {
  try {
    if (req.params.id === req.user._id.toString()) {
      throw createRequestError("You cannot delete your own account");
    }

    const user = await User.findOne({
      _id: req.params.id,
      isDeleted: {
        $ne: true,
      },
    });

    if (!user) {
      throw createRequestError("User not found", 404);
    }

    if (user.role === "admin") {
      throw createRequestError(
        "Admin accounts cannot be deleted through this operation",
        403,
      );
    }

    user.isActive = false;
    user.isDeleted = true;
    user.deletedAt = new Date();

    await user.save();

    return res.status(200).json({
      success: true,
      message: "User account deleted successfully",
    });
  } catch (error) {
    return handleAdminError(error, res, "Unable to delete user");
  }
};

/**
 * Returns jobs posted across the platform.
 *
 * GET /api/admin/jobs
 */
export const getAdminJobs = async (req, res) => {
  try {
    const { page, limit, skip } = parsePagination(req.query);

    const now = new Date();

    const query = {
      isDeleted: {
        $ne: true,
      },
    };

    if (req.query.status && jobStatuses.includes(req.query.status)) {
      query.status = req.query.status;
    }

    if (req.query.effectiveStatus === "active") {
      query.status = "Open";
      query.applicationDeadline = {
        $gte: now,
      };
    }

    if (req.query.effectiveStatus === "expired") {
      query.status = "Open";
      query.applicationDeadline = {
        $lt: now,
      };
    }

    if (req.query.recruiterId) {
      query.recruiter = req.query.recruiterId;
    }

    if (req.query.search?.trim()) {
      const searchExpression = new RegExp(
        escapeRegularExpression(req.query.search.trim()),
        "i",
      );

      query.$or = [
        {
          title: searchExpression,
        },
        {
          description: searchExpression,
        },
        {
          location: searchExpression,
        },
        {
          skills: searchExpression,
        },
      ];
    }

    const [jobs, totalItems] = await Promise.all([
      Job.find(query)
        .populate("recruiter", "name email")
        .populate("company", "companyName location")
        .sort({
          createdAt: -1,
        })
        .skip(skip)
        .limit(limit)
        .lean(),

      Job.countDocuments(query),
    ]);

    return res.status(200).json({
      success: true,
      jobs,
      pagination: buildPagination({
        page,
        limit,
        totalItems,
      }),
    });
  } catch (error) {
    return handleAdminError(error, res, "Unable to retrieve jobs");
  }
};

/**
 * Changes a job's stored status.
 *
 * PATCH /api/admin/jobs/:id/status
 */
export const updateAdminJobStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!jobStatuses.includes(status)) {
      throw createRequestError("Status must be Draft, Open or Closed");
    }

    const job = await Job.findOne({
      _id: req.params.id,
      isDeleted: {
        $ne: true,
      },
    });

    if (!job) {
      throw createRequestError("Job not found", 404);
    }

    if (
      status === "Open" &&
      new Date(job.applicationDeadline).getTime() < Date.now()
    ) {
      throw createRequestError("An expired job cannot be reopened");
    }

    job.status = status;

    await job.save();

    await job.populate([
      {
        path: "recruiter",
        select: "name email",
      },
      {
        path: "company",
        select: "companyName location",
      },
    ]);

    return res.status(200).json({
      success: true,
      message: `Job status changed to ${status}`,
      job,
    });
  } catch (error) {
    return handleAdminError(error, res, "Unable to update job status");
  }
};

/**
 * Soft-deletes a job.
 *
 * DELETE /api/admin/jobs/:id
 */
export const deleteAdminJob = async (req, res) => {
  try {
    const job = await Job.findOne({
      _id: req.params.id,
      isDeleted: {
        $ne: true,
      },
    });

    if (!job) {
      throw createRequestError("Job not found", 404);
    }

    job.status = "Closed";
    job.isDeleted = true;
    job.deletedAt = new Date();

    await job.save();

    return res.status(200).json({
      success: true,
      message: "Job removed successfully",
    });
  } catch (error) {
    return handleAdminError(error, res, "Unable to remove job");
  }
};
