const ApplicationStatusBadge = ({ status }) => {
  const statusClass = status.toLowerCase().replace(/\s+/g, "-");

  return <span className={`application-status ${statusClass}`}>{status}</span>;
};

export default ApplicationStatusBadge;
