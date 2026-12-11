import { Navigate, useLocation } from 'react-router-dom';
import { Spinner } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';

export function Footer() {
  return (
    <footer className="im-footer text-center py-4 mt-5">
      <small>© {new Date().getFullYear()} <span className="text-accent fw-semibold">IMovies</span> — Movie ticket booking made simple. Photos from Unsplash.</small>
    </footer>
  );
}

// Role-based route protection
export function ProtectedRoute({ children, role }) {
  const { user } = useAuth();
  const location = useLocation();
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (role && user.role !== role) return <Navigate to="/" replace />;
  return children;
}

export function Loader() {
  return (
    <div className="text-center py-5">
      <Spinner animation="border" variant="danger" />
    </div>
  );
}

// Shows the movie poster, or a coloured placeholder with the title if there is none
export function Poster({ movie, className = '' }) {
  if (movie?.poster) return <img src={movie.poster} alt={movie.title} className={`im-poster ${className}`} />;
  const hue = [...(movie?.title || 'x')].reduce((h, c) => h + c.charCodeAt(0), 0) % 360;
  return (
    <div
      className={`im-poster im-poster-fallback ${className}`}
      style={{ background: `linear-gradient(160deg, hsl(${hue} 70% 35%), hsl(${(hue + 60) % 360} 70% 15%))` }}
    >
      <span>{movie?.title}</span>
    </div>
  );
}
