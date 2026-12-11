import { useEffect, useState } from 'react';
import { Alert, Badge, Button, Col, Form, Modal, Row, Table } from 'react-bootstrap';
import api, { errMsg } from '../../api/axios';
import { Loader, Poster } from '../../components/Common';
import { fmtDate, fmtDuration } from '../../utils/format';

const empty = { title: '', description: '', genre: '', language: '', duration: '', cast: '', director: '', releaseDate: '', certificate: 'UA', poster: '', banner: '', isActive: true };

export default function AdminMovies() {
  const [movies, setMovies] = useState(null);
  const [form, setForm] = useState(null); // null = modal closed
  const [file, setFile] = useState(null);
  const [msg, setMsg] = useState(null);
  const [formErr, setFormErr] = useState('');

  const load = () => api.get('/movies', { params: { all: true } }).then((r) => setMovies(r.data));
  useEffect(() => {
    load();
  }, []);

  const open = (m) => {
    setFile(null);
    setFormErr('');
    setForm(
      m
        ? { ...m, genre: m.genre.join(', '), cast: m.cast.join(', '), releaseDate: m.releaseDate.slice(0, 10) }
        : empty
    );
  };

  const save = async (e) => {
    e.preventDefault();
    // multipart so an optional poster image can be uploaded with the details
    const fd = new FormData();
    ['title', 'description', 'genre', 'language', 'duration', 'cast', 'director', 'releaseDate', 'certificate', 'poster', 'banner', 'isActive'].forEach((k) => fd.append(k, form[k] ?? ''));
    if (file) fd.append('posterFile', file);
    try {
      if (form._id) await api.put(`/movies/${form._id}`, fd);
      else await api.post('/movies', fd);
      setForm(null);
      setMsg({ type: 'success', text: `Movie "${form.title}" saved` });
      load();
    } catch (err) {
      setFormErr(errMsg(err));
    }
  };

  const remove = async (m) => {
    if (!window.confirm(`Delete "${m.title}"? This cannot be undone.`)) return;
    try {
      await api.delete(`/movies/${m._id}`);
      setMsg({ type: 'success', text: 'Movie deleted' });
      load();
    } catch (err) {
      setMsg({ type: 'danger', text: errMsg(err) });
    }
  };

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  if (!movies) return <Loader />;
  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h3 className="mb-0">Movies</h3>
        <Button variant="danger" onClick={() => open(null)}>+ Add movie</Button>
      </div>
      {msg && <Alert variant={msg.type} dismissible onClose={() => setMsg(null)}>{msg.text}</Alert>}
      <Table hover responsive className="align-middle">
        <thead><tr><th style={{ width: 56 }} /><th>Title</th><th>Language</th><th>Duration</th><th>Release</th><th>Rating</th><th>Status</th><th /></tr></thead>
        <tbody>
          {movies.map((m) => (
            <tr key={m._id}>
              <td><div style={{ width: 40 }}><Poster movie={m} className="rounded" /></div></td>
              <td className="fw-semibold">{m.title}<div className="small text-secondary">{m.genre.join(', ')}</div></td>
              <td>{m.language}</td>
              <td>{fmtDuration(m.duration)}</td>
              <td>{fmtDate(m.releaseDate)}</td>
              <td>{m.rating || '—'}</td>
              <td><Badge bg={m.isActive ? 'success' : 'secondary'}>{m.isActive ? 'Active' : 'Hidden'}</Badge></td>
              <td className="text-end text-nowrap">
                <Button size="sm" variant="outline-light" className="me-1" onClick={() => open(m)}>Edit</Button>
                <Button size="sm" variant="outline-danger" onClick={() => remove(m)}>Delete</Button>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>

      <Modal show={!!form} onHide={() => setForm(null)} size="lg">
        {form && (
          <Form onSubmit={save}>
            <Modal.Header closeButton><Modal.Title>{form._id ? 'Edit movie' : 'Add movie'}</Modal.Title></Modal.Header>
            <Modal.Body>
              {formErr && <Alert variant="danger">{formErr}</Alert>}
              <Row className="g-3">
                <Col md={8}><Form.Label>Title</Form.Label><Form.Control required value={form.title} onChange={set('title')} /></Col>
                <Col md={4}><Form.Label>Language</Form.Label><Form.Control required value={form.language} onChange={set('language')} placeholder="e.g. Hindi" /></Col>
                <Col md={12}><Form.Label>Description</Form.Label><Form.Control as="textarea" rows={2} value={form.description} onChange={set('description')} /></Col>
                <Col md={6}><Form.Label>Genres (comma separated)</Form.Label><Form.Control value={form.genre} onChange={set('genre')} placeholder="Action, Drama" /></Col>
                <Col md={6}><Form.Label>Cast (comma separated)</Form.Label><Form.Control value={form.cast} onChange={set('cast')} /></Col>
                <Col md={4}><Form.Label>Director</Form.Label><Form.Control value={form.director} onChange={set('director')} /></Col>
                <Col md={3}><Form.Label>Duration (min)</Form.Label><Form.Control type="number" min={1} required value={form.duration} onChange={set('duration')} /></Col>
                <Col md={3}><Form.Label>Release date</Form.Label><Form.Control type="date" required value={form.releaseDate} onChange={set('releaseDate')} /></Col>
                <Col md={2}><Form.Label>Certificate</Form.Label><Form.Select value={form.certificate} onChange={set('certificate')}><option>U</option><option>UA</option><option>A</option></Form.Select></Col>
                <Col md={6}><Form.Label>Poster image URL</Form.Label><Form.Control value={form.poster} onChange={set('poster')} placeholder="https://…" /></Col>
                <Col md={6}><Form.Label>…or upload a poster</Form.Label><Form.Control type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => setFile(e.target.files[0])} /></Col>
                <Col md={12}><Form.Label>Banner image URL (wide, for the home carousel)</Form.Label><Form.Control value={form.banner || ''} onChange={set('banner')} placeholder="https://…" /></Col>
                <Col md={12}><Form.Check type="switch" id="active" label="Visible to users" checked={!!form.isActive} onChange={set('isActive')} /></Col>
              </Row>
            </Modal.Body>
            <Modal.Footer>
              <Button variant="outline-secondary" onClick={() => setForm(null)}>Cancel</Button>
              <Button type="submit" variant="danger">Save movie</Button>
            </Modal.Footer>
          </Form>
        )}
      </Modal>
    </>
  );
}
