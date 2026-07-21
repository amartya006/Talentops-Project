const JobFilters = ({ filters, onChange, onReset }) => {
  const handleChange = (event) => {
    const { name, value } = event.target;

    onChange({
      ...filters,
      [name]: value,
    });
  };

  return (
    <section className="job-filters">
      <div>
        <label htmlFor="search">Search</label>
        <input
          id="search"
          name="search"
          value={filters.search}
          onChange={handleChange}
          placeholder="Title, skill or keyword"
        />
      </div>

      <div>
        <label htmlFor="location">Location</label>
        <input
          id="location"
          name="location"
          value={filters.location}
          onChange={handleChange}
          placeholder="Bengaluru"
        />
      </div>

      <div>
        <label htmlFor="jobType">Job type</label>
        <select
          id="jobType"
          name="jobType"
          value={filters.jobType}
          onChange={handleChange}
        >
          <option value="">All</option>
          <option value="Full-time">Full-time</option>
          <option value="Part-time">Part-time</option>
          <option value="Internship">Internship</option>
          <option value="Contract">Contract</option>
        </select>
      </div>

      <div>
        <label htmlFor="workplaceType">Workplace</label>

        <select
          id="workplaceType"
          name="workplaceType"
          value={filters.workplaceType}
          onChange={handleChange}
        >
          <option value="">All</option>
          <option value="Remote">Remote</option>
          <option value="Hybrid">Hybrid</option>
          <option value="On-site">On-site</option>
        </select>
      </div>

      <div>
        <label htmlFor="experienceLevel">Experience</label>

        <select
          id="experienceLevel"
          name="experienceLevel"
          value={filters.experienceLevel}
          onChange={handleChange}
        >
          <option value="">All</option>
          <option value="Fresher">Fresher</option>
          <option value="Entry Level">Entry Level</option>
          <option value="Mid Level">Mid Level</option>
          <option value="Senior Level">Senior Level</option>
          <option value="Lead">Lead</option>
        </select>
      </div>

      <div>
        <label htmlFor="sort">Sort by</label>

        <select
          id="sort"
          name="sort"
          value={filters.sort}
          onChange={handleChange}
        >
          <option value="newest">Newest</option>
          <option value="oldest">Oldest</option>
          <option value="salaryHigh">Highest salary</option>
          <option value="salaryLow">Lowest salary</option>
          <option value="deadline">Deadline</option>
        </select>
      </div>

      <button className="secondary-button" type="button" onClick={onReset}>
        Reset filters
      </button>
    </section>
  );
};

export default JobFilters;
