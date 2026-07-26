import { useEffect, useState } from "react";
import { useNavigate } from "react-router";

import api from "../api/axios";
import NotificationItem from "../components/NotificationItem";

const Notifications = () => {
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState([]);

  const [unreadOnly, setUnreadOnly] = useState(false);

  const [page, setPage] = useState(1);

  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
  });

  const [loading, setLoading] = useState(true);

  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const fetchNotifications = async () => {
      setLoading(true);
      setErrorMessage("");

      try {
        const response = await api.get("/notifications", {
          params: {
            unreadOnly,
            page,
            limit: 12,
          },
        });

        setNotifications(response.data.notifications);

        setPagination(response.data.pagination);
      } catch (error) {
        setErrorMessage(
          error.response?.data?.message || "Unable to load notifications",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchNotifications();
  }, [unreadOnly, page]);

  const handleOpen = async (notification) => {
    if (!notification.isRead) {
      try {
        await api.patch(`/notifications/${notification._id}/read`);
      } catch (error) {
        console.error("Unable to mark notification as read:", error);
      }
    }

    navigate(notification.actionUrl || "/notifications");
  };

  const handleDelete = async (notificationId) => {
    try {
      await api.delete(`/notifications/${notificationId}`);

      setNotifications((currentNotifications) =>
        currentNotifications.filter(
          (notification) => notification._id !== notificationId,
        ),
      );
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message || "Unable to delete notification",
      );
    }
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
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message || "Unable to mark notifications as read",
      );
    }
  };

  return (
    <main className="notifications-page">
      <div className="page-heading">
        <div>
          <h1>Notifications</h1>

          <p>View updates about applications and interviews.</p>
        </div>

        <div className="notification-page-actions">
          <label>
            <input
              type="checkbox"
              checked={unreadOnly}
              onChange={(event) => {
                setUnreadOnly(event.target.checked);

                setPage(1);
              }}
            />
            Unread only
          </label>

          <button
            className="secondary-button"
            type="button"
            onClick={handleMarkAllRead}
          >
            Mark all read
          </button>
        </div>
      </div>

      {errorMessage && <p className="error-message">{errorMessage}</p>}

      {loading ? (
        <p className="page-message">Loading notifications...</p>
      ) : notifications.length === 0 ? (
        <div className="empty-state">
          <h2>No notifications found</h2>
        </div>
      ) : (
        <>
          <section className="notification-page-list">
            {notifications.map((notification) => (
              <NotificationItem
                key={notification._id}
                notification={notification}
                onOpen={handleOpen}
                onDelete={handleDelete}
              />
            ))}
          </section>

          <div className="pagination-controls">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((currentPage) => currentPage - 1)}
            >
              Previous
            </button>

            <span>
              Page {pagination.currentPage} of {pagination.totalPages}
            </span>

            <button
              type="button"
              disabled={page >= pagination.totalPages}
              onClick={() => setPage((currentPage) => currentPage + 1)}
            >
              Next
            </button>
          </div>
        </>
      )}
    </main>
  );
};

export default Notifications;
