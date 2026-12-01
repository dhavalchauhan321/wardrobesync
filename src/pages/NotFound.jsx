import { Link } from "react-router-dom";
import { Compass } from "lucide-react";
import "./NotFound.css";

export default function NotFound() {
  return (
    <main className="notfound-page">
      <div className="notfound-card">
        <div className="notfound-icon">
          <Compass size={34} />
        </div>
        <div className="small-heading">ERROR 404</div>
        <h1>
          Page <span className="rose">not found.</span>
        </h1>
        <p>
          The page you are looking for doesn&rsquo;t exist or may have been
          moved. Let&rsquo;s get you back to your wardrobe.
        </p>
        <div className="notfound-actions">
          <Link to="/" className="btn btn-primary">
            Back to Home
          </Link>
          <Link to="/dashboard" className="btn btn-outline">
            Go to Dashboard
          </Link>
        </div>
      </div>
    </main>
  );
}
