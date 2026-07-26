const AnalyticsBarList = ({ title, items = [] }) => {
  const maximumCount = Math.max(...items.map((item) => item.count), 1);

  return (
    <section className="dashboard-panel">
      <h2>{title}</h2>

      {items.length === 0 ? (
        <p>No analytics available.</p>
      ) : (
        <div className="analytics-list">
          {items.map((item) => {
            const widthPercentage = (item.count / maximumCount) * 100;

            return (
              <div
                className="analytics-row"
                key={item.jobId || item.label || item.title}
              >
                <div className="analytics-heading">
                  <span>{item.title || item.label}</span>

                  <strong>{item.count}</strong>
                </div>

                <div className="analytics-track">
                  <div
                    className="analytics-fill"
                    style={{
                      width: `${widthPercentage}%`,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default AnalyticsBarList;
