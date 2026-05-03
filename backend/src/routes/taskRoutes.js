const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
  getMyTasks,
} = require('../controllers/taskController');
const commentRoutes = require('./commentRoutes');

const router = express.Router({ mergeParams: true });

router.use(authMiddleware);

router.get('/my-tasks', getMyTasks);
router.post('/', createTask);
router.get('/', getTasks);

// ✅ Nested comment routes: /tasks/:taskId/comments
router.use('/:taskId/comments', commentRoutes);

router.get('/:id', getTaskById);
router.put('/:id', updateTask);
router.delete('/:id', deleteTask);

module.exports = router;
