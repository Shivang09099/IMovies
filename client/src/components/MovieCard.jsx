import { Link } from 'react-router-dom';
import { FaStar } from 'react-icons/fa';
import { Poster } from './Common';
import { fmtDuration } from '../utils/format';

export default function MovieCard({ movie }) {
  const upcoming = new Date(movie.releaseDate) > new Date();
  return (
    <Link to={`/movies/${movie._id}`} className="im-card text-decoration-none">
      <Poster movie={movie} />
      <div className="position-absolute top-0 start-0 end-0 d-flex justify-content-between p-2">
        {upcoming ? <span className="im-pill hot">Coming soon</span> : <span className="im-pill">{movie.certificate}</span>}
        {movie.rating > 0 && (
          <span className="im-rating">
            <FaStar className="text-warning me-1" />
            {movie.rating}
          </span>
        )}
      </div>
      <div className="im-card-overlay">
        <div className="fw-semibold text-truncate">{movie.title}</div>
        <div className="small text-secondary text-truncate">
          {movie.language} · {movie.genre.join(', ')} · {fmtDuration(movie.duration)}
        </div>
        <span className="btn btn-danger btn-sm w-100 mt-2 im-book">{upcoming ? 'View details' : 'Book now'}</span>
      </div>
    </Link>
  );
}
