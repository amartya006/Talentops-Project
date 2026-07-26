const formatNotificationDate = (value) => {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
};

const NotificationItem = ({ notification, onOpen, onDelete }) => {
  return (
    <article
      className={`notification-item ${notification.isRead ? "" : "unread"}`}
    >
      <button
        className="notification-content"
        type="button"
        onClick={() => onOpen(notification)}
      >
        <strong>{notification.title}</strong>

        <p>{notification.message}</p>

        <span>{formatNotificationDate(notification.createdAt)}</span>
      </button>

      {onDelete && (
        <button
          className="notification-delete"
          type="button"
          aria-label="Delete notification"
          onClick={() => onDelete(notification._id)}
        >
          ×
        </button>
      )}
    </article>
  );
};

export default NotificationItem;
