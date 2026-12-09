import { useEffect, useState } from 'react';
import { Alert, Col, Container, Form, Row } from 'react-bootstrap';
import { FiSearch } from 'react-icons/fi';
import api, { errMsg } from '../api/axios';
import MovieCard from '../components/MovieCard';
import { Loader } from '../components/Common';

// Landing page: hero + browse movies with search and filters
export default function Home() {
  const [movies, setMovies] = useState([]);
  const [filters, setFilters] = useState({ genres: [], languages: [] });
  const [q, setQ] = useState({ search: '', genre: '', language: '', minRating: '', status: 'now' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/movies/filters').then((r) => setFilters(r.data)).catch(() => {});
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
      <section className="im-hero">
        <Container>
          <h1 className="display-5">Movie tickets, made simple.</h1>
          <p className="lead text-secondary mb-4">
            Browse what's playing, pick your show and seats with live availability, and get your e-ticket in seconds.
          </p>
          <div className="position-relative" style={{ maxWidth: 520 }}>
            <FiSearch className="position-absolute text-secondary" style={{ left: 14, top: 13 }} />
            <Form.Control size="lg" placeholder="Search movies by title" value={q.search} onChange={set('search')} style={{ paddingLeft: 40 }} />
          </div>
        </Container>
      </section>

      <Container className="mt-4">
        <Row className="g-2 align-items-center mb-4">
          <Col xs="auto">
            <div className="btn-group">
              {[['now', 'Now showing'], ['upcoming', 'Coming soon'], ['', 'All']].map(([v, label]) => (
                <button key={label} className={`btn btn-sm ${q.status === v ? 'btn-danger' : 'btn-outline-secondary'}`} onClick={() => setQ({ ...q, status: v })}>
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
