import { useEffect, useState } from 'react';
import { Alert, Button, Col, Form, Row, Table } from 'react-bootstrap';
import api, { errMsg } from '../../api/axios';
import { Loader } from '../../components/Common';

const empty = { name: '', city: '', address: '', screens: 1 };

export default function AdminTheaters() {
  const [theaters, setTheaters] = useState(null);
  const [form, setForm] = useState(empty);
  const [msg, setMsg] = useState(null);

  const load = () => api.get('/theaters').then((r) => setTheaters(r.data));
  useEffect(() => {
    load();
  }, []);

  const save = async (e) => {
    e.preventDefault();
    try {
      if (form._id) await api.put(`/theaters/${form._id}`, form);
      else await api.post('/theaters', form);
      setMsg({ type: 'success', text: `Theater "${form.name}" saved` });
      setForm(empty);
      load();
    } catch (err) {
      setMsg({ type: 'danger', text: errMsg(err) });
    }
  };

  const remove = async (t) => {
    if (!window.confirm(`Delete ${t.name}?`)) return;
    try {
      await api.delete(`/theaters/${t._id}`);
      load();
    } catch (err) {
      setMsg({ type: 'danger', text: errMsg(err) });
    }
  };

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  if (!theaters) return <Loader />;

  return (
    <>
      <h3 className="mb-3">Theaters</h3>
      {msg && <Alert variant={msg.type} dismissible onClose={() => setMsg(null)}>{msg.text}</Alert>}
      <Form onSubmit={save} className="im-surface p-3 mb-4">
        <h6>{form._id ? 'Edit theater' : 'Add theater'}</h6>
        <Row className="g-2 align-items-end">
          <Col md={3}><Form.Label>Name</Form.Label><Form.Control required value={form.name} onChange={set('name')} /></Col>
          <Col md={2}><Form.Label>City</Form.Label><Form.Control required value={form.city} onChange={set('city')} /></Col>
          <Col md={4}><Form.Label>Address</Form.Label><Form.Control value={form.address} onChange={set('address')} /></Col>
          <Col md={1}><Form.Label>Screens</Form.Label><Form.Control type="number" min={1} value={form.screens} onChange={set('screens')} /></Col>
          <Col md={2} className="d-flex gap-1">
            <Button type="submit" variant="danger" className="flex-grow-1">{form._id ? 'Update' : 'Add'}</Button>
            {form._id && <Button variant="outline-secondary" onClick={() => setForm(empty)}>✕</Button>}
          </Col>
        </Row>
      </Form>
      <Table hover responsive className="align-middle">
        <thead><tr><th>Name</th><th>City</th><th>Address</th><th>Screens</th><th /></tr></thead>
        <tbody>
          {theaters.map((t) => (
            <tr key={t._id}>
              <td className="fw-semibold">{t.name}</td><td>{t.city}</td><td>{t.address}</td><td>{t.screens}</td>
              <td className="text-end text-nowrap">
                <Button size="sm" variant="outline-light" className="me-1" onClick={() => setForm(t)}>Edit</Button>
                <Button size="sm" variant="outline-danger" onClick={() => remove(t)}>Delete</Button>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
    </>
  );
}
