import Notification from "../models/Notification.js";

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
  const totalPages = Math.max(Math.ceil(totalItems / limit), 1);

  return {
    currentPage: page,
    totalPages,
    totalItems,
    pageSize: limit,
    hasNextPage: page < totalPages,
    hasPreviousPage: page > 1,
  };
};

const handleNotificationError = (error, res, fallbackMessage) => {
  console.error(fallbackMessage, error);

  if (error.name === "CastError") {
    return res.status(400).json({
      success: false,
      message: "Invalid notification ID",
    });
  }

  return res.status(500).json({
    success: false,
    message: fallbackMessage,
  });
};

/**
 * Returns notifications belonging to the
 * authenticated user.
 *
 * GET /api/notifications
 */
export const getNotifications = async (req, res) => {
  try {
    const { page, limit, skip } = parsePagination(req.query);

    const query = {
      recipient: req.user._id,
    };

    if (req.query.unreadOnly === "true") {
      query.isRead = false;
    }

    const [notifications, totalItems] = await Promise.all([
      Notification.find(query)
        .populate("sender", "name role")
        .sort({
          createdAt: -1,
        })
        .skip(skip)
        .limit(limit),

      Notification.countDocuments(query),
    ]);

    return res.status(200).json({
      success: true,
      notifications,
      pagination: buildPagination({
        page,
        limit,
        totalItems,
      }),
    });
  } catch (error) {
    return handleNotificationError(
      error,
      res,
      "Unable to retrieve notifications",
    );
  }
};

/**
 * Returns the unread notification count.
 *
 * GET /api/notifications/unread-count
 */
export const getUnreadNotificationCount = async (req, res) => {
  try {
    const unreadCount = await Notification.countDocuments({
      recipient: req.user._id,
      isRead: false,
    });

    return res.status(200).json({
      success: true,
      unreadCount,
    });
  } catch (error) {
    return handleNotificationError(
      error,
      res,
      "Unable to retrieve unread notification count",
    );
  }
};

/**
 * Marks one owned notification as read.
 *
 * PATCH /api/notifications/:id/read
 */
export const markNotificationAsRead = async (req, res) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      {
        _id: req.params.id,
        recipient: req.user._id,
      },
      {
        $set: {
          isRead: true,
          readAt: new Date(),
        },
      },
      {
        new: true,
      },
    ).populate("sender", "name role");

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: "Notification not found or you do not own it",
      });
    }

    return res.status(200).json({
      success: true,
      notification,
    });
  } catch (error) {
    return handleNotificationError(
      error,
      res,
      "Unable to mark notification as read",
    );
  }
};

/**
 * Marks every notification belonging to the
 * authenticated user as read.
 *
 * PATCH /api/notifications/read-all
 */
export const markAllNotificationsAsRead = async (req, res) => {
  try {
    const result = await Notification.updateMany(
      {
        recipient: req.user._id,
        isRead: false,
      },
      {
        $set: {
          isRead: true,
          readAt: new Date(),
        },
      },
    );

    return res.status(200).json({
      success: true,
      message: "All notifications marked as read",
      updatedCount: result.modifiedCount,
    });
  } catch (error) {
    return handleNotificationError(
      error,
      res,
      "Unable to mark notifications as read",
    );
  }
};

/**
 * Deletes one owned notification.
 *
 * DELETE /api/notifications/:id
 */
export const deleteNotification = async (req, res) => {
  try {
    const notification = await Notification.findOneAndDelete({
      _id: req.params.id,
      recipient: req.user._id,
    });

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: "Notification not found or you do not own it",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Notification deleted successfully",
    });
  } catch (error) {
    return handleNotificationError(error, res, "Unable to delete notification");
  }
};
