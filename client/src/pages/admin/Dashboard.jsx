import { useEffect, useState } from 'react';
import { Alert, Col, Row, Table } from 'react-bootstrap';
import api, { errMsg } from '../../api/axios';
import { Loader } from '../../components/Common';
import { rupees } from '../../utils/format';

export default function Dashboard() {
  const [s, setS] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/admin/stats').then((r) => setS(r.data)).catch((e) => setError(errMsg(e)));
  }, []);

  if (error) return <Alert variant="danger">{error}</Alert>;
  if (!s) return <Loader />;
  const max = Math.max(1, ...s.revenueByMovie.map((m) => m.revenue));

  const cards = [
    ['Total revenue', rupees(s.revenue)],
    ['Confirmed bookings', s.confirmedBookings],
    ['Cancelled bookings', s.cancelledBookings],
    ['Registered users', s.users],
    ['Movies', s.movies],
    ['Theaters', s.theaters],
    ['Upcoming shows', s.upcomingShows],
  ];

  return (
    <>
      <h3 className="mb-4">Admin dashboard</h3>
      <Row xs={2} lg={4} className="g-3 mb-4">
        {cards.map(([label, v]) => (
          <Col key={label}>
            <div className="im-stat">
              <div className="text-secondary small">{label}</div>
              <div className="v">{v}</div>
            </div>
          </Col>
        ))}
      </Row>
      <div className="im-surface p-3">
        <h5 className="mb-3">Revenue by movie</h5>
        {s.revenueByMovie.length === 0 ? (
          <p className="text-secondary mb-0">No confirmed bookings yet.</p>
        ) : (
          <Table hover responsive className="mb-0 align-middle">
            <thead><tr><th>Movie</th><th>Tickets</th><th>Revenue</th><th style={{ width: '40%' }} /></tr></thead>
            <tbody>
              {s.revenueByMovie.map((m) => (
                <tr key={m.movie}>
                  <td>{m.movie}</td>
                  <td>{m.tickets}</td>
                  <td>{rupees(m.revenue)}</td>
                  <td><div className="im-bar" style={{ width: `${(m.revenue / max) * 100}%` }} /></td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </div>
    </>
  );
}
