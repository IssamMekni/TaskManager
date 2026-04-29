const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../config/db');

const registerUser = async (req, res) => {
  const { firstname, lastname, email, password } = req.body;

  try {
    const existingUser = await db.query('SELECT * FROM users WHERE email = $1', [email]);
    if (existingUser.rows.length > 0) {
      // Return generic message
      return res.status(400).json({ error: 'Email already registered' });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const result = await db.query(
      'INSERT INTO users (firstname, lastname, email, password_hash) VALUES ($1, $2, $3, $4) RETURNING id, firstname, lastname, email, role',
      [firstname, lastname, email, passwordHash]
    );

    res.status(201).json({ message: 'User registered successfully', user: result.rows[0] });
  } catch (err) {
    console.error('Registration Error:', err);
    res.status(500).json({ error: 'Server error during registration' });
  }
};

const loginUser = async (req, res) => {
  const { email, password } = req.body;

  try {
    const userResult = await db.query('SELECT * FROM users WHERE email = $1', [email]);
    if (userResult.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const user = userResult.rows[0];

    if (user.status !== 'active') {
      return res.status(403).json({ error: 'Account disabled. Please contact admin.' });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      // Log failed attempt
      await db.query('UPDATE users SET failed_attempts = failed_attempts + 1 WHERE id = $1', [user.id]);
      await db.query('INSERT INTO logs (user_id, action, ip_address, details) VALUES ($1, $2, $3, $4)', [user.id, 'FAILED_LOGIN', req.ip, 'Invalid password']);
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Reset failed attempts on success
    await db.query('UPDATE users SET failed_attempts = 0 WHERE id = $1', [user.id]);
    await db.query('INSERT INTO logs (user_id, action, ip_address, details) VALUES ($1, $2, $3, $4)', [user.id, 'SUCCESSFUL_LOGIN', req.ip, 'User logged in']);

    const payload = { id: user.id, role: user.role };
    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1h' });

    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 3600000 // 1 hour
    });

    res.json({ message: 'Logged in successfully', user: { id: user.id, email: user.email, role: user.role, firstname: user.firstname, lastname: user.lastname } });
  } catch (err) {
    console.error('Login Error:', err);
    res.status(500).json({ error: 'Server error during login' });
  }
};

const logoutUser = (req, res) => {
  res.cookie('token', '', { httpOnly: true, expires: new Date(0) });
  res.json({ message: 'Logged out successfully' });
};

const getProfile = async (req, res) => {
  try {
    const userResult = await db.query('SELECT id, firstname, lastname, email, role, status FROM users WHERE id = $1', [req.user.id]);
    if (userResult.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json({ user: userResult.rows[0] });
  } catch (err) {
    console.error('Get Profile Error:', err);
    res.status(500).json({ error: 'Server error fetching profile' });
  }
};

module.exports = {
  registerUser,
  loginUser,
  logoutUser,
  getProfile
};
