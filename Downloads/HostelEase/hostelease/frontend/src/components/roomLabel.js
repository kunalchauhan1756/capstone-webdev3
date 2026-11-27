export const roomLabel = (room) =>
  room ? `${room.hostel?.name || 'Hostel'} / Block ${room.block} / Room ${room.roomNumber}` : '—';
