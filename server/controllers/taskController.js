const db = require('../config/db');

// Create Task
const createTask = async (req, res) => {
  const { title, description } = req.body;
  try {
    const result = await db.query(
      'INSERT INTO tasks (user_id, title, description) VALUES ($1, $2, $3) RETURNING *',
      [req.user.id, title, description]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Create Task Error:', err);
    res.status(500).json({ error: 'Server error creating task' });
  }
};

// Get Tasks
const getTasks = async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM tasks WHERE user_id = $1 ORDER BY created_at DESC', [req.user.id]);
    res.json(result.rows);
  } catch (err) {
    console.error('Get Tasks Error:', err);
    res.status(500).json({ error: 'Server error fetching tasks' });
  }
};

// Update Task
const updateTask = async (req, res) => {
  const { id } = req.params;
  const { title, description, completed } = req.body;
  try {
    const taskResult = await db.query('SELECT * FROM tasks WHERE id = $1 AND user_id = $2', [id, req.user.id]);
    if (taskResult.rows.length === 0) {
      return res.status(404).json({ error: 'Task not found or unauthorized' });
    }

    const result = await db.query(
      'UPDATE tasks SET title = COALESCE($1, title), description = COALESCE($2, description), completed = COALESCE($3, completed), updated_at = CURRENT_TIMESTAMP WHERE id = $4 RETURNING *',
      [title, description, completed, id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error('Update Task Error:', err);
    res.status(500).json({ error: 'Server error updating task' });
  }
};

// Delete Task
const deleteTask = async (req, res) => {
  const { id } = req.params;
  try {
    const taskResult = await db.query('SELECT * FROM tasks WHERE id = $1 AND user_id = $2', [id, req.user.id]);
    if (taskResult.rows.length === 0) {
      return res.status(404).json({ error: 'Task not found or unauthorized' });
    }

    await db.query('DELETE FROM tasks WHERE id = $1', [id]);
    
    // Log task deletion
    await db.query('INSERT INTO logs (user_id, action, ip_address, details) VALUES ($1, $2, $3, $4)', [req.user.id, 'DELETE_TASK', req.ip, `Deleted task ${id}`]);
    
    res.json({ message: 'Task deleted successfully' });
  } catch (err) {
    console.error('Delete Task Error:', err);
    res.status(500).json({ error: 'Server error deleting task' });
  }
};

module.exports = {
  createTask,
  getTasks,
  updateTask,
  deleteTask
};
