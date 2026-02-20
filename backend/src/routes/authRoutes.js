const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const registerController = require('../controllers/registerController');
const passwordResetController = require('../controllers/passwordResetController');

router.post('/login', authController.login);
router.post('/register', registerController.register);
router.post('/password-reset/request', passwordResetController.requestPasswordReset);
router.post('/password-reset/reset', passwordResetController.resetPassword);
router.get('/password-reset/validate/:token', passwordResetController.validateToken);

module.exports = router;
