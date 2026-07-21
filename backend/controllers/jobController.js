import Job from "../models/Job.js";
import RecruiterProfile from "../models/RecruiterProfile.js";

const hasOwnField = (object, field) => {
  return Object.prototype.hasOwnProperty.call(object, field);
};

const createBadRequestError = (message) => {
  const error = new Error(message);
  error.statusCode = 400;

  return error;
};

const normalizeListField = (value, fieldName) => {
  if (value === undefined) {
    return undefined;
  }

  let list = value;

  if (typeof value === "string") {
    try {
      const parsedValue = JSON.parse(value);

      if (Array.isArray(parsedValue)) {
        list = parsedValue;
      } else {
        list = value.split(/\n|,/);
      }
    } catch {
      list = value.split(/\n|,/);
    }
  }

  if (!Array.isArray(list)) {
    throw createBadRequestError(`${fieldName} must be a valid array`);
  }

  const normalizedList = list
    .map((item) => String(item).trim())
    .filter(Boolean);

  return [...new Set(normalizedList)];
};

const normalizeOptionalNumber = (value, fieldName) => {
  if (value === undefined || value === null || value === "") {
    return null;
  }

  const numericValue = Number(value);

  if (Number.isNaN(numericValue)) {
    throw createBadRequestError(`${fieldName} must be a valid number`);
  }

  if (numericValue < 0) {
    throw createBadRequestError(`${fieldName} cannot be negative`);
  }

  return numericValue;
};

const validateApplicationDeadline = (deadline, status) => {
  const deadlineDate = new Date(deadline);

  if (Number.isNaN(deadlineDate.getTime())) {
    throw createBadRequestError("Application deadline is invalid");
  }

  if (status === "Open" && deadlineDate.getTime() < Date.now()) {
    throw createBadRequestError(
      "An open job cannot have a past application deadline",
    );
  }

  return deadlineDate;
};

const escapeRegularExpression = (value) => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

const populateJob = async (job) => {
  await job.populate([
    {
      path: "recruiter",
      select: "name email role",
    },
    {
      path: "company",
      select: "companyName companyLogo companyWebsite location designation",
    },
  ]);

  return job;
};

const assignJobFields = (job, requestBody) => {
  const textFields = [
    "title",
    "description",
    "location",
    "jobType",
    "workplaceType",
    "experienceLevel",
    "status",
  ];

  textFields.forEach((field) => {
    if (hasOwnField(requestBody, field)) {
      job[field] = String(requestBody[field] || "").trim();
    }
  });

  const responsibilities = normalizeListField(
    requestBody.responsibilities,
    "Responsibilities",
  );

  const requirements = normalizeListField(
    requestBody.requirements,
    "Requirements",
  );

  const skills = normalizeListField(requestBody.skills, "Skills");

  if (responsibilities !== undefined) {
    job.responsibilities = responsibilities;
  }

  if (requirements !== undefined) {
    job.requirements = requirements;
  }

  if (skills !== undefined) {
    job.skills = skills;
  }

  if (hasOwnField(requestBody, "salaryMin")) {
    job.salaryMin = normalizeOptionalNumber(
      requestBody.salaryMin,
      "Minimum salary",
    );
  }

  if (hasOwnField(requestBody, "salaryMax")) {
    job.salaryMax = normalizeOptionalNumber(
      requestBody.salaryMax,
      "Maximum salary",
    );
  }

  if (hasOwnField(requestBody, "applicationDeadline")) {
    job.applicationDeadline = validateApplicationDeadline(
      requestBody.applicationDeadline,
      requestBody.status || job.status,
    );
  }

  if (
    job.status === "Open" &&
    job.applicationDeadline &&
    job.applicationDeadline.getTime() < Date.now()
  ) {
    throw createBadRequestError(
      "An open job cannot have a past application deadline",
    );
  }
};

