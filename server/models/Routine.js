const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema({
  time: { type: String, required: true }, // e.g. "07:00"
  label: { type: String, required: true },
  type: {
    type: String,
    enum: ['indoor', 'outdoor', 'transport', 'nutrition', 'ventilation', 'other'],
    required: true,
  },
  recommendation: { type: String },
  reason: { type: String },
});

const routineSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: Date, required: true },
  city: { type: String, required: true },
  aqiAtGeneration: { type: Number },
  morning:   [activitySchema],
  afternoon: [activitySchema],
  evening:   [activitySchema],
  night:     [activitySchema],
  generatedBy: { type: String, enum: ['ai', 'template'], default: 'ai' },
}, { timestamps: true });

module.exports = mongoose.model('Routine', routineSchema);
