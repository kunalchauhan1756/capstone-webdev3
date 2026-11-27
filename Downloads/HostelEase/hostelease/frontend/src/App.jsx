import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute, { homeFor } from './components/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import StudentHome from './pages/StudentHome';
import StudentComplaints from './pages/StudentComplaints';
import WardenDashboard from './pages/WardenDashboard';
import Allocations from './pages/Allocations';
import WardenComplaints from './pages/WardenComplaints';
import ManageHostels from './pages/ManageHostels';
import AdminUsers from './pages/AdminUsers';

function Home() {
  const { user, loading } = useAuth();
  if (loading) return <p className="center muted">Loading...</p>;
  return <Navigate to={user ? homeFor(user.role) : '/login'} replace />;
}

export default function App() {
  const staff = ['warden', 'admin'];
  return (
    <>
      <Navbar />
      <main className="container">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route path="/student" element={<ProtectedRoute roles={['student']}><StudentHome /></ProtectedRoute>} />
          <Route path="/student/complaints" element={<ProtectedRoute roles={['student']}><StudentComplaints /></ProtectedRoute>} />

          <Route path="/warden" element={<ProtectedRoute roles={staff}><WardenDashboard /></ProtectedRoute>} />
          <Route path="/warden/allocations" element={<ProtectedRoute roles={staff}><Allocations /></ProtectedRoute>} />
          <Route path="/warden/complaints" element={<ProtectedRoute roles={staff}><WardenComplaints /></ProtectedRoute>} />
          <Route path="/warden/manage" element={<ProtectedRoute roles={staff}><ManageHostels /></ProtectedRoute>} />

          <Route path="/admin/users" element={<ProtectedRoute roles={['admin']}><AdminUsers /></ProtectedRoute>} />

          <Route path="*" element={<Home />} />
        </Routes>
      </main>
    </>
  );
}
