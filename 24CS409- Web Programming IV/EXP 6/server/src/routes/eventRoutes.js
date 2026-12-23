const express = require('express');
const mongoose = require('mongoose');
const Event = require('../models/Event');
const requireAuth = require('../middleware/authMiddleware');
const asyncHandler = require('../utils/asyncHandler');
const { validateEventInput } = require('../utils/validation');

const router = express.Router();

function serializeEvent(event) {
  return {
    id: String(event._id),
    title: event.title,
    category: event.category,
    location: event.location,
    date: event.date.toISOString().slice(0, 10),
    description: event.description,
    createdAt: event.createdAt,
    updatedAt: event.updatedAt,
  };
}

function validateId(id, res) {
  if (!mongoose.isValidObjectId(id)) {
    res.status(400).json({ message: 'Event ID is invalid' });
    return false;
  }
  return true;
}

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const events = await Event.find().sort({ date: 1, createdAt: -1 }).lean();
    return res.json({ events: events.map(serializeEvent) });
  }),
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    if (!validateId(req.params.id, res)) return;
    const event = await Event.findById(req.params.id).lean();
    if (!event) return res.status(404).json({ message: 'Event not found' });
    return res.json({ event: serializeEvent(event) });
  }),
);

router.post(
  '/',
  requireAuth,
  asyncHandler(async (req, res) => {
    const event = await Event.create(validateEventInput(req.body));
    return res.status(201).json({ event: serializeEvent(event) });
  }),
);

router.put(
  '/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    if (!validateId(req.params.id, res)) return;
    const changes = validateEventInput(req.body);
    const event = await Event.findByIdAndUpdate(req.params.id, changes, {
      new: true,
      runValidators: true,
    });
    if (!event) return res.status(404).json({ message: 'Event not found' });
    return res.json({ event: serializeEvent(event) });
  }),
);

router.delete(
  '/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    if (!validateId(req.params.id, res)) return;
    const event = await Event.findByIdAndDelete(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });
    return res.json({ message: 'Event deleted successfully', id: String(event._id) });
  }),
);

module.exports = router;