const handleJobControllerError = (error, res, fallbackMessage) => {
  console.error(fallbackMessage, error);

  if (error.name === "ValidationError") {
    const firstValidationMessage = Object.values(error.errors)[0]?.message;

    return res.status(400).json({
      success: false,
      message: firstValidationMessage || "Job information is invalid",
    });
  }

  if (error.name === "CastError") {
    return res.status(400).json({
      success: false,
      message: "Invalid job ID",
    });
  }

  return res.status(error.statusCode || 500).json({
    success: false,
    message: error.statusCode === 400 ? error.message : fallbackMessage,
  });
};

/**
 * Creates a new job for the authenticated recruiter.
 *
 * POST /api/jobs
 */
export const createJob = async (req, res) => {
  try {
    const recruiterProfile = await RecruiterProfile.findOne({
      user: req.user._id,
    });

    if (!recruiterProfile || !recruiterProfile.companyName) {
      return res.status(400).json({
        success: false,
        message:
          "Complete your recruiter and company profile before creating a job",
      });
    }

    const job = new Job({
      recruiter: req.user._id,
      company: recruiterProfile._id,
    });

    assignJobFields(job, req.body);

    await job.save();
    await populateJob(job);

    return res.status(201).json({
      success: true,
      message: "Job created successfully",
      job,
    });
  } catch (error) {
    return handleJobControllerError(error, res, "Unable to create job");
  }
};

/**
 * Returns all open jobs with search, filtering,
 * sorting and pagination.
 *
 * GET /api/jobs
 */
export const getJobs = async (req, res) => {
  try {
    const page = Math.max(Number.parseInt(req.query.page, 10) || 1, 1);

    const limit = Math.min(
      Math.max(Number.parseInt(req.query.limit, 10) || 6, 1),
      50,
    );

    const skip = (page - 1) * limit;

    const query = {
      status: "Open",
      isDeleted: false,
      applicationDeadline: {
        $gte: new Date(),
      },
    };

    const search = String(req.query.search || "").trim();

    if (search) {
      const safeSearch = escapeRegularExpression(search);
      const searchExpression = new RegExp(safeSearch, "i");

      query.$or = [
        {
          title: searchExpression,
        },
        {
          description: searchExpression,
        },
        {
          skills: searchExpression,
        },
        {
          location: searchExpression,
        },
      ];
    }

    const exactFilters = ["jobType", "workplaceType", "experienceLevel"];

    exactFilters.forEach((field) => {
      if (req.query[field]) {
        query[field] = req.query[field];
      }
    });

    if (req.query.location) {
      const safeLocation = escapeRegularExpression(
        String(req.query.location).trim(),
      );

      query.location = new RegExp(safeLocation, "i");
    }

    const sortingOptions = {
      newest: {
        createdAt: -1,
      },
      oldest: {
        createdAt: 1,
      },
      salaryLow: {
        salaryMin: 1,
        createdAt: -1,
      },
      salaryHigh: {
        salaryMax: -1,
        createdAt: -1,
      },
      deadline: {
        applicationDeadline: 1,
      },
    };

    const sort = sortingOptions[req.query.sort] || sortingOptions.newest;

    const [jobs, totalJobs] = await Promise.all([
      Job.find(query)
        .populate("recruiter", "name email role")
        .populate(
          "company",
          "companyName companyLogo companyWebsite location designation",
        )
        .sort(sort)
        .skip(skip)
        .limit(limit),

      Job.countDocuments(query),
    ]);

    const totalPages = Math.max(Math.ceil(totalJobs / limit), 1);

    return res.status(200).json({
      success: true,
      jobs,
      pagination: {
        currentPage: page,
        totalPages,
        totalJobs,
        pageSize: limit,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
      },
    });
  } catch (error) {
    return handleJobControllerError(error, res, "Unable to retrieve jobs");
  }
};

/**
 * Returns one public open job.
 *
 * GET /api/jobs/:id
 */
