const cron = require('node-cron');
const Task = require('../models/Task');
const User = require('../models/User');
const mongoose = require('mongoose');

// ✅ CRON JOB: Check for deadline alerts every hour
const startDeadlineAlertsCron = () => {
  console.log('⏰ Initializing Deadline Alerts Cron Job...');

  // Run every hour at minute 0
  const task = cron.schedule('0 * * * *', async () => {
    try {
      console.log('\n🔔 === RUNNING DEADLINE ALERTS CHECK ===');
      console.log('Time:', new Date().toISOString());

      const now = new Date();
      const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
      const oneWeekLater = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

      // ✅ Find OVERDUE tasks
      const overdueTasks = await Task.find({
        dueDate: { $lt: now },
        status: { $ne: 'done' },
      })
        .populate('assignee', 'name email')
        .populate('project', 'title');

      if (overdueTasks.length > 0) {
        console.log(`\n🔴 OVERDUE ALERT: ${overdueTasks.length} task(s) overdue!`);
        overdueTasks.forEach(task => {
          const daysOverdue = Math.floor(
            (now - task.dueDate) / (1000 * 60 * 60 * 24)
          );
          console.log(
            `  ⚠️ [${daysOverdue}d overdue] ${task.title} (Assignee: ${task.assignee?.name || 'N/A'})`
          );
        });
        // TODO: Send email/push notifications here
      }

      // ✅ Find UPCOMING tasks (next 24 hours)
      const upcomingTasks = await Task.find({
        dueDate: {
          $gte: now,
          $lt: tomorrow,
        },
        status: { $ne: 'done' },
      })
        .populate('assignee', 'name email')
        .populate('project', 'title');

      if (upcomingTasks.length > 0) {
        console.log(`\n🟡 UPCOMING ALERT: ${upcomingTasks.length} task(s) due within 24h!`);
        upcomingTasks.forEach(task => {
          const hoursLeft = Math.ceil((task.dueDate - now) / (1000 * 60 * 60));
          console.log(
            `  ⏱️ [${hoursLeft}h left] ${task.title} (Assignee: ${task.assignee?.name || 'N/A'})`
          );
        });
        // TODO: Send email/push notifications here
      }

      // ✅ Summary
      console.log('\n📊 ALERTS SUMMARY:');
      console.log(`  Total Overdue: ${overdueTasks.length}`);
      console.log(`  Total Upcoming (24h): ${upcomingTasks.length}`);
      console.log(`  Check completed at: ${new Date().toISOString()}`);
      console.log('✅ === END DEADLINE ALERTS CHECK ===\n');
    } catch (error) {
      console.error('❌ Error in deadline alerts cron:', error.message);
    }
  });

  console.log('✅ Deadline Alerts Cron Job Started (runs every hour)');
  return task;
};

// ✅ BONUS: Daily summary cron (runs at 9 AM)
const startDailySummaryCron = () => {
  console.log('📅 Initializing Daily Summary Cron Job...');

  // Run every day at 9 AM
  const task = cron.schedule('0 9 * * *', async () => {
    try {
      console.log('\n📅 === DAILY DEADLINE SUMMARY ===');

      const now = new Date();
      const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
      const endOfWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

      const overdue = await Task.countDocuments({
        dueDate: { $lt: now },
        status: { $ne: 'done' },
      });

      const today = await Task.countDocuments({
        dueDate: {
          $gte: now,
          $lt: tomorrow,
        },
        status: { $ne: 'done' },
      });

      const thisWeek = await Task.countDocuments({
        dueDate: {
          $gte: tomorrow,
          $lt: endOfWeek,
        },
        status: { $ne: 'done' },
      });

      console.log('📊 Daily Summary:');
      console.log(`  🔴 Overdue: ${overdue}`);
      console.log(`  🟡 Due Today: ${today}`);
      console.log(`  🟢 Due This Week: ${thisWeek}`);
      console.log('✅ === END DAILY SUMMARY ===\n');
    } catch (error) {
      console.error('❌ Error in daily summary cron:', error.message);
    }
  });

  console.log('✅ Daily Summary Cron Job Started (runs at 9 AM daily)');
  return task;
};

module.exports = {
  startDeadlineAlertsCron,
  startDailySummaryCron,
};
