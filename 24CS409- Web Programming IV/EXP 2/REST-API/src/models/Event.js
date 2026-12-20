const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    image_url: { type: String, default: null },
    start_at: { type: Date, required: true },
    end_at: { type: Date, default: null },
    venue: { type: String, default: '' },
    address: { type: String, default: '' },
    city: { type: String, default: '' },
    latitude: { type: Number, default: null },
    longitude: { type: Number, default: null },
    organizer_name: { type: String, default: '' },
    organizer_email: { type: String, default: null },
    seats_total: { type: Number, required: true, min: 1 },
    seats_available: { type: Number, required: true, min: 0 },
    is_featured: { type: Boolean, default: false },
    category_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', default: null },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } },
);

eventSchema.index({ start_at: 1 });
eventSchema.index({ city: 1 });
eventSchema.index({ category_id: 1 });

module.exports = mongoose.model('Event', eventSchema);
