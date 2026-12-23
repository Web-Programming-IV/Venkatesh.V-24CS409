const bcrypt = require('bcryptjs');
const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const requireAuth = require('../middleware/authMiddleware');
const asyncHandler = require('../utils/asyncHandler');
const { validateLoginInput, validateRegistrationInput } = require('../utils/validation');

const router = express.Router();

function serializeUser(user) {
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    createdAt: user.createdAt,
  };
}

function createToken(user) {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error('JWT_SECRET is not configured');
  return jwt.sign({ sub: String(user._id) }, secret, {
    algorithm: 'HS256',
    expiresIn: '1h',
  });
}

router.post(
  '/register',
  asyncHandler(async (req, res) => {
    const { name, email, password } = validateRegistrationInput(req.body);
    const existing = await User.exists({ email });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists' });
    }

    const user = await User.create({
      name,
      email,
      password: await bcrypt.hash(password, 12),
    });
    return res.status(201).json({ token: createToken(user), user: serializeUser(user) });
  }),
);

router.post(
  '/login',
  asyncHandler(async (req, res) => {
    const { email, password } = validateLoginInput(req.body);
    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: 'Incorrect email or password' });
    }
    return res.json({ token: createToken(user), user: serializeUser(user) });
  }),
);

router.get(
  '/profile',
  requireAuth,
  (req, res) => res.json({ user: serializeUser(req.user) }),
);

module.exports = router;
