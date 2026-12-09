import { useEffect, useState } from 'react';
import { Alert, Button, Col, Form, ProgressBar, Row, Table } from 'react-bootstrap';
import api, { errMsg } from '../../api/axios';
import { Loader } from '../../components/Common';
import { fmtDateTime, rupees } from '../../utils/format';

const empty = { movie: '', theater: '', screen: 1, startTime: '', price: 200, premiumPrice: 300, rows: 8, seatsPerRow: 12 };

export default function AdminShows() {
  const [shows, setShows] = useState(null);
  const [movies, setMovies] = useState([]);
  const [theaters, setTheaters] = useState([]);
  const [form, setForm] = useState(empty);
  const [filter, setFilter] = useState('');
  const [msg, setMsg] = useState(null);

  const load = () => api.get('/shows').then((r) => setShows(r.data));
  useEffect(() => {
    load();
    api.get('/movies', { params: { all: true } }).then((r) => setMovies(r.data));
    api.get('/theaters').then((r) => setTheaters(r.data));
  }, []);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const theater = theaters.find((t) => t._id === form.theater);

  const save = async (e) => {
    e.preventDefault();
    try {
      await api.post('/shows', { ...form, startTime: new Date(form.startTime).toISOString() });
      setMsg({ type: 'success', text: 'Show added' });
      setForm({ ...empty, movie: form.movie, theater: form.theater });
      load();
    } catch (err) {
      setMsg({ type: 'danger', text: errMsg(err) });
    }
  };

  const remove = async (s) => {
    if (!window.confirm(`Delete the ${fmtDateTime(s.startTime)} show of ${s.movie.title}?`)) return;
    try {
      await api.delete(`/shows/${s._id}`);
      load();
    } catch (err) {
      setMsg({ type: 'danger', text: errMsg(err) });
    }
  };

  if (!shows) return <Loader />;
  const list = filter ? shows.filter((s) => s.movie._id === filter) : shows;

  return (
    <>
      <h3 className="mb-3">Shows</h3>
      {msg && <Alert variant={msg.type} dismissible onClose={() => setMsg(null)}>{msg.text}</Alert>}
      <Form onSubmit={save} className="im-surface p-3 mb-4">
        <h6>Add show</h6>
        <Row className="g-2">
          <Col md={4}>
            <Form.Label>Movie</Form.Label>
            <Form.Select required value={form.movie} onChange={set('movie')}>
              <option value="">Select movie</option>
              {movies.map((m) => <option key={m._id} value={m._id}>{m.title}</option>)}
            </Form.Select>
          </Col>
          <Col md={4}>
            <Form.Label>Theater</Form.Label>
            <Form.Select required value={form.theater} onChange={set('theater')}>
              <option value="">Select theater</option>
              {theaters.map((t) => <option key={t._id} value={t._id}>{t.name}, {t.city}</option>)}
            </Form.Select>
          </Col>
          <Col md={1}>
            <Form.Label>Screen</Form.Label>
            <Form.Control type="number" min={1} max={theater?.screens || 20} value={form.screen} onChange={set('screen')} />
          </Col>
          <Col md={3}>
            <Form.Label>Date & time</Form.Label>
            <Form.Control type="datetime-local" required value={form.startTime} onChange={set('startTime')} />
          </Col>
          <Col xs={6} md={2}><Form.Label>Classic ₹</Form.Label><Form.Control type="number" min={0} required value={form.price} onChange={set('price')} /></Col>
          <Col xs={6} md={2}><Form.Label>Premium ₹</Form.Label><Form.Control type="number" min={0} value={form.premiumPrice} onChange={set('premiumPrice')} /></Col>
          <Col xs={6} md={2}><Form.Label>Rows</Form.Label><Form.Control type="number" min={1} max={26} value={form.rows} onChange={set('rows')} /></Col>
          <Col xs={6} md={2}><Form.Label>Seats / row</Form.Label><Form.Control type="number" min={1} max={30} value={form.seatsPerRow} onChange={set('seatsPerRow')} /></Col>
          <Col md={4} className="d-flex align-items-end"><Button type="submit" variant="danger" className="w-100">Add show</Button></Col>
        </Row>
      </Form>

      <div className="d-flex justify-content-between align-items-center mb-2">
        <h6 className="mb-0">Upcoming shows ({list.length})</h6>
        <Form.Select size="sm" style={{ maxWidth: 260 }} value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="">All movies</option>
          {movies.map((m) => <option key={m._id} value={m._id}>{m.title}</option>)}
        </Form.Select>
      </div>
      <Table hover responsive className="align-middle">
        <thead><tr><th>Movie</th><th>Theater</th><th>When</th><th>Price</th><th style={{ width: 160 }}>Occupancy</th><th /></tr></thead>
        <tbody>
          {list.map((s) => {
            const total = s.rows * s.seatsPerRow;
            const pct = Math.round((s.bookedSeats.length / total) * 100);
            return (
              <tr key={s._id}>
                <td className="fw-semibold">{s.movie.title}</td>
                <td>{s.theater.name} <span className="text-secondary small">· Screen {s.screen}</span></td>
                <td>{fmtDateTime(s.startTime)}</td>
                <td>{rupees(s.price)}{s.premiumPrice ? ` / ${rupees(s.premiumPrice)}` : ''}</td>
                <td><ProgressBar now={pct} variant="danger" label={`${s.bookedSeats.length}/${total}`} style={{ height: 18 }} /></td>
                <td className="text-end"><Button size="sm" variant="outline-danger" onClick={() => remove(s)}>Delete</Button></td>
              </tr>
            );
          })}
        </tbody>
      </Table>
    </>
  );
}
