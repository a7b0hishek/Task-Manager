const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const {
  getAlerts,
  getOverdueTasks,
  getUpcomingTasks,
  getTasksByDueDate,
} = require('../controllers/alertController');

const router = express.Router();

router.use(authMiddleware);

// ✅ ALERT ROUTES
router.get('/', getAlerts);                    // GET /api/alerts (combined)
router.get('/overdue', getOverdueTasks);       // GET /api/alerts/overdue
router.get('/upcoming', getUpcomingTasks);     // GET /api/alerts/upcoming
router.get('/by-date', getTasksByDueDate);     // GET /api/alerts/by-date

module.exports = router;
