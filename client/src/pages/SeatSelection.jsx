import { useCallback, useEffect, useState } from 'react';
import { Alert, Button, Container } from 'react-bootstrap';
import { useNavigate, useParams } from 'react-router-dom';
import api, { errMsg } from '../api/axios';
import { Loader } from '../components/Common';
import { fmtDateTime, rupees } from '../utils/format';

const MAX_SEATS = 10;

// Real-time seat selection: the seat map refreshes every 5 seconds so seats taken
// or held by other users show up without reloading.
export default function SeatSelection() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [map, setMap] = useState(null);
  const [selected, setSelected] = useState([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(
    () =>
      api
        .get(`/shows/${id}/seats`)
        .then((r) => {
          setMap(r.data);
          // Drop any selected seat that somebody else just took
          const taken = new Set([...r.data.booked, ...r.data.lockedByOthers]);
          setSelected((sel) => sel.filter((s) => !taken.has(s)));
        })
        .catch((e) => setError(errMsg(e))),
    [id]
  );

  useEffect(() => {
    load();
    const t = setInterval(load, 5000);
    return () => clearInterval(t);
  }, [load]);

  if (!map) return error ? <Container className="py-5"><Alert variant="danger">{error}</Alert></Container> : <Loader />;

  const { show, booked, lockedByOthers } = map;
  const bookedSet = new Set(booked);
  const heldSet = new Set(lockedByOthers);
  const rows = Array.from({ length: show.rows }, (_, i) => String.fromCharCode(65 + i));
  const aisleAfter = Math.floor(show.seatsPerRow / 2);
  const isPremium = (row) => show.premiumPrice && row.charCodeAt(0) - 65 >= show.rows - 2;
  const priceOf = (seat) => (isPremium(seat[0]) ? show.premiumPrice : show.price);
  const total = selected.reduce((s, seat) => s + priceOf(seat), 0);

  const toggle = (seat) => {
    setError('');
    if (selected.includes(seat)) setSelected(selected.filter((s) => s !== seat));
    else if (selected.length >= MAX_SEATS) setError(`You can select up to ${MAX_SEATS} seats`);
    else setSelected([...selected, seat]);
  };

  const proceed = async () => {
    setBusy(true);
    setError('');
    try {
      await api.post(`/shows/${id}/lock`, { seats: selected }); // hold seats for a few minutes
      const { data: booking } = await api.post('/bookings', { showId: id, seats: selected });
      navigate(`/checkout/${booking._id}`);
    } catch (e) {
      setError(errMsg(e));
      load();
    } finally {
      setBusy(false);
    }
  };

  return (
    <Container className="py-4" style={{ paddingBottom: 110 }}>
      <h4 className="mb-0">{show.movie.title}</h4>
      <div className="text-secondary mb-4">
        {show.theater.name}, {show.theater.city} · Screen {show.screen} · {fmtDateTime(show.startTime)}
      </div>

      {error && <Alert variant="danger">{error}</Alert>}

      <div className="im-surface p-3 p-md-4 overflow-auto">
        <div style={{ minWidth: show.seatsPerRow * 36 + 60 }}>
          <div className="im-screen" />
          <div className="text-center small text-secondary mb-4">SCREEN THIS WAY</div>
          {rows.map((row) => (
            <div key={row}>
              {isPremium(row) && row.charCodeAt(0) - 65 === show.rows - 2 && (
                <div className="text-center small text-warning my-2">PREMIUM · {rupees(show.premiumPrice)}</div>
              )}
              {row === 'A' && <div className="text-center small text-secondary mb-2">CLASSIC · {rupees(show.price)}</div>}
              <div className="im-seat-row">
                <span className="im-row-label">{row}</span>
                {Array.from({ length: show.seatsPerRow }, (_, i) => {
                  const seat = `${row}${i + 1}`;
                  const isBooked = bookedSet.has(seat);
                  const isHeld = heldSet.has(seat);
                  const cls = ['im-seat', isPremium(row) && 'premium', selected.includes(seat) && 'selected', isBooked && 'booked', isHeld && 'held']
                    .filter(Boolean)
                    .join(' ');
                  return (
                    <span key={seat} className="d-flex">
                      <button className={cls} disabled={isBooked || isHeld} onClick={() => toggle(seat)} title={isBooked ? `${seat} booked` : isHeld ? `${seat} on hold` : `${seat} · ${rupees(priceOf(seat))}`}>
                        {i + 1}
                      </button>
                      {i + 1 === aisleAfter && <span className="im-gap" />}
                    </span>
                  );
                })}
                <span className="im-row-label">{row}</span>
              </div>
            </div>
          ))}
        </div>
        <div className="im-legend text-center mt-4">
          <span><i /> Available</span>
          <span><i style={{ background: '#2e8b57', borderColor: '#2e8b57' }} /> Selected</span>
          <span><i style={{ background: '#5a3a1a', borderColor: '#5a3a1a' }} /> On hold</span>
          <span><i style={{ background: '#2c2f4d', borderColor: '#2c2f4d' }} /> Booked</span>
        </div>
      </div>

      {selected.length > 0 && (
        <div className="position-fixed bottom-0 start-0 end-0 im-navbar py-3" style={{ borderTop: '1px solid rgba(255,255,255,0.09)' }}>
          <Container className="d-flex align-items-center justify-content-between">
            <div>
              <div className="fw-semibold">{selected.length} seat(s): {[...selected].sort().join(', ')}</div>
              <div className="text-secondary small">Total {rupees(total)}</div>
            </div>
            <Button variant="danger" size="lg" disabled={busy} onClick={proceed}>
              {busy ? 'Holding seats…' : `Pay ${rupees(total)}`}
            </Button>
          </Container>
        </div>
      )}
    </Container>
  );
}
