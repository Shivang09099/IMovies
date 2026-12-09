import { useState } from 'react';
import { Alert, Button, Container, Form } from 'react-bootstrap';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { errMsg } from '../api/axios';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const user = await login(form.email, form.password);
      navigate(location.state?.from || (user.role === 'admin' ? '/admin' : '/'), { replace: true });
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Container style={{ maxWidth: 420 }} className="py-5">
      <div className="im-surface p-4">
        <h3 className="mb-1">Welcome back</h3>
        <p className="text-secondary mb-4">Log in to book your tickets.</p>
        {error && <Alert variant="danger">{error}</Alert>}
        <Form onSubmit={submit}>
          <Form.Group className="mb-3">
            <Form.Label>Email</Form.Label>
            <Form.Control type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </Form.Group>
          <Form.Group className="mb-4">
            <Form.Label>Password</Form.Label>
            <Form.Control type="password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          </Form.Group>
          <Button type="submit" variant="danger" className="w-100" disabled={busy}>
            {busy ? 'Logging in…' : 'Log in'}
          </Button>
        </Form>
        <p className="text-center text-secondary mt-3 mb-0">
          New to IMovies? <Link to="/register">Create an account</Link>
        </p>
      </div>
    </Container>
  );
}
