import { useAuth } from "../context/AuthContext";

const CandidateDashboard = () => {
  const { user } = useAuth();

  return (
    <main className="dashboard-page">
      <h1>Candidate Dashboard</h1>

      <p>Welcome, {user.name}.</p>

      <p>
        You will eventually use this area to create your profile, browse jobs,
        apply for positions and track applications.
      </p>
    </main>
  );
};

export default CandidateDashboard;
