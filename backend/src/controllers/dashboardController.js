const Project = require('../models/Project');
const Task = require('../models/Task');
const mongoose = require('mongoose');

exports.getDashboardStats = async (req, res) => {
  try {
    const userId = req.user.id;
    const userRole = req.user.role;

    // 1. Get Projects
    let projects;
    if (userRole === 'admin') {
      projects = await Project.find();
    } else {
      projects = await Project.find({
        $or: [
          { owner: new mongoose.Types.ObjectId(userId) },
          { 'members.user': new mongoose.Types.ObjectId(userId) },
        ],
      });
    }

    const totalProjects = projects.length;
    const projectIds = projects.map(p => p._id);

    // 2. Get Tasks
    let taskQuery = { project: { $in: projectIds } };
    if (userRole !== 'admin') {
      taskQuery.assignee = new mongoose.Types.ObjectId(userId);
    }

    const tasks = await Task.find(taskQuery);
    
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(t => t.status === 'done').length;
    
    // Overdue tasks: dueDate < today and status != 'done'
    const today = new Date();
    const overdueTasks = tasks.filter(t => {
      if (!t.dueDate) return false;
      return new Date(t.dueDate) < today && t.status !== 'done';
    }).length;

    // My tasks (even for admin, it's tasks assigned to them)
    const myTasksCount = await Task.countDocuments({
      project: { $in: projectIds },
      assignee: new mongoose.Types.ObjectId(userId)
    });

    res.json({
      success: true,
      data: {
        totalProjects,
        totalTasks,
        completedTasks,
        overdueTasks,
        myTasks: myTasksCount,
        recentTasks: tasks.slice(0, 5) // Send some recent tasks
      }
    });

  } catch (error) {
    console.error('❌ Error fetching dashboard stats:', error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.getAnalytics = async (req, res) => {
  try {
    const userId = req.user.id;
    const userRole = req.user.role;

    // Get Projects
    let projects;
    if (userRole === 'admin') {
      projects = await Project.find();
    } else {
      projects = await Project.find({
        $or: [
          { owner: new mongoose.Types.ObjectId(userId) },
          { 'members.user': new mongoose.Types.ObjectId(userId) },
        ],
      });
    }

    const projectIds = projects.map(p => p._id);

    // Get Tasks
    let taskQuery = { project: { $in: projectIds } };
    if (userRole !== 'admin') {
      taskQuery.assignee = new mongoose.Types.ObjectId(userId);
    }

    const tasks = await Task.find(taskQuery);

    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(t => t.status === 'done').length;
    const pendingTasks = totalTasks - completedTasks;
    
    const today = new Date();
    const overdueTasks = tasks.filter(t => {
      if (!t.dueDate) return false;
      return new Date(t.dueDate) < today && t.status !== 'done';
    }).length;

    // Tasks per day aggregation (based on createdAt)
    const tasksPerDayMap = {};
    
    // Initialize last 7 days to 0
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      tasksPerDayMap[d.toISOString().split('T')[0]] = 0;
    }

    tasks.forEach(t => {
      const dateStr = new Date(t.createdAt).toISOString().split('T')[0];
      if (tasksPerDayMap[dateStr] !== undefined) {
        tasksPerDayMap[dateStr]++;
      }
    });

    const tasksPerDay = Object.keys(tasksPerDayMap).map(date => ({
      date,
      count: tasksPerDayMap[date]
    }));

    res.json({
      success: true,
      data: {
        totalTasks,
        completedTasks,
        pendingTasks,
        overdueTasks,
        tasksPerDay
      }
    });
  } catch (error) {
    console.error('❌ Error fetching analytics:', error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
