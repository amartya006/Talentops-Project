import { Navigate } from "react-router";

import { useAuth } from "../context/AuthContext";

const Dashboard = () => {
  const { user } = useAuth();

  if (user.role === "candidate") {
    return <Navigate to="/candidate" replace />;
  }

  if (user.role === "recruiter") {
    return <Navigate to="/recruiter" replace />;
  }

  if (user.role === "admin") {
    return <Navigate to="/admin" replace />;
  }

  return <Navigate to="/unauthorized" replace />;
};

export default Dashboard;
