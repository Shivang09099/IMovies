import { useEffect, useState } from 'react';
import { Button, Table } from 'react-bootstrap';
import api from '../../api/axios';
import { Loader } from '../../components/Common';
import { fmtDate } from '../../utils/format';

// Review moderation: admins can remove inappropriate reviews
export default function AdminReviews() {
  const [reviews, setReviews] = useState(null);
  const load = () => api.get('/reviews').then((r) => setReviews(r.data));
  useEffect(() => {
    load();
  }, []);

  const remove = async (r) => {
    if (!window.confirm(`Remove ${r.user?.name}'s review of ${r.movie?.title}?`)) return;
    await api.delete(`/reviews/${r._id}`);
    load();
  };

  if (!reviews) return <Loader />;
  return (
    <>
      <h3 className="mb-3">Reviews</h3>
      {reviews.length === 0 ? (
        <p className="text-secondary">No reviews yet.</p>
      ) : (
        <Table hover responsive className="align-middle">
          <thead><tr><th>Movie</th><th>User</th><th>Rating</th><th>Comment</th><th>Date</th><th /></tr></thead>
          <tbody>
            {reviews.map((r) => (
              <tr key={r._id}>
                <td>{r.movie?.title}</td>
                <td>{r.user?.name}</td>
                <td className="text-warning">{'★'.repeat(r.rating)}</td>
                <td style={{ maxWidth: 320 }}>{r.comment || <span className="text-secondary">—</span>}</td>
                <td>{fmtDate(r.createdAt)}</td>
                <td><Button size="sm" variant="outline-danger" onClick={() => remove(r)}>Remove</Button></td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
    </>
  );
}
