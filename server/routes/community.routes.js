const express = require('express');
const { body } = require('express-validator');
const {
  getChallenges, joinChallenge, updateProgress, shareIdea, getIdeas
} = require('../controllers/community.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { validate } = require('../middleware/validate.middleware');

const router = express.Router();

router.get('/challenges', getChallenges);
router.post('/challenges/:challengeId/join', authenticate, joinChallenge);
router.patch('/challenges/:challengeId/progress', authenticate, [
  body('progress').isFloat({ min: 0 }).withMessage('Progress must be a positive number'),
], validate, updateProgress);
router.post('/challenges/:challengeId/ideas', authenticate, [
  body('text').trim().notEmpty().isLength({ max: 500 }).withMessage('Idea text required, max 500 chars'),
], validate, shareIdea);
router.get('/challenges/:challengeId/ideas', getIdeas);

module.exports = router;
