const formatDateTime = (dateValue) => {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(dateValue));
};

const ApplicationTimeline = ({ statusHistory = [] }) => {
  if (statusHistory.length === 0) {
    return <p>No status history available.</p>;
  }

  return (
    <div className="application-timeline">
      {statusHistory.map((historyItem) => (
        <div className="timeline-item" key={historyItem._id}>
          <div className="timeline-marker" />

          <div>
            <strong>{historyItem.status}</strong>

            <p>{formatDateTime(historyItem.changedAt)}</p>

            {historyItem.changedBy && (
              <p>Updated by {historyItem.changedBy.name}</p>
            )}

            {historyItem.note && <p>{historyItem.note}</p>}
          </div>
        </div>
      ))}
    </div>
  );
};

export default ApplicationTimeline;
