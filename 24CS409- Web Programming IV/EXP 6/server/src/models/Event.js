const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    category: { type: String, required: true, trim: true, maxlength: 60 },
    location: { type: String, required: true, trim: true, maxlength: 120 },
    date: { type: Date, required: true },
    description: { type: String, required: true, trim: true, maxlength: 2000 },
  },
  { timestamps: true },
);

eventSchema.index({ date: 1 });
eventSchema.index({ category: 1 });
eventSchema.index({ location: 1 });

module.exports = mongoose.model('Event', eventSchema);
