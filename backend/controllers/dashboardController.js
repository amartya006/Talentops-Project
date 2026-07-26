import mongoose from "mongoose";

import Application from "../models/Application.js";
import CandidateProfile from "../models/CandidateProfile.js";
import Interview from "../models/Interview.js";
import Job from "../models/Job.js";
import Notification from "../models/Notification.js";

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

const calculateCandidateProfileCompletion = (profile) => {
  if (!profile) {
    return 0;
  }

  const checks = [
    Boolean(profile.headline?.trim()),
    Boolean(profile.bio?.trim()),
    Boolean(profile.skills?.length),
    Boolean(profile.experience?.length),
    Boolean(profile.education?.length),
    Boolean(profile.location?.trim()),
    Boolean(profile.resume?.url),
    Boolean(profile.linkedinUrl?.trim()),
    Boolean(profile.githubUrl?.trim()),
    Boolean(profile.portfolioUrl?.trim()),
  ];

  const completedFields = checks.filter(Boolean).length;

  return Math.round((completedFields / checks.length) * 100);
};

const handleDashboardError = (error, res, fallbackMessage) => {
  console.error(fallbackMessage, error);

  return res.status(500).json({
    success: false,
    message: fallbackMessage,
  });
};

/**
 * Candidate dashboard summary.
 *
 * GET /api/dashboard/candidate
 */
