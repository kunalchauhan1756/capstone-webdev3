import { useCallback, useEffect, useState } from 'react';
import { api } from '../api';
import Alert from '../components/Alert';
import StatusBadge from '../components/StatusBadge';

export const CATEGORIES = ['electrical', 'plumbing', 'furniture', 'cleaning', 'internet', 'other'];
const empty = { title: '', description: '', category: 'electrical', priority: 'medium' };

export default function StudentComplaints() {
  const [form, setForm] = useState(empty);
  const [complaints, setComplaints] = useState([]);
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await api.get('/complaints/me');
      setComplaints(res.data);
    } catch (e) {
      setMsg({ type: 'error', text: e.message });
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api.post('/complaints', form);
      setForm(empty);
      setMsg({ type: 'success', text: 'Complaint submitted' });
      load();
    } catch (err) {
      setMsg({ type: 'error', text: err.message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <h2>Maintenance Complaints</h2>
      <Alert msg={msg} />

      <section className="card">
        <h3>Raise a complaint</h3>
        <form onSubmit={onSubmit} className="grid">
          <div className="span2">
            <label>Title</label>
            <input name="title" value={form.title} onChange={onChange} required minLength={3} maxLength={100} />
          </div>
          <div>
            <label>Category</label>
            <select name="category" value={form.category} onChange={onChange}>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label>Priority</label>
            <select name="priority" value={form.priority} onChange={onChange}>
              <option value="low">low</option>
              <option value="medium">medium</option>
              <option value="high">high</option>
            </select>
          </div>
          <div className="span2">
            <label>Description</label>
            <textarea name="description" rows={3} value={form.description} onChange={onChange} required minLength={5} maxLength={500} />
          </div>
          <div className="span2">
            <button className="btn" disabled={busy}>{busy ? 'Submitting...' : 'Submit complaint'}</button>
          </div>
        </form>
      </section>

      <section className="card">
        <h3>My complaints</h3>
        {complaints.length === 0 ? (
          <p className="muted">No complaints raised yet.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Title</th><th>Category</th><th>Priority</th><th>Status</th><th>Warden remarks</th><th>Raised</th></tr></thead>
              <tbody>
                {complaints.map((c) => (
                  <tr key={c._id}>
                    <td>{c.title}<br /><small className="muted">{c.description}</small></td>
                    <td>{c.category}</td>
                    <td><StatusBadge value={c.priority} /></td>
                    <td><StatusBadge value={c.status} /></td>
                    <td>{c.remarks || '—'}</td>
                    <td>{new Date(c.createdAt).toLocaleDateString()}</td>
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
