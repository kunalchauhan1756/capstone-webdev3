import { useCallback, useEffect, useState } from 'react';
import { api } from '../api';
import Alert from '../components/Alert';

export default function ManageHostels() {
  const [hostels, setHostels] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [hostelForm, setHostelForm] = useState({ name: '', blocks: '' });
  const [roomForm, setRoomForm] = useState({ hostel: '', block: '', roomNumber: '', capacity: 2 });
  const [msg, setMsg] = useState(null);

  const load = useCallback(async () => {
    try {
      const [h, r] = await Promise.all([api.get('/hostels'), api.get('/rooms')]);
      setHostels(h.data);
      setRooms(r.data);
    } catch (e) {
      setMsg({ type: 'error', text: e.message });
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const act = async (fn, okText, after) => {
    try {
      await fn();
      setMsg({ type: 'success', text: okText });
      if (after) after();
    } catch (e) {
      setMsg({ type: 'error', text: e.message });
    }
    load();
  };

  const addHostel = (e) => {
    e.preventDefault();
    act(() => api.post('/hostels', hostelForm), 'Hostel added', () => setHostelForm({ name: '', blocks: '' }));
  };

  const addRoom = (e) => {
    e.preventDefault();
    act(
      () => api.post('/rooms', { ...roomForm, capacity: Number(roomForm.capacity) }),
      'Room added',
      () => setRoomForm({ ...roomForm, roomNumber: '' })
    );
  };

  const selectedHostel = hostels.find((h) => h._id === roomForm.hostel);

  const changeCapacity = (room) => {
    const value = window.prompt(`New capacity for ${room.roomNumber} (currently ${room.capacity}, occupied ${room.occupied})`, room.capacity);
    if (value === null || value.trim() === '') return;
    act(() => api.patch(`/rooms/${room._id}`, { capacity: Number(value) }), 'Capacity updated');
  };

  return (
    <div>
      <h2>Hostels, Blocks &amp; Rooms</h2>
      <Alert msg={msg} />

      <div className="two-col">
        <section className="card">
          <h3>Add hostel</h3>
          <form onSubmit={addHostel}>
            <label>Hostel name</label>
            <input value={hostelForm.name} onChange={(e) => setHostelForm({ ...hostelForm, name: e.target.value })} required />
            <label>Blocks (comma separated)</label>
            <input value={hostelForm.blocks} placeholder="A, B, C" onChange={(e) => setHostelForm({ ...hostelForm, blocks: e.target.value })} required />
            <button className="btn">Add hostel</button>
          </form>
        </section>

        <section className="card">
          <h3>Add room</h3>
          <form onSubmit={addRoom}>
            <label>Hostel</label>
            <select value={roomForm.hostel} onChange={(e) => setRoomForm({ ...roomForm, hostel: e.target.value, block: '' })} required>
              <option value="">Select hostel</option>
              {hostels.map((h) => <option key={h._id} value={h._id}>{h.name}</option>)}
            </select>
            <label>Block</label>
            <select value={roomForm.block} onChange={(e) => setRoomForm({ ...roomForm, block: e.target.value })} required>
              <option value="">Select block</option>
              {(selectedHostel?.blocks || []).map((b) => <option key={b} value={b}>{b}</option>)}
            </select>
            <label>Room number</label>
            <input value={roomForm.roomNumber} onChange={(e) => setRoomForm({ ...roomForm, roomNumber: e.target.value })} required />
            <label>Capacity (1-6)</label>
            <input type="number" min={1} max={6} value={roomForm.capacity} onChange={(e) => setRoomForm({ ...roomForm, capacity: e.target.value })} required />
            <button className="btn">Add room</button>
          </form>
        </section>
      </div>

      <section className="card">
        <h3>Hostels</h3>
        {hostels.length === 0 ? (
          <p className="muted">No hostels yet.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Name</th><th>Blocks</th><th>Rooms</th><th></th></tr></thead>
              <tbody>
                {hostels.map((h) => (
                  <tr key={h._id}>
                    <td>{h.name}</td>
                    <td>{h.blocks.join(', ')}</td>
                    <td>{rooms.filter((r) => r.hostel?._id === h._id).length}</td>
                    <td>
                      <button className="btn small danger" onClick={() => window.confirm(`Delete ${h.name}?`) && act(() => api.del(`/hostels/${h._id}`), 'Hostel deleted')}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="card">
        <h3>Rooms</h3>
        {rooms.length === 0 ? (
          <p className="muted">No rooms yet.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Hostel</th><th>Block</th><th>Room</th><th>Occupied / Capacity</th><th></th></tr></thead>
              <tbody>
                {rooms.map((r) => (
                  <tr key={r._id}>
                    <td>{r.hostel?.name}</td>
                    <td>{r.block}</td>
                    <td>{r.roomNumber}</td>
                    <td>{r.occupied}/{r.capacity}</td>
                    <td className="actions">
                      <button className="btn small secondary" onClick={() => changeCapacity(r)}>Edit capacity</button>
                      <button className="btn small danger" onClick={() => window.confirm(`Delete room ${r.roomNumber}?`) && act(() => api.del(`/rooms/${r._id}`), 'Room deleted')}>Delete</button>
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
