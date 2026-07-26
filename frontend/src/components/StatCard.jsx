const StatCard = ({ title, value, description }) => {
  return (
    <article className="stat-card">
      <p className="stat-card-title">{title}</p>

      <strong className="stat-card-value">{value}</strong>

      {description && <p className="stat-card-description">{description}</p>}
    </article>
  );
};

export default StatCard;
