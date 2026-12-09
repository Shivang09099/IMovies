import { useEffect, useState } from 'react';
import { Alert, Button, Col, Container, Form, Row } from 'react-bootstrap';
import { useNavigate, useParams } from 'react-router-dom';
import api, { errMsg } from '../api/axios';
import { Loader, Poster } from '../components/Common';
import { fmtDateTime, rupees } from '../utils/format';

const LOCK_MINUTES = 5; // must match SEAT_LOCK_MINUTES on the server

// Payment page. The gateway is simulated (no real money moves): in production this
// is where Razorpay / Stripe checkout would open.
export default function Checkout() {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const [booking, setBooking] = useState(null);
  const [method, setMethod] = useState('upi');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [left, setLeft] = useState(LOCK_MINUTES * 60);

  useEffect(() => {
    api
      .get(`/bookings/${bookingId}`)
      .then((r) => {
        if (r.data.booking.status === 'confirmed') return navigate(`/tickets/${bookingId}`, { replace: true });
        setBooking(r.data.booking);
        const ends = new Date(r.data.booking.createdAt).getTime() + LOCK_MINUTES * 60000;
        setLeft(Math.max(0, Math.round((ends - Date.now()) / 1000)));
      })
      .catch((e) => setError(errMsg(e)));
  }, [bookingId, navigate]);

  useEffect(() => {
    const t = setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, []);

  const pay = async (simulateFailure = false) => {
    setBusy(true);
    setError('');
    try {
      await api.post(`/bookings/${bookingId}/pay`, { method, simulateFailure });
      navigate(`/tickets/${bookingId}`, { replace: true });
    } catch (e) {
      setError(errMsg(e));
      setBooking((b) => ({ ...b, status: 'failed' }));
    } finally {
      setBusy(false);
    }
  };

  if (!booking) return error ? <Container className="py-5"><Alert variant="danger">{error}</Alert></Container> : <Loader />;
  const { show } = booking;
  const expired = left === 0;
  const done = booking.status !== 'pending';

  return (
    <Container className="py-4" style={{ maxWidth: 860 }}>
      <h3 className="mb-4">Checkout</h3>
      <Row className="g-4">
        <Col md={7}>
          <div className="im-surface p-4">
            <h5 className="mb-3">Payment method</h5>
            {[
              ['upi', 'UPI', 'Google Pay, PhonePe, Paytm UPI'],
              ['card', 'Credit / Debit card', 'Visa, Mastercard, RuPay'],
              ['wallet', 'Wallet', 'Paytm, Amazon Pay'],
            ].map(([v, label, hint]) => (
              <Form.Check key={v} type="radio" id={`pm-${v}`} name="pm" className="mb-2" checked={method === v} onChange={() => setMethod(v)} disabled={done} label={<><strong>{label}</strong> <span className="text-secondary small">— {hint}</span></>} />
            ))}
            <Alert variant="secondary" className="small mt-3 mb-3">
              Demo payment gateway: no real payment is taken. Use <em>Simulate failure</em> to test what happens when a payment is declined.
            </Alert>
            {error && <Alert variant="danger">{error}</Alert>}
            {done ? (
              <Button variant="outline-light" onClick={() => navigate(`/shows/${show._id}/seats`)}>Select seats again</Button>
            ) : (
              <div className="d-flex gap-2">
                <Button variant="danger" size="lg" disabled={busy || expired} onClick={() => pay(false)}>
                  {busy ? 'Processing…' : `Pay ${rupees(booking.totalAmount)}`}
                </Button>
                <Button variant="outline-secondary" disabled={busy || expired} onClick={() => pay(true)}>Simulate failure</Button>
              </div>
            )}
            {!done && (
              <div className={`small mt-3 ${left < 60 ? 'text-danger' : 'text-secondary'}`}>
                {expired ? 'Your seat hold has expired. Please select seats again.' : `Seats held for ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`}
              </div>
            )}
          </div>
        </Col>
        <Col md={5}>
          <div className="im-surface p-3">
            <div className="d-flex gap-3">
              <div style={{ width: 80 }}><Poster movie={show.movie} className="rounded" /></div>
              <div>
                <div className="fw-semibold">{show.movie.title}</div>
                <div className="small text-secondary">{show.theater.name}, {show.theater.city}</div>
                <div className="small text-secondary">Screen {show.screen} · {fmtDateTime(show.startTime)}</div>
              </div>
            </div>
            <hr />
            <div className="d-flex justify-content-between"><span>Seats</span><span>{booking.seats.join(', ')}</span></div>
            <div className="d-flex justify-content-between"><span>Tickets</span><span>{booking.seats.length}</span></div>
            <hr />
            <div className="d-flex justify-content-between fw-bold fs-5"><span>Total</span><span>{rupees(booking.totalAmount)}</span></div>
          </div>
        </Col>
      </Row>
    </Container>
  );
}
