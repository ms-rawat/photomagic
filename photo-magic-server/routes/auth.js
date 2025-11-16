// --- Create this new file in photo-magic-server/routes/auth.js ---
// (You will need to create the 'routes' folder first)

const express = require('express');
const router = express.Router();
const User = require('../models/User'); // Import our User model
const jwt = require('jsonwebtoken');

// --- Helper function to create a JWT ---
const createToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'your_secret_key', {
    expiresIn: '30d',
  });
};

// == Route 1: POST /api/auth/signup ==
// @desc    Register a new user
router.post('/signup', async (req, res) => {
  const { email, password } = req.body;

  try {
    // Check if user already exists
    let user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({ success: false, message: 'User already exists' });
    }

    // Create new user (password will be hashed by Mongoose 'pre' hook)
    user = await User.create({
      email,
      password,
    });

    // Create token
    const token = createToken(user._id);

    res.status(201).json({
      success: true,
      token,
      email: user.email,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
});

// == Route 2: POST /api/auth/login ==
// @desc    Login a user
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    // Check for user and get password (since it's 'select: false')
    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    // Check if password matches
    const isMatch = await user.matchPassword(password);

    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    // Create token
    const token = createToken(user._id);

    res.status(200).json({
      success: true,
      token,
      email: user.email,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
});

module.exports = router;