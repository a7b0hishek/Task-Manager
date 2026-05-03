const Task = require('../models/Task');
const Project = require('../models/Project');
const mongoose = require('mongoose');

const validateObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

// ✅ GET DEADLINE ALERTS
exports.getAlerts = async (req, res) => {
  try {
    const userId = req.user.id;
    const userRole = req.user.role;

    console.log('🔔 === GET DEADLINE ALERTS ===');
    console.log('User ID:', userId);

    // ✅ STEP 1: Get current time
    const now = new Date();
    const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);

    console.log('Now:', now);
    console.log('Tomorrow:', tomorrow);

    // ✅ STEP 2: Build query for user's tasks
    let taskQuery = {};

    if (userRole !== 'admin') {
      // Non-admin: only see their assigned tasks
      taskQuery = {
        assignee: new mongoose.Types.ObjectId(userId),
      };
    }
    // Admin: sees all tasks with due dates

    // ✅ STEP 3: Fetch OVERDUE tasks (efficient query)
    const overdueTasks = await Task.find({
      ...taskQuery,
      dueDate: { $lt: now },
      status: { $ne: 'done' }, // Exclude completed tasks
    })
      .populate('assignee', 'name email')
      .populate('project', 'title')
      .sort({ dueDate: 1 });

    console.log('🔴 Overdue tasks found:', overdueTasks.length);

    // ✅ STEP 4: Fetch UPCOMING tasks (within 24 hours)
    const upcomingTasks = await Task.find({
      ...taskQuery,
      dueDate: {
        $gte: now,
        $lt: tomorrow,
      },
      status: { $ne: 'done' },
    })
      .populate('assignee', 'name email')
      .populate('project', 'title')
      .sort({ dueDate: 1 });

    console.log('🟡 Upcoming tasks found:', upcomingTasks.length);

    // ✅ STEP 5: Calculate days overdue for each task
    const formattedOverdue = overdueTasks.map(task => ({
      ...task.toObject(),
      daysOverdue: Math.floor(
        (now - task.dueDate) / (1000 * 60 * 60 * 24)
      ),
      alertType: 'OVERDUE',
    }));

    // ✅ STEP 6: Calculate hours until due for upcoming tasks
    const formattedUpcoming = upcomingTasks.map(task => ({
      ...task.toObject(),
      hoursUntilDue: Math.ceil(
        (task.dueDate - now) / (1000 * 60 * 60)
      ),
      alertType: 'UPCOMING',
    }));

    console.log('✅ === ALERTS READY ===\n');

    res.json({
      success: true,
      data: {
        overdue: formattedOverdue,
        upcoming: formattedUpcoming,
        summary: {
          overdueCount: formattedOverdue.length,
          upcomingCount: formattedUpcoming.length,
          totalAlerts: formattedOverdue.length + formattedUpcoming.length,
          generatedAt: now.toISOString(),
        },
      },
    });
  } catch (error) {
    console.error('❌ Error fetching alerts:', error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ✅ GET OVERDUE TASKS ONLY
exports.getOverdueTasks = async (req, res) => {
  try {
    const userId = req.user.id;
    const userRole = req.user.role;

    console.log('🔴 === GET OVERDUE TASKS ===');

    const now = new Date();

    let taskQuery = {};
    if (userRole !== 'admin') {
      taskQuery = { assignee: new mongoose.Types.ObjectId(userId) };
    }

    const overdueTasks = await Task.find({
      ...taskQuery,
      dueDate: { $lt: now },
      status: { $ne: 'done' },
    })
      .populate('assignee', 'name email')
      .populate('project', 'title')
      .sort({ dueDate: 1 });

    console.log('🔴 Overdue tasks:', overdueTasks.length);

    res.json({
      success: true,
      data: overdueTasks.map(task => ({
        ...task.toObject(),
        daysOverdue: Math.floor((now - task.dueDate) / (1000 * 60 * 60 * 24)),
      })),
      count: overdueTasks.length,
    });
  } catch (error) {
    console.error('❌ Error:', error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ✅ GET UPCOMING TASKS (next 24 hours)
exports.getUpcomingTasks = async (req, res) => {
  try {
    const userId = req.user.id;
    const userRole = req.user.role;

    console.log('🟡 === GET UPCOMING TASKS (24h) ===');

    const now = new Date();
    const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);

    let taskQuery = {};
    if (userRole !== 'admin') {
      taskQuery = { assignee: new mongoose.Types.ObjectId(userId) };
    }

    const upcomingTasks = await Task.find({
      ...taskQuery,
      dueDate: {
        $gte: now,
        $lt: tomorrow,
      },
      status: { $ne: 'done' },
    })
      .populate('assignee', 'name email')
      .populate('project', 'title')
      .sort({ dueDate: 1 });

    console.log('🟡 Upcoming tasks:', upcomingTasks.length);

    res.json({
      success: true,
      data: upcomingTasks.map(task => ({
        ...task.toObject(),
        hoursUntilDue: Math.ceil((task.dueDate - now) / (1000 * 60 * 60)),
      })),
      count: upcomingTasks.length,
    });
  } catch (error) {
    console.error('❌ Error:', error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ✅ BONUS: Get all tasks with due dates (sorted by urgency)
exports.getTasksByDueDate = async (req, res) => {
  try {
    const userRole = req.user.role;
    const userId = req.user.id;

    console.log('📅 === GET TASKS BY DUE DATE ===');

    const now = new Date();

    let taskQuery = {};
    if (userRole !== 'admin') {
      taskQuery = { assignee: new mongoose.Types.ObjectId(userId) };
    }

    const tasksWithDates = await Task.find({
      ...taskQuery,
      dueDate: { $exists: true, $ne: null },
      status: { $ne: 'done' },
    })
      .populate('assignee', 'name email')
      .populate('project', 'title')
      .sort({ dueDate: 1 });

    console.log('📅 Tasks with due dates:', tasksWithDates.length);

    const categorized = {
      overdue: [],
      today: [],
      tomorrow: [],
      thisWeek: [],
      later: [],
    };

    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const tomorrowDate = new Date(today);
    tomorrowDate.setDate(tomorrowDate.getDate() + 1);
    const endOfWeek = new Date(today);
    endOfWeek.setDate(endOfWeek.getDate() + 7);

    tasksWithDates.forEach(task => {
      const taskDate = new Date(task.dueDate.getFullYear(), task.dueDate.getMonth(), task.dueDate.getDate());

      if (taskDate < today) {
        categorized.overdue.push(task);
      } else if (taskDate.getTime() === today.getTime()) {
        categorized.today.push(task);
      } else if (taskDate.getTime() === tomorrowDate.getTime()) {
        categorized.tomorrow.push(task);
      } else if (taskDate < endOfWeek) {
        categorized.thisWeek.push(task);
      } else {
        categorized.later.push(task);
      }
    });

    res.json({
      success: true,
      data: categorized,
      summary: {
        total: tasksWithDates.length,
        overdue: categorized.overdue.length,
        today: categorized.today.length,
        tomorrow: categorized.tomorrow.length,
        thisWeek: categorized.thisWeek.length,
        later: categorized.later.length,
      },
    });
  } catch (error) {
    console.error('❌ Error:', error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
