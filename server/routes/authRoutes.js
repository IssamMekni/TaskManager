const express = require('express');
const router = express.Router();
const { registerUser, loginUser, logoutUser, getProfile } = require('../controllers/authController');
const { validateRegister, validateLogin } = require('../validators/authValidator');
const { requireAuth } = require('../middleware/authMiddleware');

router.post('/register', validateRegister, registerUser);
router.post('/login', validateLogin, loginUser);
router.post('/logout', logoutUser);
router.get('/profile', requireAuth, getProfile);

module.exports = router;
