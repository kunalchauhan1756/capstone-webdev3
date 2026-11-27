import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { homeFor } from '../components/ProtectedRoute';
import Alert from '../components/Alert';

export default function Register() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', rollNo: '', phone: '' });
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to={homeFor(user.role)} replace />;

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      const u = await register(form);
      navigate(homeFor(u.role));
    } catch (err) {
      setMsg({ type: 'error', text: err.message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-card">
      <h2>Student Registration</h2>
      <Alert msg={msg} />
      <form onSubmit={onSubmit}>
        <label>Full name</label>
        <input name="name" value={form.name} onChange={onChange} required minLength={2} />
        <label>Email</label>
        <input type="email" name="email" value={form.email} onChange={onChange} required />
        <label>Password (min 6 characters)</label>
        <input type="password" name="password" value={form.password} onChange={onChange} required minLength={6} />
        <label>Roll number</label>
        <input name="rollNo" value={form.rollNo} onChange={onChange} />
        <label>Phone (10 digits)</label>
        <input name="phone" value={form.phone} onChange={onChange} pattern="[0-9]{10}" title="10 digit phone number" />
        <button className="btn" disabled={busy}>{busy ? 'Creating...' : 'Register'}</button>
      </form>
      <p className="muted">Already registered? <Link to="/login">Login</Link></p>
    </div>
  );
}
