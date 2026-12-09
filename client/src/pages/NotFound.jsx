import { Container } from 'react-bootstrap';
import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <Container className="py-5 text-center">
      <h1 className="display-4 fw-bold">404</h1>
      <p className="text-secondary">This page doesn't exist.</p>
      <Link to="/" className="btn btn-danger">Back to movies</Link>
    </Container>
  );
}
