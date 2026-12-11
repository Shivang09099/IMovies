import { useEffect, useState } from 'react';
import { Alert, Carousel, Col, Container, Form, Row } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { FiSearch } from 'react-icons/fi';
import { FaPlay, FaStar } from 'react-icons/fa';
import api, { errMsg } from '../api/axios';
import MovieCard from '../components/MovieCard';
import { Loader } from '../components/Common';
import { fmtDuration } from '../utils/format';

// Landing page: banner carousel + browse movies with search and filters
export default function Home() {
  const [movies, setMovies] = useState([]);
  const [filters, setFilters] = useState({ genres: [], languages: [] });
  const [q, setQ] = useState({ search: '', genre: '', language: '', minRating: '', status: 'now' });
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/movies/filters').then((r) => setFilters(r.data)).catch(() => {});
    // Banner carousel: every movie that has a banner image, now-showing first
    api
      .get('/movies')
      .then((r) => {
        const later = (m) => (new Date(m.releaseDate) > new Date() ? 1 : 0);
        setFeatured(r.data.filter((m) => m.banner).sort((a, b) => later(a) - later(b)));
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      setLoading(true);
      const params = Object.fromEntries(Object.entries(q).filter(([, v]) => v));
      api
        .get('/movies', { params })
        .then((r) => {
          setMovies(r.data);
          setError('');
        })
        .catch((e) => setError(errMsg(e)))
        .finally(() => setLoading(false));
    }, 250); // small debounce while typing
    return () => clearTimeout(t);
  }, [q]);

  const set = (k) => (e) => setQ({ ...q, [k]: e.target.value });

  return (
    <>
      {featured.length > 0 ? (
        <Carousel fade interval={5000} pause="hover" className="im-carousel">
          {featured.map((m) => {
            const upcoming = new Date(m.releaseDate) > new Date();
            return (
              <Carousel.Item key={m._id}>
                <div className="im-banner">
                  <img src={m.banner} alt={`${m.title} banner`} />
                  <Container className="im-banner-content">
                    <div className="d-flex gap-2 mb-3 flex-wrap">
                      <span className="im-pill hot">{upcoming ? 'Coming soon' : 'Now showing'}</span>
                      <span className="im-pill">{m.certificate}</span>
                      <span className="im-pill">{m.language}</span>
                      {m.rating > 0 && <span className="im-pill"><FaStar className="text-warning" /> {m.rating}</span>}
                    </div>
                    <h1 className="mb-2">{m.title}</h1>
                    <div className="text-secondary mb-3">{m.genre.join(' • ')} · {fmtDuration(m.duration)}</div>
                    <p className="mb-4" style={{ color: '#d4d6ee' }}>{m.description}</p>
                    <div>
                      <Link to={`/movies/${m._id}`} className="btn btn-danger btn-lg px-4">
                        <FaPlay size={13} className="me-2" />
                        {upcoming ? 'View details' : 'Book tickets'}
                      </Link>
                    </div>
                  </Container>
                </div>
              </Carousel.Item>
            );
          })}
        </Carousel>
      ) : (
        <div className="im-banner d-flex align-items-center">
          <Container className="im-banner-content">
            <h1>Movie tickets, <span className="text-accent">made simple.</span></h1>
          </Container>
        </div>
      )}

      <Container>
        <div className="im-search">
          <FiSearch className="position-absolute text-secondary" style={{ left: 20, top: 18 }} size={18} />
          <Form.Control size="lg" placeholder="Search movies by title" value={q.search} onChange={set('search')} />
        </div>
      </Container>

      <Container className="mt-5">
        <h3 className="im-section-title mb-3">Browse movies</h3>
        <Row className="g-2 align-items-center mb-4">
          <Col xs="auto">
            <div className="im-seg">
              {[['now', 'Now showing'], ['upcoming', 'Coming soon'], ['', 'All']].map(([v, label]) => (
                <button key={label} className={q.status === v ? 'active' : ''} onClick={() => setQ({ ...q, status: v })}>
                  {label}
                </button>
              ))}
            </div>
          </Col>
          <Col xs={6} md={2}>
            <Form.Select size="sm" value={q.genre} onChange={set('genre')} aria-label="Genre">
              <option value="">All genres</option>
              {filters.genres.map((g) => <option key={g}>{g}</option>)}
            </Form.Select>
          </Col>
          <Col xs={6} md={2}>
            <Form.Select size="sm" value={q.language} onChange={set('language')} aria-label="Language">
              <option value="">All languages</option>
              {filters.languages.map((l) => <option key={l}>{l}</option>)}
            </Form.Select>
          </Col>
          <Col xs={6} md={2}>
            <Form.Select size="sm" value={q.minRating} onChange={set('minRating')} aria-label="Rating">
              <option value="">Any rating</option>
              <option value="4">4★ & up</option>
              <option value="3">3★ & up</option>
            </Form.Select>
          </Col>
        </Row>

        {error && <Alert variant="danger">{error}</Alert>}
        {loading ? (
          <Loader />
        ) : movies.length === 0 ? (
          <p className="text-secondary text-center py-5">No movies match your filters.</p>
        ) : (
          <Row xs={2} sm={3} md={4} lg={5} className="g-3">
            {movies.map((m) => (
              <Col key={m._id}>
                <MovieCard movie={m} />
              </Col>
            ))}
          </Row>
        )}
      </Container>
    </>
  );
}
