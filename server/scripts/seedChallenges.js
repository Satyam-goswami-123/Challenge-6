/**
 * Seed script: creates sample community challenges in MongoDB.
 * Run: node server/scripts/seedChallenges.js
 */
require('dotenv').config({ path: __dirname + '/../.env' });
const mongoose = require('mongoose');
const CommunityChallenge = require('../models/CommunityChallenge');

const challenges = [
  {
    title: 'Car-Free Week',
    description: 'Avoid private car trips for one full week. Use public transport, cycle, or walk instead.',
    targetAction: 'car_avoided',
    unit: 'trips',
    goal: 500,
    startDate: new Date(),
    endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    badge: '🚗❌',
    isActive: true,
  },
  {
    title: 'Walk to Work Month',
    description: 'Walk or cycle to work whenever air quality permits. Log each trip to contribute to the community goal.',
    targetAction: 'walking',
    unit: 'km',
    goal: 2000,
    startDate: new Date(),
    endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    badge: '🚶',
    isActive: true,
  },
  {
    title: 'Work From Home Challenge',
    description: 'Work from home for at least 3 days this week to reduce commuting emissions across the community.',
    targetAction: 'wfh',
    unit: 'days',
    goal: 300,
    startDate: new Date(),
    endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    badge: '🏠',
    isActive: true,
  },
];

const seed = async () => {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/airaware');
  await CommunityChallenge.deleteMany({});
  await CommunityChallenge.insertMany(challenges);
  console.log('✅ Community challenges seeded.');
  process.exit(0);
};

seed().catch(err => { console.error(err); process.exit(1); });
