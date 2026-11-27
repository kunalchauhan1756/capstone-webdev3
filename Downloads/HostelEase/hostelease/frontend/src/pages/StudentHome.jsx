import { useCallback, useEffect, useState } from 'react';
import { api } from '../api';
import Alert from '../components/Alert';
import StatusBadge from '../components/StatusBadge';
import { roomLabel } from '../components/roomLabel';

export default function StudentHome() {
  const [current, setCurrent] = useState(null);
  const [history, setHistory] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [msg, setMsg] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const [a, r] = await Promise.all([api.get('/allocations/me'), api.get('/rooms?vacant=true')]);
      setCurrent(a.data.current);
      setHistory(a.data.history);
      setRooms(r.data);
    } catch (e) {
      setMsg({ type: 'error', text: e.message });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const act = async (fn, okText) => {
    try {
      await fn();
      setMsg({ type: 'success', text: okText });
    } catch (e) {
      setMsg({ type: 'error', text: e.message });
    }
    load();
  };

  if (loading) return <p className="muted">Loading...</p>;

  return (
    <div>
      <h2>My Room</h2>
      <Alert msg={msg} />

      <section className="card">
        <h3>Current status</h3>
        {current ? (
          <div>
            <p><strong>{roomLabel(current.room)}</strong> <StatusBadge value={current.status} /></p>
            {current.status === 'requested' && (
              <>
                <p className="muted">Waiting for warden approval.</p>
                <button className="btn danger small" onClick={() => act(() => api.patch(`/allocations/${current._id}/cancel`), 'Request cancelled')}>Cancel request</button>
              </>
            )}
            {current.status === 'allotted' && (
              <>
                <p className="muted">Allotted on {new Date(current.allottedAt).toLocaleDateString()}</p>
                <button
                  className="btn danger small"
                  onClick={() => window.confirm('Vacate this room?') && act(() => api.patch(`/allocations/${current._id}/vacate`), 'Room vacated')}
                >
                  Vacate room
                </button>
              </>
            )}
          </div>
        ) : (
          <p className="muted">You have no room yet. Request one from the list below.</p>
        )}
      </section>

      {!current && (
        <section className="card">
          <h3>Available rooms</h3>
          {rooms.length === 0 ? (
            <p className="muted">No vacant rooms right now.</p>
          ) : (
            <div className="table-wrap">
              <table>
                <thead><tr><th>Hostel</th><th>Block</th><th>Room</th><th>Occupancy</th><th></th></tr></thead>
                <tbody>
                  {rooms.map((r) => (
                    <tr key={r._id}>
                      <td>{r.hostel?.name}</td>
                      <td>{r.block}</td>
                      <td>{r.roomNumber}</td>
                      <td>{r.occupied}/{r.capacity}</td>
                      <td>
                        <button className="btn small" onClick={() => act(() => api.post('/allocations', { roomId: r._id }), 'Room requested')}>Request</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      <section className="card">
        <h3>History</h3>
        {history.length === 0 ? (
          <p className="muted">No past requests.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Room</th><th>Status</th><th>Date</th></tr></thead>
              <tbody>
                {history.map((h) => (
                  <tr key={h._id}>
                    <td>{roomLabel(h.room)}</td>
                    <td><StatusBadge value={h.status} /></td>
                    <td>{new Date(h.updatedAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
