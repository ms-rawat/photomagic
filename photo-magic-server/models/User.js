// --- Create this new file in photo-magic-server/models/User.js ---
// (You will need to create the 'models' folder first)

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UserSchema = new mongoose.Schema({
  email: {
    type: String,
    required: [true, 'Please provide an email'],
    unique: true,
    match: [
      /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
      'Please provide a valid email',
    ],
  },
  password: {
    type: String,
    required: [true, 'Please provide a password'],
    minlength: 6,
    select: false, // Don't send password back in responses
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// --- Mongoose "Middleware" ---
// This function runs *before* a user is saved to the DB
UserSchema.pre('save', async function (next) {
  // If the password wasn't modified, skip this
  if (!this.isModified('password')) {
    next();
  }

  // Hash the password
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// --- Mongoose "Method" ---
// This is a helper function we can use to compare passwords
UserSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', UserSchema);