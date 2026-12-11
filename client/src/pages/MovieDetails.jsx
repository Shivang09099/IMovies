import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, Badge, Button, Col, Container, Form, Row } from 'react-bootstrap';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { FaHeart, FaRegHeart, FaStar } from 'react-icons/fa';
import api, { errMsg } from '../api/axios';
import { Loader, Poster } from '../components/Common';
import { useAuth } from '../context/AuthContext';
import { dayKey, fmtDate, fmtDuration, fmtTime, rupees } from '../utils/format';

export default function MovieDetails() {
  const { id } = useParams();
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [inWatchlist, setInWatchlist] = useState(false);
  const [day, setDay] = useState('');
  const [error, setError] = useState('');
  const [review, setReview] = useState({ rating: 0, comment: '' });
  const [msg, setMsg] = useState('');

  const loadReviews = useCallback(() => api.get(`/movies/${id}/reviews`).then((r) => setReviews(r.data)), [id]);

  useEffect(() => {
    api
      .get(`/movies/${id}`)
      .then((r) => {
        setData(r.data);
        if (r.data.shows.length) setDay(dayKey(r.data.shows[0].startTime));
      })
      .catch((e) => setError(errMsg(e)));
    loadReviews();
    if (user && !isAdmin) api.get('/users/watchlist').then((r) => setInWatchlist(r.data.some((m) => m._id === id)));
  }, [id, user, isAdmin, loadReviews]);

  // Group shows by day, then by theater
  const days = useMemo(() => [...new Set((data?.shows || []).map((s) => dayKey(s.startTime)))], [data]);
  const theatersForDay = useMemo(() => {
    const map = new Map();
    (data?.shows || [])
      .filter((s) => dayKey(s.startTime) === day)
      .forEach((s) => {
        const key = s.theater._id;
        if (!map.has(key)) map.set(key, { theater: s.theater, shows: [] });
        map.get(key).shows.push(s);
      });
    return [...map.values()];
  }, [data, day]);

  const myReview = reviews.find((r) => r.user?._id === user?._id);

  const toggleWatchlist = async () => {
    if (!user) return navigate('/login', { state: { from: `/movies/${id}` } });
    if (inWatchlist) await api.delete(`/users/watchlist/${id}`);
    else await api.post(`/users/watchlist/${id}`);
    setInWatchlist(!inWatchlist);
  };

  const submitReview = async (e) => {
    e.preventDefault();
    if (!review.rating) return setMsg('Please pick a star rating');
    try {
      await api.post(`/movies/${id}/reviews`, review);
      setMsg('Thanks for your review!');
      setReview({ rating: 0, comment: '' });
      loadReviews();
      const r = await api.get(`/movies/${id}`);
      setData(r.data);
    } catch (err) {
      setMsg(errMsg(err));
    }
  };

  if (error) return <Container className="py-5"><Alert variant="danger">{error}</Alert></Container>;
  if (!data) return <Loader />;
  const { movie } = data;
  const upcoming = new Date(movie.releaseDate) > new Date();

  return (
    <>
      {movie.banner && (
        <div className="im-backdrop">
          <img src={movie.banner} alt={`${movie.title} banner`} />
        </div>
      )}
    <Container className="py-4">
      <Row className="g-4">
        <Col md={3}>
          <div className={movie.banner ? 'im-details-poster' : ''}>
            <Poster movie={movie} className={movie.banner ? '' : 'rounded-3'} />
          </div>
        </Col>
        <Col md={9}>
          <h1 className="fw-bold mb-1 im-display">{movie.title}</h1>
          <div className="text-secondary mb-2">
            {movie.language} · {fmtDuration(movie.duration)} · {movie.certificate} · Release {fmtDate(movie.releaseDate)}
          </div>
          <div className="mb-3">
            {movie.genre.map((g) => <Badge key={g} bg="secondary" className="me-1">{g}</Badge>)}
            {movie.rating > 0 && (
              <span className="ms-2"><FaStar className="text-warning" /> {movie.rating}/5 <small className="text-secondary">({movie.reviewCount} reviews)</small></span>
            )}
          </div>
          <p>{movie.description}</p>
          {movie.director && <p className="mb-1"><span className="text-secondary">Director:</span> {movie.director}</p>}
          {movie.cast.length > 0 && <p><span className="text-secondary">Cast:</span> {movie.cast.join(', ')}</p>}
          {!isAdmin && (
            <Button variant="outline-light" size="sm" onClick={toggleWatchlist}>
              {inWatchlist ? <><FaHeart className="text-danger me-1" /> In watchlist</> : <><FaRegHeart className="me-1" /> Add to watchlist</>}
            </Button>
          )}
        </Col>
      </Row>

      <h4 className="mt-5 mb-3">Book tickets</h4>
      {data.shows.length === 0 ? (
        <p className="text-secondary">{upcoming ? 'Bookings open closer to the release date. Add it to your watchlist!' : 'No upcoming shows right now.'}</p>
      ) : (
        <>
          <div className="d-flex gap-2 flex-wrap mb-3">
            {days.map((d) => (
              <button key={d} className={`im-day ${d === day ? 'active' : ''}`} onClick={() => setDay(d)}>
                {fmtDate(`${d}T12:00:00`)}
              </button>
            ))}
          </div>
          {theatersForDay.map(({ theater, shows }) => (
            <div key={theater._id} className="im-surface p-3 mb-2">
              <div className="fw-semibold">{theater.name}</div>
              <div className="small text-secondary mb-2">{theater.address}, {theater.city}</div>
              <div className="d-flex gap-2 flex-wrap">
                {shows.map((s) => (
                  <button
                    key={s._id}
                    className="im-chip"
                    title={`From ${rupees(s.price)} · ${s.totalSeats - s.bookedSeats.length} seats left`}
                    onClick={() => navigate(`/shows/${s._id}/seats`)}
                    disabled={isAdmin}
                  >
                    {fmtTime(s.startTime)}
                    <div className="small fw-normal">{s.totalSeats - s.bookedSeats.length} left</div>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </>
      )}

      <h4 className="mt-5 mb-3">Reviews</h4>
      {user && !isAdmin && !upcoming && (
        <Form onSubmit={submitReview} className="im-surface p-3 mb-3">
          <div className="mb-2">
            {myReview ? 'Update your review: ' : 'Rate this movie: '}
            {[1, 2, 3, 4, 5].map((n) => (
              <button type="button" key={n} className={`star-btn ${n <= review.rating ? 'on' : ''}`} onClick={() => setReview({ ...review, rating: n })} aria-label={`${n} stars`}>
                ★
              </button>
            ))}
          </div>
          <Form.Control as="textarea" rows={2} placeholder="What did you think? (optional)" value={review.comment} onChange={(e) => setReview({ ...review, comment: e.target.value })} className="mb-2" />
          <Button type="submit" size="sm" variant="danger">Submit review</Button>
          {msg && <span className="ms-3 small">{msg}</span>}
        </Form>
      )}
      {!user && <p className="text-secondary"><Link to="/login" state={{ from: `/movies/${id}` }}>Log in</Link> to write a review.</p>}
      {reviews.length === 0 ? (
        <p className="text-secondary">No reviews yet.</p>
      ) : (
        reviews.map((r) => (
          <div key={r._id} className="border-bottom border-secondary-subtle py-2">
            <strong>{r.user?.name || 'User'}</strong> <span className="text-warning ms-1">{'★'.repeat(r.rating)}</span>
            <span className="text-secondary">{'★'.repeat(5 - r.rating)}</span>
            <small className="text-secondary ms-2">{fmtDate(r.createdAt)}</small>
            {r.comment && <div>{r.comment}</div>}
          </div>
        ))
      )}
    </Container>
    </>
  );
}
