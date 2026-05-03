const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const {
  createComment,
  getComments,
  updateComment,
  deleteComment,
} = require('../controllers/commentController');

const router = express.Router({ mergeParams: true });

router.use(authMiddleware);

// ✅ COMMENT ROUTES
router.post('/', createComment);           // POST /tasks/:taskId/comments
router.get('/', getComments);               // GET /tasks/:taskId/comments
router.put('/:commentId', updateComment);   // PUT /comments/:commentId
router.delete('/:commentId', deleteComment); // DELETE /comments/:commentId

module.exports = router;