export const getCandidateDashboard = async (req, res) => {
  try {
    const candidateId = new mongoose.Types.ObjectId(req.user._id.toString());

    const now = new Date();

    const [
      profile,
      applicationStatusRows,
      upcomingInterviewCount,
      recentApplications,
      upcomingInterviews,
      recentNotifications,
    ] = await Promise.all([
      CandidateProfile.findOne({
        user: req.user._id,
      }).lean(),

      Application.aggregate([
        {
          $match: {
            candidate: candidateId,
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

      Interview.countDocuments({
        candidate: req.user._id,
        status: "Scheduled",
        scheduledAt: {
          $gte: now,
        },
      }),

      Application.find({
        candidate: req.user._id,
      })
        .populate({
          path: "job",
          select: "title location workplaceType jobType company",
          populate: {
            path: "company",
            select: "companyName companyLogo",
          },
        })
        .sort({
          appliedAt: -1,
        })
        .limit(5)
        .lean(),

      Interview.find({
        candidate: req.user._id,
        status: "Scheduled",
        scheduledAt: {
          $gte: now,
        },
      })
        .populate({
          path: "job",
          select: "title company",
          populate: {
            path: "company",
            select: "companyName",
          },
        })
        .sort({
          scheduledAt: 1,
        })
        .limit(5)
        .lean(),

      Notification.find({
        recipient: req.user._id,
      })
        .populate("sender", "name role")
        .sort({
          createdAt: -1,
        })
        .limit(5)
        .lean(),
    ]);

    const applicationCounts = createCountMap(applicationStatusRows);

    const totalApplications = applicationStatusRows.reduce(
      (total, row) => total + row.count,
      0,
    );

    return res.status(200).json({
      success: true,

      stats: {
        totalApplications,

        underReview: applicationCounts["Under Review"] || 0,

        shortlisted: applicationCounts.Shortlisted || 0,

        interviewScheduled: applicationCounts["Interview Scheduled"] || 0,

        selected: applicationCounts.Selected || 0,

        rejected: applicationCounts.Rejected || 0,

        upcomingInterviews: upcomingInterviewCount,

        profileCompletion: calculateCandidateProfileCompletion(profile),
      },

      applicationsByStatus: formatCountRows(applicationStatusRows),

      recentApplications,
      upcomingInterviews,
      recentNotifications,
    });
  } catch (error) {
    return handleDashboardError(
      error,
      res,
      "Unable to load candidate dashboard",
    );
  }
};

/**
 * Recruiter dashboard summary and analytics.
 *
 * GET /api/dashboard/recruiter
 */
export const getRecruiterDashboard = async (req, res) => {
  try {
    const recruiterId = new mongoose.Types.ObjectId(req.user._id.toString());

    const now = new Date();

    const [
      jobStatusRows,
      activeOpenJobs,
      expiredJobs,
      applicationStatusRows,
      interviewStatusRows,
      applicationsByJob,
      upcomingInterviewCount,
      recentApplications,
      upcomingInterviews,
      recentNotifications,
    ] = await Promise.all([
      /*
       * Counts all non-deleted jobs by their
       * stored database status.
       */
      Job.aggregate([
        {
          $match: {
            recruiter: recruiterId,
            isDeleted: false,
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

      /*
       * Counts only currently active open jobs.
       *
       * An open job whose deadline has passed
       * is not included.
       */
      Job.countDocuments({
        recruiter: req.user._id,
        status: "Open",
        isDeleted: false,
        applicationDeadline: {
          $gte: now,
        },
      }),

      /*
       * Counts jobs whose stored status is Open,
       * but whose application deadline has passed.
       */
      Job.countDocuments({
        recruiter: req.user._id,
        status: "Open",
        isDeleted: false,
        applicationDeadline: {
          $lt: now,
        },
      }),

      /*
       * Groups the recruiter's applications
       * by application status.
       */
      Application.aggregate([
        {
          $match: {
            recruiter: recruiterId,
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
        {
          $sort: {
            count: -1,
          },
        },
      ]),

      /*
       * Groups the recruiter's interviews
       * by interview status.
       */
      Interview.aggregate([
        {
          $match: {
            recruiter: recruiterId,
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
        {
          $sort: {
            count: -1,
          },
        },
      ]),

      /*
       * Returns the top five jobs according
       * to number of applications received.
       */
      Application.aggregate([
        {
          $match: {
            recruiter: recruiterId,
          },
        },
        {
          $group: {
            _id: "$job",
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
        {
          $limit: 5,
        },
        {
          $lookup: {
            from: "jobs",
            localField: "_id",
            foreignField: "_id",
            as: "job",
          },
        },
        {
          $unwind: "$job",
        },
        {
          $project: {
            _id: 0,
            jobId: "$job._id",
            title: "$job.title",
            count: 1,
          },
        },
      ]),

      /*
       * Counts scheduled interviews whose
       * interview time has not passed.
       */
      Interview.countDocuments({
        recruiter: req.user._id,
        status: "Scheduled",
        scheduledAt: {
          $gte: now,
        },
      }),

      /*
       * Returns the five most recent applications
       * received by the recruiter.
       */
      Application.find({
        recruiter: req.user._id,
      })
        .populate("candidate", "name email profileImage")
        .populate("candidateProfile", "headline skills location")
        .populate("job", "title")
        .sort({
          appliedAt: -1,
        })
        .limit(5)
        .lean(),

      /*
       * Returns the next five scheduled interviews.
       */
      Interview.find({
        recruiter: req.user._id,
        status: "Scheduled",
        scheduledAt: {
          $gte: now,
        },
      })
        .populate("candidate", "name email profileImage")
        .populate("job", "title")
        .sort({
          scheduledAt: 1,
        })
        .limit(5)
        .lean(),

      /*
       * Returns the five latest notifications.
       */
      Notification.find({
        recipient: req.user._id,
      })
        .populate("sender", "name role")
        .sort({
          createdAt: -1,
        })
        .limit(5)
        .lean(),
    ]);

    /*
     * Converts aggregation arrays into objects.
     *
     * Example:
     * [
     *   { _id: "Open", count: 3 },
     *   { _id: "Draft", count: 2 }
     * ]
     *
     * becomes:
     *
     * {
     *   Open: 3,
     *   Draft: 2
     * }
     */
    const jobCounts = createCountMap(jobStatusRows);

    const applicationCounts = createCountMap(applicationStatusRows);

    /*
     * Total jobs includes active, expired,
     * draft and closed jobs.
     */
    const totalJobs = jobStatusRows.reduce(
      (total, row) => total + row.count,
      0,
    );

    const totalApplications = applicationStatusRows.reduce(
      (total, row) => total + row.count,
      0,
    );

    return res.status(200).json({
      success: true,

      stats: {
        totalJobs,

        /*
         * Only open jobs whose deadline
         * has not passed.
         */
        openJobs: activeOpenJobs,

        /*
         * Jobs stored as Open but whose
         * deadlines have passed.
         */
        expiredJobs,

        draftJobs: jobCounts.Draft || 0,
        closedJobs: jobCounts.Closed || 0,

        totalApplications,

        underReview: applicationCounts["Under Review"] || 0,

        shortlisted: applicationCounts.Shortlisted || 0,

        interviewScheduled: applicationCounts["Interview Scheduled"] || 0,

        selected: applicationCounts.Selected || 0,

        rejected: applicationCounts.Rejected || 0,

        upcomingInterviews: upcomingInterviewCount,
      },

      applicationsByStatus: formatCountRows(applicationStatusRows),

      interviewsByStatus: formatCountRows(interviewStatusRows),

      applicationsByJob,

      recentApplications,
      upcomingInterviews,
      recentNotifications,
    });
  } catch (error) {
    return handleDashboardError(
      error,
      res,
      "Unable to load recruiter dashboard",
    );
  }
};
