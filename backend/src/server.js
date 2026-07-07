require('dotenv').config();
const express = require('express');
const http = require('http');
const cors = require('cors');
const connectDB = require('./config/db');
const { initSocket } = require('./socket');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Connect to Database
connectDB();

// Routes
const listingsRoutes = require('./routes/listings');
const offersRoutes = require('./routes/offers');
const inquiriesRoutes = require('./routes/inquiries');
const matchMessagesRoutes = require('./routes/matchMessages');
const cloudinaryRoutes = require('./routes/cloudinary');

// Test Route
app.get('/api/health', (req, res) => {
  res.json({ status: "ok", message: "Server is running" });
});

app.use('/api/listings', listingsRoutes);
app.use('/api/offers', offersRoutes);
app.use('/api/inquiries', inquiriesRoutes);
app.use('/api/matches', matchMessagesRoutes);
app.use('/api/cloudinary', cloudinaryRoutes);

const server = http.createServer(app);
initSocket(server);

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
