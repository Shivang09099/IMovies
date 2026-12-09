import { useState } from 'react';
import { Alert, Button, Container, Form } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { errMsg } from '../api/axios';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm) return setError('Passwords do not match');
    if (form.phone && !/^\d{10}$/.test(form.phone)) return setError('Phone number must be 10 digits');
    setBusy(true);
    setError('');
    try {
      await register({ name: form.name, email: form.email, phone: form.phone, password: form.password });
      navigate('/');
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Container style={{ maxWidth: 460 }} className="py-5">
      <div className="im-surface p-4">
        <h3 className="mb-1">Create your account</h3>
        <p className="text-secondary mb-4">Book tickets, save favourites and track your bookings.</p>
        {error && <Alert variant="danger">{error}</Alert>}
        <Form onSubmit={submit}>
          <Form.Group className="mb-3">
            <Form.Label>Full name</Form.Label>
            <Form.Control required value={form.name} onChange={set('name')} />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label>Email</Form.Label>
            <Form.Control type="email" required value={form.email} onChange={set('email')} />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label>Phone (optional)</Form.Label>
            <Form.Control inputMode="numeric" value={form.phone} onChange={set('phone')} placeholder="10-digit mobile number" />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label>Password</Form.Label>
            <Form.Control type="password" required minLength={6} value={form.password} onChange={set('password')} />
            <Form.Text className="text-secondary">At least 6 characters.</Form.Text>
          </Form.Group>
          <Form.Group className="mb-4">
            <Form.Label>Confirm password</Form.Label>
            <Form.Control type="password" required value={form.confirm} onChange={set('confirm')} />
          </Form.Group>
          <Button type="submit" variant="danger" className="w-100" disabled={busy}>
            {busy ? 'Creating account…' : 'Sign up'}
          </Button>
        </Form>
        <p className="text-center text-secondary mt-3 mb-0">
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </div>
    </Container>
  );
}
