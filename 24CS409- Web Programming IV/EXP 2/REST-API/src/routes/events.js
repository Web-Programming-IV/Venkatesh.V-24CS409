const express = require('express');
const Category = require('../models/Category');
const Event = require('../models/Event');
const asyncHandler = require('../utils/asyncHandler');
const { serializeEvent } = require('../utils/serializers');

const router = express.Router();

router.get(
  '/categories',
  asyncHandler(async (req, res) => {
    const categories = await Category.find().sort({ name: 1 }).lean();
    res.json(categories.map((category) => ({
      id: String(category._id),
      name: category.name,
      slug: category.slug,
      icon: category.icon,
    })));
  }),
);

router.get(
  '/cities',
  asyncHandler(async (req, res) => {
    const cities = await Event.distinct('city', { city: { $nin: ['', null] } });
    res.json(cities.sort((a, b) => a.localeCompare(b)));
  }),
);

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const filters = {};
    const { query, city, categorySlug, fromDate, toDate, sort, featured, limit } = req.query;
    if (query) {
      const safeQuery = String(query).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filters.$or = ['title', 'venue', 'description'].map((field) => ({
        [field]: { $regex: safeQuery, $options: 'i' },
      }));
    }
    if (city) filters.city = city;
    if (categorySlug) {
      const category = await Category.findOne({ slug: categorySlug }).select('_id').lean();
      if (!category) return res.json([]);
      filters.category_id = category._id;
    }
    if (featured === 'true') filters.is_featured = true;
    if (sort !== 'newest') filters.start_at = { $gte: new Date() };
    if (fromDate || toDate) {
      filters.start_at = filters.start_at || {};
      if (fromDate) filters.start_at.$gte = new Date(String(fromDate));
      if (toDate) filters.start_at.$lte = new Date(`${toDate}T23:59:59.999`);
    }
    const parsedLimit = Number(limit);
    const events = await Event.find(filters)
      .populate('category_id')
      .sort(sort === 'newest' ? { created_at: -1 } : { start_at: 1 })
      .limit(Number.isInteger(parsedLimit) && parsedLimit > 0 ? Math.min(parsedLimit, 50) : 100)
      .lean();
    res.json(events.map(serializeEvent));
  }),
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const event = await Event.findById(req.params.id).populate('category_id').lean();
    if (!event) return res.status(404).json({ message: 'Event not found' });
    return res.json(serializeEvent(event));
  }),
);

module.exports = router;
