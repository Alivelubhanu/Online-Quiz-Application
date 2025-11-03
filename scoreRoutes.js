// routes/scoreRoutes.js
const express = require('express');
const router = express.Router();
const scoreController = require('../controllers/scoreController');
const auth = require('../middleware/auth'); // NEW: Import auth middleware

// @route   POST /api/scores
// @desc    Save a new quiz result
// @access  Private (Requires Auth)
router.post('/', auth, scoreController.saveScore); // Protected

// @route   GET /api/scores/history
// @desc    Get user's personal score history
// @access  Private (Requires Auth)
router.get('/history', auth, scoreController.getHistory); // Protected

// @route   GET /api/scores/leaderboard
// @desc    Get global top 10 scores
// @access  Public
router.get('/leaderboard', scoreController.getLeaderboard); // Public

module.exports = router;