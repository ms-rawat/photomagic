const express = require('express');
const cors = require('cors'); // Make sure cors is imported
const mongoose = require('mongoose');
require('dotenv').config();

// --- Import our new routes ---
const authRoutes = require('./routes/auth');

const app = express();
const PORT = 5000;

// --- Middleware ---
app.use(cors());
app.use(express.json()); // <-- This line is now correct

// --- Connect to MongoDB ---
const dbURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/photo-magic';

mongoose.connect(dbURI)
  .then(() => console.log('✅ Connected to MongoDB'))
  .catch((err) => console.error('❌ MongoDB connection error:', err));

// --- Routes ---

// A simple test route to make sure the server is working
app.get('/api/test', (req, res) => {
  res.json({ message: "Hello from the server!" });
});

// --- Use our new Auth Routes ---
app.use('/api/auth', authRoutes); // Mount the routes

// --- Start the Server ---
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});