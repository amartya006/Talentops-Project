import { Link } from "react-router";

const NotFound = () => {
  return (
    <main className="page-message">
      <h1>404</h1>
      <h2>Page not found</h2>

      <p>The page you requested does not exist.</p>

      <Link className="primary-link" to="/">
        Return Home
      </Link>
    </main>
  );
};

export default NotFound;