export const getJobById = async (req, res) => {
  try {
    const job = await Job.findOne({
      _id: req.params.id,
      status: "Open",
      isDeleted: false,
      applicationDeadline: {
        $gte: new Date(),
      },
    })
      .populate("recruiter", "name email role")
      .populate(
        "company",
        "companyName companyLogo companyWebsite companyDescription location designation",
      );

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Open job not found",
      });
    }

    return res.status(200).json({
      success: true,
      job,
    });
  } catch (error) {
    return handleJobControllerError(error, res, "Unable to retrieve job");
  }
};

/**
 * Returns every non-deleted job owned by the recruiter.
 *
 * GET /api/jobs/recruiter/my-jobs
 */
export const getMyJobs = async (req, res) => {
  try {
    const jobs = await Job.find({
      recruiter: req.user._id,
      isDeleted: false,
    })
      .populate("company", "companyName companyLogo location")
      .sort({
        createdAt: -1,
      });

    return res.status(200).json({
      success: true,
      jobs,
    });
  } catch (error) {
    return handleJobControllerError(
      error,
      res,
      "Unable to retrieve recruiter jobs",
    );
  }
};

/**
 * Returns one job owned by the recruiter.
 *
 * GET /api/jobs/recruiter/:id
 */
export const getRecruiterJobById = async (req, res) => {
  try {
    const job = await Job.findOne({
      _id: req.params.id,
      recruiter: req.user._id,
      isDeleted: false,
    }).populate("company", "companyName companyLogo companyWebsite location");

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found or you do not own this job",
      });
    }

    return res.status(200).json({
      success: true,
      job,
    });
  } catch (error) {
    return handleJobControllerError(
      error,
      res,
      "Unable to retrieve recruiter job",
    );
  }
};

/**
 * Updates a job owned by the recruiter.
 *
 * PUT /api/jobs/:id
 */
export const updateJob = async (req, res) => {
  try {
    const job = await Job.findOne({
      _id: req.params.id,
      recruiter: req.user._id,
      isDeleted: false,
    });

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found or you do not own this job",
      });
    }

    assignJobFields(job, req.body);

    await job.save();
    await populateJob(job);

    return res.status(200).json({
      success: true,
      message: "Job updated successfully",
      job,
    });
  } catch (error) {
    return handleJobControllerError(error, res, "Unable to update job");
  }
};

/**
 * Changes only the job status.
 *
 * PATCH /api/jobs/:id/status
 */
export const updateJobStatus = async (req, res) => {
  try {
    const allowedStatuses = ["Draft", "Open", "Closed"];

    if (!allowedStatuses.includes(req.body.status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid job status",
      });
    }

    const job = await Job.findOne({
      _id: req.params.id,
      recruiter: req.user._id,
      isDeleted: false,
    });

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found or you do not own this job",
      });
    }

    if (
      req.body.status === "Open" &&
      job.applicationDeadline.getTime() < Date.now()
    ) {
      return res.status(400).json({
        success: false,
        message: "Update the application deadline before reopening this job",
      });
    }

    job.status = req.body.status;

    await job.save();

    return res.status(200).json({
      success: true,
      message: `Job status changed to ${job.status}`,
      job,
    });
  } catch (error) {
    return handleJobControllerError(error, res, "Unable to change job status");
  }
};

/**
 * Soft-deletes a job owned by the recruiter.
 *
 * DELETE /api/jobs/:id
 */
export const deleteJob = async (req, res) => {
  try {
    const job = await Job.findOne({
      _id: req.params.id,
      recruiter: req.user._id,
      isDeleted: false,
    });

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found or you do not own this job",
      });
    }

    job.status = "Closed";
    job.isDeleted = true;
    job.deletedAt = new Date();

    await job.save();

    return res.status(200).json({
      success: true,
      message: "Job deleted successfully",
    });
  } catch (error) {
    return handleJobControllerError(error, res, "Unable to delete job");
  }
};
