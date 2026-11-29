
// Run once: npm run seed
// Creates/updates demo admin, warden, student, hostel and rooms

require('dotenv').config();

const mongoose = require('mongoose');
const User = require('./models/User');
const Hostel = require('./models/Hostel');
const Room = require('./models/Room');

const run = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB connected');

    // Demo users
    const users = [
      {
        name: 'Admin',
        email: 'admin@hostelease.com',
        password: 'Admin@123',
        role: 'admin',
      },
      {
        name: 'Warden Sharma',
        email: 'warden@hostelease.com',
        password: 'Warden@123',
        role: 'warden',
      },
      {
        name: 'Kunal Chauhan',
        email: 'student@hostelease.com',
        password: 'Student@123',
        role: 'student',
        rollNo: '2501730423',
      },
    ];

    // Create or update users
    for (const u of users) {
      let user = await User.findOne({ email: u.email });

      if (!user) {
        user = new User(u);
      } else {
        user.name = u.name;
        user.password = u.password;
        user.role = u.role;

        if (u.rollNo) {
          user.rollNo = u.rollNo;
        }
      }

      // Triggers bcrypt password hashing middleware
      await user.save();

      console.log(`Created/Updated ${u.role}: ${u.email}`);
    }

    // Create hostel if it does not exist
    let hostel = await Hostel.findOne({
      name: 'Aryabhatta Hostel',
    });

    if (!hostel) {
      hostel = await Hostel.create({
        name: 'Aryabhatta Hostel',
        blocks: ['A', 'B'],
      });

      console.log('Hostel created');
    }

    // Create rooms if they do not exist
    for (const block of ['A', 'B']) {
      for (let i = 1; i <= 5; i++) {
        const roomNumber = `${block}-10${i}`;

        const exists = await Room.findOne({
          hostel: hostel._id,
          block,
          roomNumber,
        });

        if (!exists) {
          await Room.create({
            hostel: hostel._id,
            block,
            roomNumber,
            capacity: i % 2 === 0 ? 3 : 2,
          });

          console.log(`Room created: ${roomNumber}`);
        }
      }
    }

    console.log('Seed completed successfully');
  } catch (error) {
    console.error('Seed failed:', error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

run();
