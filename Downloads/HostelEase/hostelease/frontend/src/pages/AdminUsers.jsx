import { useCallback, useEffect, useState } from 'react';
import { api } from '../api';
import Alert from '../components/Alert';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [role, setRole] = useState('');
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [msg, setMsg] = useState(null);

  const load = useCallback(async () => {
    try {
      const res = await api.get(`/users${role ? `?role=${role}` : ''}`);
      setUsers(res.data);
    } catch (e) {
      setMsg({ type: 'error', text: e.message });
    }
  }, [role]);

  useEffect(() => { load(); }, [load]);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/users/warden', form);
      setForm({ name: '', email: '', password: '', phone: '' });
      setMsg({ type: 'success', text: 'Warden account created' });
      load();
    } catch (err) {
      setMsg({ type: 'error', text: err.message });
    }
  };

  return (
    <div>
      <h2>User Management</h2>
      <Alert msg={msg} />

      <section className="card">
        <h3>Create warden</h3>
        <form onSubmit={onSubmit} className="grid">
          <div>
            <label>Name</label>
            <input name="name" value={form.name} onChange={onChange} required minLength={2} />
          </div>
          <div>
            <label>Email</label>
            <input type="email" name="email" value={form.email} onChange={onChange} required />
          </div>
          <div>
            <label>Password</label>
            <input type="password" name="password" value={form.password} onChange={onChange} required minLength={6} />
          </div>
          <div>
            <label>Phone (optional)</label>
            <input name="phone" value={form.phone} onChange={onChange} pattern="[0-9]{10}" title="10 digit phone number" />
          </div>
          <div className="span2"><button className="btn">Create warden</button></div>
        </form>
      </section>

      <div className="toolbar">
        <label>Show</label>
        <select value={role} onChange={(e) => setRole(e.target.value)}>
          <option value="">all users</option>
          <option value="student">students</option>
          <option value="warden">wardens</option>
          <option value="admin">admins</option>
        </select>
      </div>

      <section className="card">
        <div className="table-wrap">
          <table>
            <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Roll no</th><th>Joined</th></tr></thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id}>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td><span className={`badge role-${u.role}`}>{u.role}</span></td>
                  <td>{u.rollNo || '—'}</td>
                  <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
