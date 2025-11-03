// server.js
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config(); 

const app = express();
const PORT = process.env.PORT || 3000;
const DB_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/quizgalaxy';

// --- Middlewares ---
app.use(cors()); 
app.use(express.json()); // Body parser

// --- Database Connection ---
mongoose.connect(DB_URI)
  .then(() => console.log('MongoDB successfully connected!'))
  .catch(err => console.error('MongoDB connection error:', err));

// --- Root Route ---
app.get('/', (req, res) => {
  res.status(200).send('Quiz Galaxy Backend API is running.');
});

// --- API Routes ---
const authRoutes = require('./routes/authRoutes');
const scoreRoutes = require('./routes/scoreRoutes'); // Imported

app.use('/api/auth', authRoutes);
app.use('/api/scores', scoreRoutes); // Used

// --- Start Server ---
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});