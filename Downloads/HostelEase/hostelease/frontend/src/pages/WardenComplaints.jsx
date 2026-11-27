import { useCallback, useEffect, useState } from 'react';
import { api } from '../api';
import Alert from '../components/Alert';
import StatusBadge from '../components/StatusBadge';
import { roomLabel } from '../components/roomLabel';
import { CATEGORIES } from './StudentComplaints';

function ComplaintRow({ complaint, onSave }) {
  const [status, setStatus] = useState(complaint.status);
  const [remarks, setRemarks] = useState(complaint.remarks || '');
  const changed = status !== complaint.status || remarks !== (complaint.remarks || '');

  return (
    <tr>
      <td>{complaint.title}<br /><small className="muted">{complaint.description}</small></td>
      <td>{complaint.student?.name}<br /><small className="muted">{roomLabel(complaint.room)}</small></td>
      <td>{complaint.category}</td>
      <td><StatusBadge value={complaint.priority} /></td>
      <td>
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="open">open</option>
          <option value="in_progress">in progress</option>
          <option value="resolved">resolved</option>
        </select>
      </td>
      <td><input value={remarks} maxLength={300} onChange={(e) => setRemarks(e.target.value)} placeholder="Remarks" /></td>
      <td><button className="btn small" disabled={!changed} onClick={() => onSave(complaint._id, { status, remarks })}>Save</button></td>
    </tr>
  );
}

export default function WardenComplaints() {
  const [filters, setFilters] = useState({ status: '', category: '', priority: '' });
  const [items, setItems] = useState([]);
  const [msg, setMsg] = useState(null);

  const load = useCallback(async () => {
    const qs = Object.entries(filters).filter(([, v]) => v).map(([k, v]) => `${k}=${v}`).join('&');
    try {
      const res = await api.get(`/complaints${qs ? `?${qs}` : ''}`);
      setItems(res.data);
    } catch (e) {
      setMsg({ type: 'error', text: e.message });
    }
  }, [filters]);

  useEffect(() => { load(); }, [load]);

  const onFilter = (e) => setFilters({ ...filters, [e.target.name]: e.target.value });

  const save = async (id, body) => {
    try {
      await api.patch(`/complaints/${id}`, body);
      setMsg({ type: 'success', text: 'Complaint updated' });
      load();
    } catch (e) {
      setMsg({ type: 'error', text: e.message });
    }
  };

  return (
    <div>
      <h2>Complaints</h2>
      <Alert msg={msg} />
      <div className="toolbar">
        <select name="status" value={filters.status} onChange={onFilter}>
          <option value="">all status</option>
          <option value="open">open</option>
          <option value="in_progress">in progress</option>
          <option value="resolved">resolved</option>
        </select>
        <select name="category" value={filters.category} onChange={onFilter}>
          <option value="">all categories</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select name="priority" value={filters.priority} onChange={onFilter}>
          <option value="">all priorities</option>
          <option value="low">low</option>
          <option value="medium">medium</option>
          <option value="high">high</option>
        </select>
      </div>

      <section className="card">
        {items.length === 0 ? (
          <p className="muted">No complaints found.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Complaint</th><th>Student / Room</th><th>Category</th><th>Priority</th><th>Status</th><th>Remarks</th><th></th></tr></thead>
              <tbody>
                {items.map((c) => (
                  <ComplaintRow key={`${c._id}-${c.updatedAt}`} complaint={c} onSave={save} />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
