// Run once:  npm run seed   -> creates demo admin, warden, student, hostel and rooms
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Hostel = require('./models/Hostel');
const Room = require('./models/Room');

const run = async () => {
  await mongoose.connect(process.env.MONGO_URI);

  const users = [
    { name: 'Admin', email: 'admin@hostelease.com', password: 'Admin@123', role: 'admin' },
    { name: 'Warden Sharma', email: 'warden@hostelease.com', password: 'Warden@123', role: 'warden' },
    { name: 'Kunal Chauhan', email: 'student@hostelease.com', password: 'Student@123', role: 'student', rollNo: '2501730423' },
  ];
  for (const u of users) {
    if (!(await User.findOne({ email: u.email }))) {
      await User.create(u);
      console.log(`Created ${u.role}: ${u.email} / ${u.password}`);
    }
  }

  let hostel = await Hostel.findOne({ name: 'Aryabhatta Hostel' });
  if (!hostel) hostel = await Hostel.create({ name: 'Aryabhatta Hostel', blocks: ['A', 'B'] });

  for (const block of ['A', 'B']) {
    for (let i = 1; i <= 5; i++) {
      const roomNumber = `${block}-10${i}`;
      const exists = await Room.findOne({ hostel: hostel._id, block, roomNumber });
      if (!exists) await Room.create({ hostel: hostel._id, block, roomNumber, capacity: i % 2 === 0 ? 3 : 2 });
    }
  }
  console.log('Seed complete');
  await mongoose.disconnect();
};

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
