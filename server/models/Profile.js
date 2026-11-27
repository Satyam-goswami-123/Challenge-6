const mongoose = require('mongoose');

const profileSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
  },
  city: { type: String, required: true, trim: true },
  familySize: { type: Number, min: 1, max: 20, default: 1 },
  numberOfChildren: { type: Number, min: 0, max: 15, default: 0 },
  schedule: {
    workStart: { type: String, default: '09:00' },
    workEnd:   { type: String, default: '18:00' },
    schoolStart: { type: String },
    schoolEnd:   { type: String },
  },
  transportationPreferences: [{
    type: String,
    enum: ['car', 'bus', 'metro', 'bicycle', 'walking', 'motorcycle', 'auto', 'carpooling'],
  }],
  outdoorActivityHabits: {
    morningWalk: { type: Boolean, default: false },
    eveningWalk: { type: Boolean, default: false },
    jogging:     { type: Boolean, default: false },
    cycling:     { type: Boolean, default: false },
    outdoorSports: { type: Boolean, default: false },
  },
  indoorEquipment: {
    airPurifier:    { type: Boolean, default: false },
    airPurifierType: { type: String, enum: ['HEPA', 'ionizer', 'carbon', 'other', ''] },
    acUnit:          { type: Boolean, default: false },
    ventilationFan:  { type: Boolean, default: false },
    smokingIndoors:  { type: Boolean, default: false },
  },
  healthConditions: {
    asthma:          { type: Boolean, default: false },
    heartCondition:  { type: Boolean, default: false },
    elderlyMember:   { type: Boolean, default: false },
  },
  language: { type: String, enum: ['en', 'hi'], default: 'en' },
}, { timestamps: true });

module.exports = mongoose.model('Profile', profileSchema);
