import { useEffect, useState } from 'react';
import { Badge, Table } from 'react-bootstrap';
import api from '../../api/axios';
import { Loader } from '../../components/Common';
import { fmtDate } from '../../utils/format';

export default function AdminUsers() {
  const [users, setUsers] = useState(null);
  useEffect(() => {
    api.get('/admin/users').then((r) => setUsers(r.data));
  }, []);

  if (!users) return <Loader />;
  return (
    <>
      <h3 className="mb-3">Users</h3>
      <Table hover responsive className="align-middle">
        <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Role</th><th>Joined</th></tr></thead>
        <tbody>
          {users.map((u) => (
            <tr key={u._id}>
              <td>{u.name}</td>
              <td>{u.email}</td>
              <td>{u.phone || '—'}</td>
              <td><Badge bg={u.role === 'admin' ? 'danger' : 'secondary'}>{u.role}</Badge></td>
              <td>{fmtDate(u.createdAt)}</td>
            </tr>
          ))}
        </tbody>
      </Table>
    </>
  );
}
