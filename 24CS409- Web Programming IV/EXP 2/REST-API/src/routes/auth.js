const bcrypt = require('bcryptjs');
const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { requireAuth } = require('../middleware/auth');
const asyncHandler = require('../utils/asyncHandler');
const { serializeUser } = require('../utils/serializers');

const router = express.Router();

function createToken(user) {
  if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is not configured');
  return jwt.sign({ sub: String(user._id) }, process.env.JWT_SECRET, { expiresIn: '1h' });
}

router.post(
  '/register',
  asyncHandler(async (req, res) => {
    const { full_name, email, city, password } = req.body;
    if (![full_name, email, city, password].every((value) => typeof value === 'string' && value.trim())) {
      return res.status(400).json({ message: 'Name, email, city and password are required' });
    }
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      return res.status(400).json({ message: 'Enter a valid email address' });
    }
    if (password.length < 8) {
      return res.status(400).json({ message: 'Password must be at least 8 characters long' });
    }
    const normalizedEmail = email.trim().toLowerCase();
    if (await User.exists({ email: normalizedEmail })) {
      return res.status(409).json({ message: 'An account with this email already exists' });
    }

    const user = await User.create({
      full_name: full_name.trim(),
      email: normalizedEmail,
      city: city.trim(),
      password: await bcrypt.hash(password, 12),
    });
    return res.status(201).json({ token: createToken(user), user: serializeUser(user) });
  }),
);

router.post(
  '/login',
  asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }
    const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password');
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: 'Incorrect email or password' });
    }
    return res.json({ token: createToken(user), user: serializeUser(user) });
  }),
);

router.get('/me', requireAuth, (req, res) => {
  res.json({ user: serializeUser(req.user) });
});

module.exports = router;
