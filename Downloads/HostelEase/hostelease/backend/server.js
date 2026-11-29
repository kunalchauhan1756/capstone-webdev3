require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./src/config/db');
const { notFound, errorHandler } = require('./src/middleware/errorHandler');

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ success: true, message: 'HostelEase API running' }));

app.use('/api/auth', require('./src/routes/authRoutes'));
app.use('/api/users', require('./src/routes/userRoutes'));
app.use('/api/hostels', require('./src/routes/hostelRoutes'));
app.use('/api/rooms', require('./src/routes/roomRoutes'));
app.use('/api/allocations', require('./src/routes/allocationRoutes'));
app.use('/api/complaints', require('./src/routes/complaintRoutes'));
app.use('/api/stats', require('./src/routes/statsRoutes'));

app.use(notFound);
app.use(errorHandler);

const start = async () => {
  const required = ['MONGO_URI', 'JWT_ACCESS_SECRET', 'JWT_REFRESH_SECRET'];
  const missing = required.filter((k) => !process.env[k]);
  if (missing.length) {
    console.error(`Missing environment variables: ${missing.join(', ')}. Copy .env.example to .env`);
    process.exit(1);
  }
  await connectDB();
  const port = process.env.PORT || 5000;
  app.listen(port, () => console.log(`Server running on port ${port}`));
};

start().catch((error) => {
    console.error("Failed to start server:", error);
    process.exit(1);
});
