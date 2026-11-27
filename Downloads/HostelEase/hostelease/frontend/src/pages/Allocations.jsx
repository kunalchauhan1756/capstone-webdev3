import { useCallback, useEffect, useState } from 'react';
import { api } from '../api';
import Alert from '../components/Alert';
import StatusBadge from '../components/StatusBadge';
import { roomLabel } from '../components/roomLabel';

export default function Allocations() {
  const [status, setStatus] = useState('requested');
  const [items, setItems] = useState([]);
  const [msg, setMsg] = useState(null);

  const load = useCallback(async () => {
    try {
      const res = await api.get(`/allocations${status ? `?status=${status}` : ''}`);
      setItems(res.data);
    } catch (e) {
      setMsg({ type: 'error', text: e.message });
    }
  }, [status]);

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

  return (
    <div>
      <h2>Room Allocations</h2>
      <Alert msg={msg} />
      <div className="toolbar">
        <label>Filter</label>
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">all</option>
          <option value="requested">requested</option>
          <option value="allotted">allotted</option>
          <option value="rejected">rejected</option>
          <option value="cancelled">cancelled</option>
          <option value="vacated">vacated</option>
        </select>
      </div>

      <section className="card">
        {items.length === 0 ? (
          <p className="muted">Nothing to show.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Student</th><th>Roll no</th><th>Room</th><th>Occupancy</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                {items.map((a) => (
                  <tr key={a._id}>
                    <td>{a.student?.name}<br /><small className="muted">{a.student?.email}</small></td>
                    <td>{a.student?.rollNo || '—'}</td>
                    <td>{roomLabel(a.room)}</td>
                    <td>{a.room ? `${a.room.occupied}/${a.room.capacity}` : '—'}</td>
                    <td><StatusBadge value={a.status} /></td>
                    <td className="actions">
                      {a.status === 'requested' && (
                        <>
                          <button className="btn small" onClick={() => act(() => api.patch(`/allocations/${a._id}/allot`), 'Room allotted')}>Allot</button>
                          <button className="btn small danger" onClick={() => act(() => api.patch(`/allocations/${a._id}/reject`, {}), 'Request rejected')}>Reject</button>
                        </>
                      )}
                      {a.status === 'allotted' && (
                        <button
                          className="btn small danger"
                          onClick={() => window.confirm('Vacate this student?') && act(() => api.patch(`/allocations/${a._id}/vacate`), 'Room vacated')}
                        >
                          Vacate
                        </button>
                      )}
                    </td>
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
