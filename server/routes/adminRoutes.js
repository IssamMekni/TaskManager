const express = require('express');
const router = express.Router();
const { getAllUsers, toggleUserStatus, getLogs } = require('../controllers/adminController');
const { requireAuth, requireAdmin } = require('../middleware/authMiddleware');

// All admin routes require both authentication and admin role
router.use(requireAuth);
router.use(requireAdmin);

router.get('/users', getAllUsers);
router.put('/users/:id/status', toggleUserStatus);
router.get('/logs', getLogs);

module.exports = router;
