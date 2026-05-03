const Task = require('../models/Task');
const User = require('../models/User');
const Project = require('../models/Project');
const Notification = require('../models/Notification');
const mongoose = require('mongoose');

const validateObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

exports.createTask = async (req, res) => {
  try {
    const user = req.user;
    const project = await Project.findById(req.params.projectId);

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    // ADMIN OR OWNER
    if (
      user.role !== "admin" &&
      project.owner.toString() !== user._id
    ) {
      return res.status(403).json({ message: "Not allowed" });
    }

    const task = await Task.create({
      ...req.body,
      project: project._id,
    });

    const populatedTask = await task.populate('assignee', 'name email');
    res.status(201).json(populatedTask);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getTasks = async (req, res) => {
  try {
    const { projectId } = req.params;

    if (!validateObjectId(projectId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid Project ID',
      });
    }

    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found',
      });
    }

    if (
      req.user.role !== 'admin' &&
      project.owner.toString() !== req.user.id &&
      !project.members.includes(req.user.id)
    ) {
      return res.status(403).json({
        success: false,
        message: 'You do not have access to this project',
      });
    }

    const query = { project: projectId };
    if (req.user.role !== 'admin') {
      query.assignee = req.user.id;
    }

    const tasks = await Task.find(query).populate(
      'assignee',
      'name email'
    );

    res.json({
      success: true,
      data: tasks,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.getTaskById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!validateObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid Task ID',
      });
    }

    const task = await Task.findById(id).populate('assignee', 'name email');
    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
      });
    }

    res.json({
      success: true,
      data: task,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.updateTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) return res.status(404).json({ message: "Task not found" });

    const user = req.user;

    if (
      user.role !== "admin" &&
      task.assignee?.toString() !== user._id
    ) {
      return res.status(403).json({ message: "Not allowed" });
    }

    Object.assign(task, req.body);
    await task.save();

    const populatedTask = await task.populate('assignee', 'name email');

    res.json({
      success: true,
      data: populatedTask
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) return res.status(404).json({ message: "Task not found" });

    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Only admin can delete" });
    }

    await task.deleteOne();

    res.json({ message: "Task deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getMyTasks = async (req, res) => {
  try {
    const userId = req.user.id;

    if (!validateObjectId(userId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid User ID',
      });
    }

    const tasks = await Task.find({
      assignee: userId,
    }).populate('assignee', 'name email').populate('project', 'title owner');

    res.status(200).json({
      success: true,
      message: 'Your tasks retrieved successfully',
      data: tasks,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
