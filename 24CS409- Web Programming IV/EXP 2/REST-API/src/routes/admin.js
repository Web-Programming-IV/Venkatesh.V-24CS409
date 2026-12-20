const express = require('express');
const Event = require('../models/Event');
const Registration = require('../models/Registration');
const { requireAuth, requireAdmin } = require('../middleware/auth');
const asyncHandler = require('../utils/asyncHandler');
const { serializeEvent } = require('../utils/serializers');

const router = express.Router();
router.use(requireAuth, requireAdmin);

function eventInput(body) {
  return {
    title: body.title,
    description: body.description ?? '',
    image_url: body.image_url || null,
    start_at: body.start_at,
    end_at: body.end_at || null,
    venue: body.venue ?? '',
    address: body.address ?? '',
    city: body.city ?? '',
    latitude: body.latitude ?? null,
    longitude: body.longitude ?? null,
    organizer_name: body.organizer_name ?? '',
    organizer_email: body.organizer_email || null,
    seats_total: body.seats_total,
    seats_available: body.seats_available,
    is_featured: Boolean(body.is_featured),
    category_id: body.category_id || null,
  };
}

router.post(
  '/events',
  asyncHandler(async (req, res) => {
    const event = await Event.create(eventInput(req.body));
    const populated = await Event.findById(event._id).populate('category_id').lean();
    res.status(201).json(serializeEvent(populated));
  }),
);

router.put(
  '/events/:id',
  asyncHandler(async (req, res) => {
    const current = await Event.findById(req.params.id);
    if (!current) return res.status(404).json({ message: 'Event not found' });
    const registrationCount = await Registration.countDocuments({ event_id: current._id });
    if (Number(req.body.seats_total) < registrationCount) {
      return res.status(400).json({ message: 'Total seats cannot be fewer than current registrations' });
    }
    const update = eventInput(req.body);
    update.seats_available = Number(update.seats_total) - registrationCount;
    const event = await Event.findByIdAndUpdate(req.params.id, update, {
      new: true,
      runValidators: true,
    }).populate('category_id').lean();
    return res.json(serializeEvent(event));
  }),
);

router.delete(
  '/events/:id',
  asyncHandler(async (req, res) => {
    const event = await Event.findByIdAndDelete(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });
    await Registration.deleteMany({ event_id: event._id });
    return res.json({ deleted: true });
  }),
);

module.exports = router;
