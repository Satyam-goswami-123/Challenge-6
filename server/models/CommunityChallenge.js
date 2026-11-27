const mongoose = require('mongoose');

const challengeSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  targetAction: { type: String, required: true },
  unit: { type: String, required: true }, // e.g. "km", "trips", "days"
  goal: { type: Number, required: true },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  isActive: { type: Boolean, default: true },
  participants: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    joinedAt: { type: Date, default: Date.now },
    progress: { type: Number, default: 0 },
  }],
  ideas: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    text: { type: String, maxlength: 500, required: true },
    createdAt: { type: Date, default: Date.now },
    likes: { type: Number, default: 0 },
  }],
  totalProgress: { type: Number, default: 0 },
  badge: { type: String }, // badge icon name
}, { timestamps: true });

module.exports = mongoose.model('CommunityChallenge', challengeSchema);
