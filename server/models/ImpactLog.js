const mongoose = require('mongoose');

const impactLogSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: Date, required: true, default: Date.now },
  activityType: {
    type: String,
    required: true,
    enum: [
      'car_avoided',
      'bus_used',
      'metro_used',
      'cycling',
      'walking',
      'carpooling',
      'combined_delivery',
      'wfh',
      'other',
    ],
  },
  distanceKm: { type: Number, min: 0, default: 0 },
  co2SavedKg: {
    type: Number,
    min: 0,
    required: true,
    description: 'Estimated CO2 saved. Clearly labeled as estimate.',
  },
  calculationFormula: { type: String }, // transparent formula used
  note: { type: String, maxlength: 200 },
}, { timestamps: true });

// Virtual for weekly/monthly grouping
impactLogSchema.index({ user: 1, date: -1 });

module.exports = mongoose.model('ImpactLog', impactLogSchema);
