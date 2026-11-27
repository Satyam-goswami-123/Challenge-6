const mongoose = require('mongoose');
const CommunityChallenge = require('../models/CommunityChallenge');
const { success, error } = require('../utils/responseFormatter');

const DEFAULT_CHALLENGES = [
  {
    _id: 'challenge-1',
    title: 'Car-Free Week',
    description: 'Avoid private car trips for one full week. Use public transport, cycle, or walk instead.',
    targetAction: 'car_avoided',
    unit: 'trips',
    goal: 500,
    startDate: new Date(),
    endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    totalProgress: 342,
    participants: [{ progress: 10 }, { progress: 15 }, { progress: 8 }],
    ideas: [
      { text: 'Organized a neighborhood carpool for school drop-offs to cut emissions!', likes: 14, createdAt: new Date() },
      { text: 'Shifted grocery trips to a single weekend bus ride.', likes: 8, createdAt: new Date() }
    ],
    isActive: true,
  },
  {
    _id: 'challenge-2',
    title: 'Walk to Work Month',
    description: 'Walk or cycle to work whenever air quality permits. Log each trip to contribute to the community goal.',
    targetAction: 'walking',
    unit: 'km',
    goal: 2000,
    startDate: new Date(),
    endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    totalProgress: 1280,
    participants: [{ progress: 20 }, { progress: 45 }],
    ideas: [
      { text: 'Checked AirAware before morning commute to choose between walking or metro.', likes: 19, createdAt: new Date() }
    ],
    isActive: true,
  },
  {
    _id: 'challenge-3',
    title: 'Work From Home Challenge',
    description: 'Work from home for at least 3 days this week to reduce commuting emissions across the community.',
    targetAction: 'wfh',
    unit: 'days',
    goal: 300,
    startDate: new Date(),
    endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    totalProgress: 215,
    participants: [{ progress: 3 }, { progress: 5 }],
    ideas: [],
    isActive: true,
  },
];

const getChallenges = async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return success(res, { challenges: DEFAULT_CHALLENGES });
    }
    const challenges = await CommunityChallenge.find({ isActive: true })
      .select('-ideas.user -participants.user') // don't expose user IDs
      .sort({ endDate: 1 });
    if (!challenges || challenges.length === 0) {
      return success(res, { challenges: DEFAULT_CHALLENGES });
    }
    return success(res, { challenges });
  } catch (err) {
    return success(res, { challenges: DEFAULT_CHALLENGES });
  }
};

const joinChallenge = async (req, res, next) => {
  try {
    const { challengeId } = req.params;
    const challenge = await CommunityChallenge.findById(challengeId);
    if (!challenge) return error(res, 'Challenge not found.', 404);
    if (!challenge.isActive) return error(res, 'This challenge has ended.', 400);

    const alreadyJoined = challenge.participants.some(
      p => p.user.toString() === req.user._id.toString()
    );
    if (alreadyJoined) return error(res, 'You have already joined this challenge.', 400);

    challenge.participants.push({ user: req.user._id });
    await challenge.save();

    return success(res, {
      challengeId,
      participants: challenge.participants.length,
      message: 'Joined successfully!',
    }, 'Joined challenge.');
  } catch (err) {
    next(err);
  }
};

const updateProgress = async (req, res, next) => {
  try {
    const { challengeId } = req.params;
    const { progress } = req.body;

    const challenge = await CommunityChallenge.findById(challengeId);
    if (!challenge) return error(res, 'Challenge not found.', 404);

    const participant = challenge.participants.find(
      p => p.user.toString() === req.user._id.toString()
    );
    if (!participant) return error(res, 'Join the challenge first.', 400);

    const prevProgress = participant.progress || 0;
    participant.progress = progress;
    challenge.totalProgress = (challenge.totalProgress || 0) + (progress - prevProgress);
    await challenge.save();

    return success(res, { progress, totalProgress: challenge.totalProgress });
  } catch (err) {
    next(err);
  }
};

const shareIdea = async (req, res, next) => {
  try {
    const { challengeId } = req.params;
    const { text } = req.body;

    const challenge = await CommunityChallenge.findById(challengeId);
    if (!challenge) return error(res, 'Challenge not found.', 404);

    // Sanitize idea text
    const sanitized = text?.slice(0, 500).trim();
    if (!sanitized) return error(res, 'Idea text is required.', 400);

    challenge.ideas.push({ user: req.user._id, text: sanitized });
    await challenge.save();

    return success(res, { message: 'Idea shared!' }, 'Idea shared.', 201);
  } catch (err) {
    next(err);
  }
};

const getIdeas = async (req, res, next) => {
  try {
    const { challengeId } = req.params;
    const challenge = await CommunityChallenge.findById(challengeId).select('ideas title');
    if (!challenge) return error(res, 'Challenge not found.', 404);

    // Don't expose user IDs
    const ideas = (challenge.ideas || []).map(idea => ({
      text: idea.text,
      createdAt: idea.createdAt,
      likes: idea.likes,
    }));

    return success(res, { ideas, challengeTitle: challenge.title });
  } catch (err) {
    next(err);
  }
};

module.exports = { getChallenges, joinChallenge, updateProgress, shareIdea, getIdeas };
