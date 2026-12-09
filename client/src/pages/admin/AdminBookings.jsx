import { useEffect, useState } from 'react';
import { Alert, Badge, Button, Form, Table } from 'react-bootstrap';
import api, { errMsg } from '../../api/axios';
import { Loader } from '../../components/Common';
import { fmtDateTime, rupees } from '../../utils/format';

const color = { confirmed: 'success', cancelled: 'secondary', failed: 'danger', pending: 'warning' };

export default function AdminBookings() {
  const [bookings, setBookings] = useState(null);
  const [status, setStatus] = useState('');
  const [msg, setMsg] = useState(null);

  const load = () => api.get('/bookings', { params: status ? { status } : {} }).then((r) => setBookings(r.data));
  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  const cancel = async (b) => {
    if (!window.confirm(`Cancel booking ${b.bookingCode} for ${b.user?.name} and refund ${rupees(b.totalAmount)}?`)) return;
    try {
      await api.put(`/bookings/${b._id}/cancel`);
      setMsg({ type: 'success', text: 'Booking cancelled and refunded' });
      load();
    } catch (err) {
      setMsg({ type: 'danger', text: errMsg(err) });
    }
  };

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h3 className="mb-0">Bookings</h3>
        <Form.Select size="sm" style={{ maxWidth: 200 }} value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          <option value="confirmed">Confirmed</option>
          <option value="cancelled">Cancelled</option>
          <option value="failed">Failed</option>
        </Form.Select>
      </div>
      {msg && <Alert variant={msg.type} dismissible onClose={() => setMsg(null)}>{msg.text}</Alert>}
      {!bookings ? (
        <Loader />
      ) : bookings.length === 0 ? (
        <p className="text-secondary">No bookings found.</p>
      ) : (
        <Table hover responsive className="align-middle small">
          <thead><tr><th>Booking</th><th>User</th><th>Movie / Show</th><th>Seats</th><th>Amount</th><th>Status</th><th /></tr></thead>
          <tbody>
            {bookings.map((b) => (
              <tr key={b._id}>
                <td>{b.bookingCode}<div className="text-secondary">{fmtDateTime(b.createdAt)}</div></td>
                <td>{b.user?.name}<div className="text-secondary">{b.user?.email}</div></td>
                <td>{b.show?.movie?.title}<div className="text-secondary">{b.show?.theater?.name} · {b.show && fmtDateTime(b.show.startTime)}</div></td>
                <td>{b.seats.join(', ')}</td>
                <td>{rupees(b.totalAmount)}</td>
                <td><Badge bg={color[b.status]}>{b.status}</Badge></td>
                <td>{b.status === 'confirmed' && <Button size="sm" variant="outline-danger" onClick={() => cancel(b)}>Cancel</Button>}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
    </>
  );
}
