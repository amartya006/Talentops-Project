import Notification from "../models/Notification.js";

/*
 * Notification creation is intentionally
 * best-effort.
 *
 * A notification failure should not cause a
 * successful application or interview operation
 * to fail.
 */
export const createNotification = async ({
  recipient,
  sender = null,
  type,
  title,
  message,
  relatedJob = null,
  relatedApplication = null,
  relatedInterview = null,
  actionUrl = "",
}) => {
  if (!recipient) {
    return null;
  }

  try {
    return await Notification.create({
      recipient,
      sender,
      type,
      title: String(title || "").trim(),
      message: String(message || "").trim(),
      relatedJob,
      relatedApplication,
      relatedInterview,
      actionUrl,
    });
  } catch (error) {
    console.error("Unable to create notification:", error);

    return null;
  }
};
