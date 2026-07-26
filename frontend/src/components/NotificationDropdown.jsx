import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";

import api from "../api/axios";
import NotificationItem from "./NotificationItem";

const NotificationDropdown = () => {
  const navigate = useNavigate();

  const [isOpen, setIsOpen] = useState(false);

  const [notifications, setNotifications] = useState([]);

  const [unreadCount, setUnreadCount] = useState(0);

  const [loading, setLoading] = useState(false);

  const fetchUnreadCount = async () => {
    try {
      const response = await api.get("/notifications/unread-count");

      setUnreadCount(response.data.unreadCount);
    } catch (error) {
      console.error("Unable to load notification count:", error);
    }
  };

  const fetchNotifications = async () => {
    setLoading(true);

    try {
      const response = await api.get("/notifications", {
        params: {
          page: 1,
          limit: 5,
        },
      });

      setNotifications(response.data.notifications);
    } catch (error) {
      console.error("Unable to load notifications:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUnreadCount();
  }, []);

  const handleToggle = async () => {
    const nextOpenState = !isOpen;

    setIsOpen(nextOpenState);

    if (nextOpenState) {
      await fetchNotifications();
    }
  };

  const handleOpenNotification = async (notification) => {
    try {
      if (!notification.isRead) {
        await api.patch(`/notifications/${notification._id}/read`);

        setNotifications((currentNotifications) =>
          currentNotifications.map((item) =>
            item._id === notification._id
              ? {
                  ...item,
                  isRead: true,
                }
              : item,
          ),
        );

        setUnreadCount((currentCount) => Math.max(currentCount - 1, 0));
      }
    } catch (error) {
      console.error("Unable to mark notification as read:", error);
    }

    setIsOpen(false);

    navigate(notification.actionUrl || "/notifications");
  };

  const handleMarkAllRead = async () => {
    try {
      await api.patch("/notifications/read-all");

      setNotifications((currentNotifications) =>
        currentNotifications.map((notification) => ({
          ...notification,
          isRead: true,
        })),
      );

      setUnreadCount(0);
    } catch (error) {
      console.error("Unable to mark notifications as read:", error);
    }
  };

  return (
    <div className="notification-dropdown">
      <button
        className="notification-trigger"
        type="button"
        onClick={handleToggle}
        aria-label="Notifications"
      >
        🔔
        {unreadCount > 0 && (
          <span className="notification-count">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="notification-menu">
          <div className="notification-menu-heading">
            <h2>Notifications</h2>

            {unreadCount > 0 && (
              <button type="button" onClick={handleMarkAllRead}>
                Mark all read
              </button>
            )}
          </div>

          {loading ? (
            <p>Loading notifications...</p>
          ) : notifications.length === 0 ? (
            <p>No notifications found.</p>
          ) : (
            <div className="notification-menu-list">
              {notifications.map((notification) => (
                <NotificationItem
                  key={notification._id}
                  notification={notification}
                  onOpen={handleOpenNotification}
                />
              ))}
            </div>
          )}

          <Link
            className="notification-view-all"
            to="/notifications"
            onClick={() => setIsOpen(false)}
          >
            View all notifications
          </Link>
        </div>
      )}
    </div>
  );
};

export default NotificationDropdown;
