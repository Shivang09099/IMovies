import { Link } from 'react-router-dom';
import { FaStar } from 'react-icons/fa';
import { Poster } from './Common';
import { fmtDuration } from '../utils/format';

export default function MovieCard({ movie }) {
  const upcoming = new Date(movie.releaseDate) > new Date();
  return (
    <Link to={`/movies/${movie._id}`} className="im-card text-decoration-none">
      <div className="position-relative">
        <Poster movie={movie} />
        {upcoming && <span className="badge bg-warning text-dark position-absolute top-0 start-0 m-2">Coming soon</span>}
        {movie.rating > 0 && (
          <span className="badge bg-dark position-absolute bottom-0 end-0 m-2">
            <FaStar className="text-warning me-1" />
            {movie.rating}
          </span>
        )}
      </div>
      <div className="p-2">
        <div className="fw-semibold text-truncate">{movie.title}</div>
        <div className="small text-secondary text-truncate">
          {movie.language} · {movie.genre.join(', ')} · {fmtDuration(movie.duration)}
        </div>
      </div>
    </Link>
  );
}
