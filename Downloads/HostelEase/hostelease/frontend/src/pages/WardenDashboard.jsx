import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import Alert from '../components/Alert';
import StatusBadge from '../components/StatusBadge';

export default function WardenDashboard() {
  const [stats, setStats] = useState(null);
  const [openComplaints, setOpenComplaints] = useState([]);
  const [vacantRooms, setVacantRooms] = useState([]);
  const [msg, setMsg] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const [s, c, r] = await Promise.all([
          api.get('/stats'),
          api.get('/complaints?status=open'),
          api.get('/rooms?vacant=true'),
        ]);
        setStats(s.data);
        setOpenComplaints(c.data);
        setVacantRooms(r.data);
      } catch (e) {
        setMsg({ type: 'error', text: e.message });
      }
    };
    load();
  }, []);

  if (!stats) return <div><Alert msg={msg} /><p className="muted">Loading...</p></div>;
  const t = stats.totals;

  return (
    <div>
      <h2>Warden Dashboard</h2>
      <Alert msg={msg} />

      <div className="stat-grid">
        <div className="stat"><span>{t.students}</span>Students</div>
        <div className="stat"><span>{t.pendingRequests}</span>Pending room requests</div>
        <div className="stat"><span>{t.openComplaints}</span>Open complaints</div>
        <div className="stat"><span>{t.inProgressComplaints}</span>In progress</div>
        <div className="stat"><span>{t.resolvedComplaints}</span>Resolved</div>
      </div>

      <section className="card">
        <h3>Occupancy by hostel</h3>
        {stats.occupancyByHostel.length === 0 ? (
          <p className="muted">No rooms added yet. <Link to="/warden/manage">Add hostels &amp; rooms</Link></p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Hostel</th><th>Rooms</th><th>Capacity</th><th>Occupied</th><th>Vacant rooms</th><th>Occupancy</th></tr></thead>
              <tbody>
                {stats.occupancyByHostel.map((h) => {
                  const pct = h.totalCapacity ? Math.round((h.occupied / h.totalCapacity) * 100) : 0;
                  return (
                    <tr key={h.hostelId}>
                      <td>{h.hostel}</td>
                      <td>{h.totalRooms}</td>
                      <td>{h.totalCapacity}</td>
                      <td>{h.occupied}</td>
                      <td>{h.vacantRooms}</td>
                      <td>
                        <div className="bar"><div style={{ width: `${pct}%` }} /></div>
                        <small>{pct}%</small>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="card">
        <h3>Complaints by category</h3>
        {stats.complaintsByCategory.length === 0 ? (
          <p className="muted">No complaints yet.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Category</th><th>Total</th><th>Not resolved</th></tr></thead>
              <tbody>
                {stats.complaintsByCategory.map((c) => (
                  <tr key={c.category}><td>{c.category}</td><td>{c.total}</td><td>{c.open}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="card">
        <h3>Open complaints ({openComplaints.length})</h3>
        {openComplaints.length === 0 ? (
          <p className="muted">No open complaints.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Title</th><th>Student</th><th>Category</th><th>Priority</th></tr></thead>
              <tbody>
                {openComplaints.slice(0, 5).map((c) => (
                  <tr key={c._id}>
                    <td>{c.title}</td>
                    <td>{c.student?.name}</td>
                    <td>{c.category}</td>
                    <td><StatusBadge value={c.priority} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p><Link to="/warden/complaints">Manage all complaints →</Link></p>
      </section>

      <section className="card">
        <h3>Vacant rooms ({vacantRooms.length})</h3>
        {vacantRooms.length === 0 ? (
          <p className="muted">No vacant rooms.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Hostel</th><th>Block</th><th>Room</th><th>Free beds</th></tr></thead>
              <tbody>
                {vacantRooms.map((r) => (
                  <tr key={r._id}>
                    <td>{r.hostel?.name}</td><td>{r.block}</td><td>{r.roomNumber}</td><td>{r.capacity - r.occupied}</td>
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
