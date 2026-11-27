import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  if (!user) return null;

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <span className="brand">HostelEase</span>
      <div className="links">
        {user.role === 'student' && (
          <>
            <NavLink to="/student" end>My Room</NavLink>
            <NavLink to="/student/complaints">Complaints</NavLink>
          </>
        )}
        {(user.role === 'warden' || user.role === 'admin') && (
          <>
            <NavLink to="/warden" end>Dashboard</NavLink>
            <NavLink to="/warden/allocations">Allocations</NavLink>
            <NavLink to="/warden/complaints">Complaints</NavLink>
            <NavLink to="/warden/manage">Hostels &amp; Rooms</NavLink>
          </>
        )}
        {user.role === 'admin' && <NavLink to="/admin/users">Users</NavLink>}
      </div>
      <div className="user">
        <span>{user.name} <small className={`badge role-${user.role}`}>{user.role}</small></span>
        <button className="btn small secondary" onClick={handleLogout}>Logout</button>
      </div>
    </nav>
  );
}
