// controllers/authController.js
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User'); // Import the User model

// --- User Registration Logic ---
exports.register = async (req, res) => {
  const { username, password } = req.body;

  try {
    // 1. Check if the user already exists
    let user = await User.findOne({ username });
    if (user) {
      return res.status(400).json({ message: 'User already exists.' });
    }

    // 2. Create a new User instance
    user = new User({ username, password });

    // 3. Hash the password (Security step)
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(password, salt);

    // 4. Save the user to the database
    await user.save();

    // 5. Respond with success
    res.status(201).json({ message: 'User registered successfully.' });

  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error during registration.');
  }
};

// --- User Login Logic ---
exports.login = async (req, res) => {
  const { username, password } = req.body;

  try {
    // 1. Check if the user exists
    const user = await User.findOne({ username });
    if (!user) {
      return res.status(400).json({ message: 'Invalid Credentials.' });
    }

    // 2. Compare the provided password with the hashed password in the database
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid Credentials.' });
    }

    // 3. Create and return a JSON Web Token (JWT)
    const payload = {
      user: {
        id: user.id, // Store the MongoDB ID in the token
        username: user.username
      }
    };

    jwt.sign(
      payload,
      process.env.JWT_SECRET,
      { expiresIn: '1h' }, // Token expires in 1 hour
      (err, token) => {
        if (err) throw err;
        // Success: Send the token back to the client
        res.json({ token, username: user.username }); 
      }
    );

  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error during login.');
  }
};