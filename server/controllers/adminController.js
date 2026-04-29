const db = require('../config/db');

// Get all users
const getAllUsers = async (req, res) => {
  try {
    const result = await db.query('SELECT id, firstname, lastname, email, role, status, failed_attempts, created_at FROM users ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (err) {
    console.error('Admin Get Users Error:', err);
    res.status(500).json({ error: 'Server error fetching users' });
  }
};

// Disable a user account
const toggleUserStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body; // 'active' or 'disabled'
  
  if (!['active', 'disabled'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }

  try {
    // Prevent admin from disabling themselves
    if (id === req.user.id) {
       return res.status(400).json({ error: 'Cannot change your own status' });
    }

    const result = await db.query('UPDATE users SET status = $1 WHERE id = $2 RETURNING id, email, status', [status, id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Log this action
    await db.query('INSERT INTO logs (user_id, action, ip_address, details) VALUES ($1, $2, $3, $4)', [req.user.id, `ADMIN_${status.toUpperCase()}_USER`, req.ip, `Admin changed status of user ${id} to ${status}`]);

    res.json({ message: `User status updated to ${status}`, user: result.rows[0] });
  } catch (err) {
    console.error('Admin Toggle Status Error:', err);
    res.status(500).json({ error: 'Server error updating user status' });
  }
};

// View Logs
const getLogs = async (req, res) => {
  try {
    const result = await db.query(`
      SELECT l.id, l.action, l.ip_address, l.details, l.created_at, u.email 
      FROM logs l
      LEFT JOIN users u ON l.user_id = u.id
      ORDER BY l.created_at DESC
      LIMIT 100
    `);
    res.json(result.rows);
  } catch (err) {
    console.error('Admin Get Logs Error:', err);
    res.status(500).json({ error: 'Server error fetching logs' });
  }
};

module.exports = {
  getAllUsers,
  toggleUserStatus,
  getLogs
};
