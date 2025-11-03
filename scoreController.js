// controllers/scoreController.js
const Score = require('../models/Score');

// --- POST /api/scores ---
// Save a new quiz result
exports.saveScore = async (req, res) => {
    // req.user.id is the authenticated user's ID verified by the auth middleware
    const userId = req.user.id;
    const { username, score, category, difficulty, amount } = req.body;

    // Basic validation to ensure essential fields are present
    if (!score || !category || !difficulty) {
        return res.status(400).json({ message: 'Missing score, category, or difficulty data.' });
    }

    try {
        const newScore = new Score({
            user: userId,
            username: username, 
            score,
            category,
            difficulty,
            amount
        });

        await newScore.save();
        res.status(201).json(newScore);

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error while saving score.');
    }
};

// --- GET /api/scores/history ---
// Get all scores for the logged-in user
exports.getHistory = async (req, res) => {
    // Get the authenticated user ID from the middleware
    const userId = req.user.id; 

    try {
        const history = await Score.find({ user: userId })
            .sort({ createdAt: -1 })
            .lean(); 

        res.json(history);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error while fetching history.');
    }
};

// --- GET /api/scores/leaderboard ---
// Get top scores across all users
exports.getLeaderboard = async (req, res) => {
    try {
        const leaderboard = await Score.aggregate([
            // 1. Sort all scores by score descending, then by date descending
            { $sort: { score: -1, createdAt: -1 } },
            // 2. Group by username, taking the first (highest) score for each user
            {
                $group: {
                    _id: "$username", // Group by username
                    score: { $first: "$score" }, // Get the highest score (first after sort)
                    category: { $first: "$category" }, // Get category from highest score
                    difficulty: { $first: "$difficulty" }, // Get difficulty from highest score
                    createdAt: { $first: "$createdAt" } // Get date from highest score
                }
            },
            // 3. Sort by score descending, then by date descending
            { $sort: { score: -1, createdAt: -1 } },
            // 4. Limit to top 10
            { $limit: 10 },
            // 5. Project the final structure
            {
                $project: {
                    _id: 0,
                    username: "$_id",
                    score: "$score",
                    category: "$category",
                    difficulty: "$difficulty"
                }
            }
        ]);

        res.json(leaderboard);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error while fetching leaderboard.');
    }
};