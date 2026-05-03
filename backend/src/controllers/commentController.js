const Comment = require('../models/Comment');
const Task = require('../models/Task');
const Project = require('../models/Project');
const User = require('../models/User');
const mongoose = require('mongoose');

const validateObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

// ✅ CREATE COMMENT
exports.createComment = async (req, res) => {
  try {
    const { taskId } = req.params;
    const { text } = req.body;
    const userId = req.user.id;

    console.log('📝 CREATE COMMENT:', { taskId, userId, text });

    // ✅ VALIDATION 1: Required fields
    if (!text || !text.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Comment text is required',
      });
    }

    if (!taskId) {
      return res.status(400).json({
        success: false,
        message: 'Task ID is required',
      });
    }

    // ✅ VALIDATION 2: Valid ObjectIds
    if (!validateObjectId(taskId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid Task ID format',
      });
    }

    if (!validateObjectId(userId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid User ID',
      });
    }

    // ✅ VALIDATION 3: Task exists
    const task = await Task.findById(taskId);
    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
      });
    }

    // ✅ VALIDATION 4: Get project and check membership
    const project = await Project.findById(task.project);
    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found',
      });
    }

    // ✅ AUTHORIZATION: Only project members can comment
    const isOwner = project.owner.toString() === userId;
    const isMember = project.members.some(member => member.toString() === userId);
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isMember && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Only project members can comment on tasks',
      });
    }

    // ✅ CREATE COMMENT
    const comment = await Comment.create({
      user: new mongoose.Types.ObjectId(userId),
      task: new mongoose.Types.ObjectId(taskId),
      text: text.trim(),
    }).then(c => c.populate('user', 'name email'));

    console.log('✅ Comment created:', comment);

    res.status(201).json({
      success: true,
      message: 'Comment created successfully',
      data: comment,
    });
  } catch (error) {
    console.error('❌ Error creating comment:', error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ✅ GET ALL COMMENTS FOR A TASK
exports.getComments = async (req, res) => {
  try {
    const { taskId } = req.params;
    const userId = req.user.id;

    console.log('📖 GET COMMENTS:', { taskId });

    // ✅ VALIDATION 1: Valid ObjectId
    if (!validateObjectId(taskId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid Task ID format',
      });
    }

    // ✅ VALIDATION 2: Task exists
    const task = await Task.findById(taskId);
    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
      });
    }

    // ✅ VALIDATION 3: Get project and check access
    const project = await Project.findById(task.project);
    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found',
      });
    }

    // ✅ AUTHORIZATION: Only project members can view comments
    const isOwner = project.owner.toString() === userId;
    const isMember = project.members.some(member => member.toString() === userId);
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isMember && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'You do not have access to view these comments',
      });
    }

    // ✅ GET COMMENTS (sorted by most recent)
    const comments = await Comment.find({ task: taskId })
      .populate('user', 'name email')
      .sort({ createdAt: -1 });

    console.log('✅ Comments retrieved:', comments.length);

    res.json({
      success: true,
      data: comments,
      count: comments.length,
    });
  } catch (error) {
    console.error('❌ Error fetching comments:', error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ✅ UPDATE COMMENT
exports.updateComment = async (req, res) => {
  try {
    const { commentId } = req.params;
    const { text } = req.body;
    const userId = req.user.id;
    const userRole = req.user.role;

    console.log('✏️ UPDATE COMMENT:', { commentId, userId });

    // ✅ VALIDATION 1: Required fields
    if (!text || !text.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Comment text is required',
      });
    }

    if (!commentId) {
      return res.status(400).json({
        success: false,
        message: 'Comment ID is required',
      });
    }

    // ✅ VALIDATION 2: Valid ObjectId
    if (!validateObjectId(commentId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid Comment ID format',
      });
    }

    // ✅ VALIDATION 3: Comment exists
    const comment = await Comment.findById(commentId);
    if (!comment) {
      return res.status(404).json({
        success: false,
        message: 'Comment not found',
      });
    }

    // ✅ AUTHORIZATION: Only comment owner or admin can edit
    if (comment.user.toString() !== userId && userRole !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'You can only edit your own comments',
      });
    }

    // ✅ UPDATE COMMENT
    const updatedComment = await Comment.findByIdAndUpdate(
      commentId,
      { text: text.trim() },
      { new: true }
    ).populate('user', 'name email');

    console.log('✅ Comment updated:', updatedComment);

    res.json({
      success: true,
      message: 'Comment updated successfully',
      data: updatedComment,
    });
  } catch (error) {
    console.error('❌ Error updating comment:', error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ✅ DELETE COMMENT
exports.deleteComment = async (req, res) => {
  try {
    const { commentId } = req.params;
    const userId = req.user.id;
    const userRole = req.user.role;

    console.log('🗑️ DELETE COMMENT:', { commentId, userId });

    // ✅ VALIDATION 1: Comment ID required
    if (!commentId) {
      return res.status(400).json({
        success: false,
        message: 'Comment ID is required',
      });
    }

    // ✅ VALIDATION 2: Valid ObjectId
    if (!validateObjectId(commentId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid Comment ID format',
      });
    }

    // ✅ VALIDATION 3: Comment exists
    const comment = await Comment.findById(commentId);
    if (!comment) {
      return res.status(404).json({
        success: false,
        message: 'Comment not found',
      });
    }

    // ✅ AUTHORIZATION: Only comment owner or admin can delete
    if (comment.user.toString() !== userId && userRole !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'You can only delete your own comments',
      });
    }

    // ✅ DELETE COMMENT
    await Comment.findByIdAndDelete(commentId);

    console.log('✅ Comment deleted');

    res.json({
      success: true,
      message: 'Comment deleted successfully',
    });
  } catch (error) {
    console.error('❌ Error deleting comment:', error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
