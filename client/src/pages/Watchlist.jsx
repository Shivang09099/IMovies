import { useEffect, useState } from 'react';
import { Col, Container, Row } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import MovieCard from '../components/MovieCard';
import { Loader } from '../components/Common';

export default function Watchlist() {
  const [movies, setMovies] = useState(null);

  useEffect(() => {
    api.get('/users/watchlist').then((r) => setMovies(r.data));
  }, []);

  if (!movies) return <Loader />;
  return (
    <Container className="py-4">
      <h3 className="mb-3">My watchlist</h3>
      {movies.length === 0 ? (
        <p className="text-secondary">Nothing saved yet. Open a movie and tap <em>Add to watchlist</em>. <Link to="/">Browse movies</Link></p>
      ) : (
        <Row xs={2} sm={3} md={4} lg={5} className="g-3">
          {movies.map((m) => <Col key={m._id}><MovieCard movie={m} /></Col>)}
        </Row>
      )}
    </Container>
  );
}
