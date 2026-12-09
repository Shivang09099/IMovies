import { useEffect, useState } from 'react';
import { Alert, Badge, Button, Container } from 'react-bootstrap';
import { Link, useParams } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import api, { errMsg } from '../api/axios';
import { Loader } from '../components/Common';
import { fmtDateTime, rupees } from '../utils/format';

// E-ticket / booking confirmation page
export default function Ticket() {
  const { bookingId } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get(`/bookings/${bookingId}`).then((r) => setData(r.data)).catch((e) => setError(errMsg(e)));
  }, [bookingId]);

  if (error) return <Container className="py-5"><Alert variant="danger">{error}</Alert></Container>;
  if (!data) return <Loader />;
  const { booking, payment } = data;
  const { show } = booking;
  const ok = booking.status === 'confirmed';

  return (
    <Container className="py-5" style={{ maxWidth: 640 }}>
      {ok && <Alert variant="success">Booking confirmed! A confirmation has been sent to your email.</Alert>}
      <div className="im-ticket p-4">
        <div className="d-flex justify-content-between align-items-start gap-3">
          <div>
            <div className="text-secondary small">IMovies e-ticket</div>
            <h3 className="fw-bold mb-1">{show.movie.title}</h3>
            <div className="text-secondary">{show.movie.language}</div>
            <div className="mt-3">
              <div><strong>{fmtDateTime(show.startTime)}</strong></div>
              <div>{show.theater.name}, {show.theater.city} · Screen {show.screen}</div>
              <div className="mt-2">Seats: <strong>{booking.seats.join(', ')}</strong> ({booking.seats.length})</div>
            </div>
          </div>
          {ok && <div className="im-qr flex-shrink-0"><QRCodeSVG value={booking.bookingCode} size={116} /></div>}
        </div>
        <hr className="border-secondary" />
        <div className="d-flex justify-content-between flex-wrap gap-2 small">
          <span>Booking ID: <strong>{booking.bookingCode}</strong></span>
          <span>Status: <Badge bg={ok ? 'success' : booking.status === 'cancelled' ? 'secondary' : 'danger'}>{booking.status}</Badge></span>
        </div>
        <div className="d-flex justify-content-between flex-wrap gap-2 small mt-1">
          <span>Amount: <strong>{rupees(booking.totalAmount)}</strong></span>
          {payment && <span>Paid via {payment.method.toUpperCase()} · {payment.transactionId} {payment.status === 'refunded' && '(refunded)'}</span>}
        </div>
      </div>
      <div className="d-flex gap-2 mt-4">
        <Button as={Link} to="/bookings" variant="danger">My bookings</Button>
        <Button variant="outline-light" onClick={() => window.print()}>Print ticket</Button>
      </div>
    </Container>
  );
}
