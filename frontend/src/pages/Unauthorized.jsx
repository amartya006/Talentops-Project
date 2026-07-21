import { Link } from "react-router";

const Unauthorized = () => {
  return (
    <main className="page-message">
      <h1>403 — Unauthorized</h1>

      <p>You do not have permission to access this page.</p>

      <Link to="/dashboard">Return to dashboard</Link>
    </main>
  );
};

export default Unauthorized;
