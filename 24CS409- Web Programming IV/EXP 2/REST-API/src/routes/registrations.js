const express = require('express');
const Event = require('../models/Event');
const Registration = require('../models/Registration');
const { requireAuth } = require('../middleware/auth');
const asyncHandler = require('../utils/asyncHandler');
const { serializeEvent, serializeUser } = require('../utils/serializers');

const router = express.Router();
router.use(requireAuth);

router.get(
  '/mine',
  asyncHandler(async (req, res) => {
    const registrations = await Registration.find({ user_id: req.user._id })
      .sort({ created_at: -1 })
      .populate({ path: 'event_id', populate: { path: 'category_id' } })
      .lean();
    res.json(registrations.map((registration) => ({
      id: String(registration._id),
      event_id: String(registration.event_id?._id ?? registration.event_id),
      user_id: String(registration.user_id),
      status: registration.status,
      created_at: registration.created_at,
      events: registration.event_id && registration.event_id._id
        ? serializeEvent(registration.event_id)
        : null,
    })));
  }),
);

router.get(
  '/:eventId/status',
  asyncHandler(async (req, res) => {
    const registration = await Registration.exists({
      event_id: req.params.eventId,
      user_id: req.user._id,
    });
    res.json({ registered: Boolean(registration) });
  }),
);

router.post(
  '/:eventId',
  asyncHandler(async (req, res, next) => {
    const existing = await Registration.exists({
      event_id: req.params.eventId,
      user_id: req.user._id,
    });
    if (existing) return res.status(409).json({ message: 'You are already registered for this event' });

    const event = await Event.findOneAndUpdate(
      { _id: req.params.eventId, seats_available: { $gt: 0 } },
      { $inc: { seats_available: -1 } },
      { new: true },
    );
    if (!event) {
      const exists = await Event.exists({ _id: req.params.eventId });
      return res.status(exists ? 409 : 404).json({
        message: exists ? 'This event is sold out' : 'Event not found',
      });
    }

    try {
      const registration = await Registration.create({
        event_id: event._id,
        user_id: req.user._id,
      });
      return res.status(201).json({ id: String(registration._id), registered: true });
    } catch (error) {
      await Event.updateOne({ _id: event._id }, { $inc: { seats_available: 1 } });
      if (error.code === 11000) {
        return res.status(409).json({ message: 'You are already registered for this event' });
      }
      return next(error);
    }
  }),
);

router.delete(
  '/:eventId',
  asyncHandler(async (req, res) => {
    const registration = await Registration.findOneAndDelete({
      event_id: req.params.eventId,
      user_id: req.user._id,
    });
    if (!registration) return res.status(404).json({ message: 'Registration not found' });
    await Event.updateOne(
      { _id: req.params.eventId },
      { $inc: { seats_available: 1 } },
    );
    return res.json({ cancelled: true });
  }),
);

router.get(
  '/admin/counts',
  asyncHandler(async (req, res) => {
    if (!req.user.is_admin) return res.status(403).json({ message: 'Admin access required' });
    const counts = await Registration.aggregate([
      { $group: { _id: '$event_id', count: { $sum: 1 } } },
    ]);
    res.json(Object.fromEntries(counts.map((row) => [String(row._id), row.count])));
  }),
);

router.get(
  '/admin/:eventId',
  asyncHandler(async (req, res) => {
    if (!req.user.is_admin) return res.status(403).json({ message: 'Admin access required' });
    const registrations = await Registration.find({ event_id: req.params.eventId })
      .populate('user_id')
      .lean();
    res.json(registrations
      .filter((registration) => registration.user_id)
      .map((registration) => serializeUser(registration.user_id)));
  }),
);

module.exports = router;
