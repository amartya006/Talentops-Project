import { Link, useNavigate } from "react-router";
import NotificationDropdown from "./NotificationDropdown";

import { useAuth } from "../context/AuthContext";

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <header className="navbar">
      <Link className="brand" to="/">
        TalentOps
      </Link>

      <nav className="nav-links">
        {user ? (
          <>
            <Link to="/dashboard">Dashboard</Link>

            {user.role === "candidate" && (
              <>
                <Link to="/candidate">Candidate Area</Link>

                <Link to="/candidate/profile">Profile</Link>

                <Link to="/candidate/applications">My Applications</Link>

                <Link to="/candidate/interviews">My Interviews</Link>
              </>
            )}

            {user.role === "recruiter" && (
              <>
                <Link to="/recruiter">Recruiter Area</Link>

                <Link to="/recruiter/profile">Profile</Link>

                <Link to="/recruiter/jobs">Manage Jobs</Link>

                <Link to="/recruiter/applications">Applications</Link>

                <Link to="/recruiter/interviews">Interviews</Link>
              </>
            )}

            {user?.role === "admin" && (
              <>
                <Link to="/admin">Admin Dashboard</Link>

                <Link to="/admin/users">Manage Users</Link>

                <Link to="/admin/jobs">Moderate Jobs</Link>
              </>
            )}

            <Link to="/jobs">Jobs</Link>

            <span className="user-label">
              {user.name} ({user.role})
            </span>

            {user && <NotificationDropdown />}

            <button
              className="link-button"
              type="button"
              onClick={handleLogout}
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </nav>
    </header>
  );
};

export default Navbar;
