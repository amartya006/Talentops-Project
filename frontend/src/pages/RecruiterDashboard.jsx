import { useAuth } from "../context/AuthContext";

const RecruiterDashboard = () => {
  const { user } = useAuth();

  return (
    <main className="dashboard-page">
      <h1>Recruiter Dashboard</h1>

      <p>Welcome, {user.name}.</p>

      <p>
        You will eventually use this area to create jobs, manage applicants and
        schedule interviews.
      </p>
    </main>
  );
};

export default RecruiterDashboard;
