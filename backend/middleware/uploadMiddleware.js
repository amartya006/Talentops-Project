import fs from "fs";
import multer from "multer";
import path from "path";
import { fileURLToPath } from "url";

const currentFilePath = fileURLToPath(import.meta.url);
const currentDirectory = path.dirname(currentFilePath);

export const resumeUploadDirectory = path.resolve(
  currentDirectory,
  "../uploads/resumes",
);

// Ensures the upload directory exists before any file is uploaded.
fs.mkdirSync(resumeUploadDirectory, {
  recursive: true,
});

const storage = multer.diskStorage({
  destination: (req, file, callback) => {
    callback(null, resumeUploadDirectory);
  },

  filename: (req, file, callback) => {
    const uniqueFileName = ["resume", req.user._id.toString(), Date.now()].join(
      "-",
    );

    callback(null, `${uniqueFileName}.pdf`);
  },
});

const fileFilter = (req, file, callback) => {
  const extension = path.extname(file.originalname).toLowerCase();

  const isPdfExtension = extension === ".pdf";
  const isPdfMimeType = file.mimetype === "application/pdf";

  if (!isPdfExtension || !isPdfMimeType) {
    return callback(new Error("Only PDF resume files are allowed"));
  }

  callback(null, true);
};

const upload = multer({
  storage,

  fileFilter,

  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1,
  },
});

/**
 * Uploads one resume and converts Multer errors into API responses.
 */
export const uploadSingleResume = (req, res, next) => {
  const uploadMiddleware = upload.single("resume");

  uploadMiddleware(req, res, (error) => {
    if (!error) {
      return next();
    }

    if (error instanceof multer.MulterError) {
      if (error.code === "LIMIT_FILE_SIZE") {
        return res.status(400).json({
          success: false,
          message: "Resume size cannot exceed 5 MB",
        });
      }

      if (error.code === "LIMIT_FILE_COUNT") {
        return res.status(400).json({
          success: false,
          message: "Only one resume can be uploaded",
        });
      }

      if (error.code === "LIMIT_UNEXPECTED_FILE") {
        return res.status(400).json({
          success: false,
          message: "Unexpected resume upload field",
        });
      }

      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(400).json({
      success: false,
      message: error.message || "Unable to upload resume",
    });
  });
};
