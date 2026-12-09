import { useEffect, useState } from 'react';
import { Alert, Badge, Button, Container, Nav } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import api, { errMsg } from '../api/axios';
import { Loader, Poster } from '../components/Common';
import { fmtDateTime, rupees } from '../utils/format';

const statusColor = { confirmed: 'success', cancelled: 'secondary', failed: 'danger' };

export default function MyBookings() {
  const [bookings, setBookings] = useState(null);
  const [tab, setTab] = useState('upcoming');
  const [msg, setMsg] = useState(null);

  const load = () => api.get('/bookings/my').then((r) => setBookings(r.data)).catch((e) => setMsg({ type: 'danger', text: errMsg(e) }));
  useEffect(() => {
    load();
  }, []);

  const cancel = async (b) => {
    if (!window.confirm(`Cancel booking ${b.bookingCode} for ${b.show.movie.title}? ${rupees(b.totalAmount)} will be refunded.`)) return;
    try {
      await api.put(`/bookings/${b._id}/cancel`);
      setMsg({ type: 'success', text: 'Booking cancelled. Your refund has been initiated.' });
      load();
    } catch (e) {
      setMsg({ type: 'danger', text: errMsg(e) });
    }
  };

  if (!bookings) return <Loader />;
  const now = new Date();
  const list = bookings.filter((b) => {
    const future = new Date(b.show.startTime) > now;
    return tab === 'upcoming' ? future && b.status === 'confirmed' : !(future && b.status === 'confirmed');
  });

  return (
    <Container className="py-4" style={{ maxWidth: 900 }}>
      <h3 className="mb-3">My bookings</h3>
      <Nav variant="pills" activeKey={tab} onSelect={setTab} className="mb-3">
        <Nav.Item><Nav.Link eventKey="upcoming">Upcoming</Nav.Link></Nav.Item>
        <Nav.Item><Nav.Link eventKey="history">History</Nav.Link></Nav.Item>
      </Nav>
      {msg && <Alert variant={msg.type} dismissible onClose={() => setMsg(null)}>{msg.text}</Alert>}
      {list.length === 0 ? (
        <p className="text-secondary py-4">
          {tab === 'upcoming' ? <>No upcoming bookings. <Link to="/">Find a movie</Link></> : 'No past bookings yet.'}
        </p>
      ) : (
        list.map((b) => {
          const canCancel = b.status === 'confirmed' && new Date(b.show.startTime).getTime() - now.getTime() > 2 * 3600000;
          return (
            <div key={b._id} className="im-surface p-3 mb-3 d-flex gap-3 align-items-center">
              <div style={{ width: 64 }} className="flex-shrink-0"><Poster movie={b.show.movie} className="rounded" /></div>
              <div className="flex-grow-1">
                <div className="fw-semibold">{b.show.movie.title} <Badge bg={statusColor[b.status]} className="ms-1">{b.status}</Badge></div>
                <div className="small text-secondary">{b.show.theater.name}, {b.show.theater.city} · {fmtDateTime(b.show.startTime)}</div>
                <div className="small">Seats {b.seats.join(', ')} · {rupees(b.totalAmount)} · <span className="text-secondary">{b.bookingCode}</span></div>
              </div>
              <div className="d-flex flex-column gap-2">
                {b.status === 'confirmed' && <Button as={Link} to={`/tickets/${b._id}`} size="sm" variant="danger">View ticket</Button>}
                {canCancel && tab === 'upcoming' && <Button size="sm" variant="outline-secondary" onClick={() => cancel(b)}>Cancel</Button>}
              </div>
            </div>
          );
        })
      )}
    </Container>
  );
}
