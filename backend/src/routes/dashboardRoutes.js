const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const { getDashboardStats, getAnalytics } = require('../controllers/dashboardController');

const router = express.Router();

router.use(authMiddleware);

router.get('/stats', getDashboardStats);
router.get('/analytics', getAnalytics);

module.exports = router;
