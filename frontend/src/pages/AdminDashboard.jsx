import { useAuth } from "../context/AuthContext";

const AdminDashboard = () => {
  const { user } = useAuth();

  return (
    <main className="dashboard-page">
      <h1>Admin Dashboard</h1>

      <p>Welcome, {user.name}.</p>

      <p>
        You will eventually use this area to manage users, jobs, applications
        and platform analytics.
      </p>
    </main>
  );
};

export default AdminDashboard;
