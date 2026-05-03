require('dotenv').config();
const express = require('express');
const net = require('net');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const projectRoutes = require('./routes/projectRoutes');
const taskRoutes = require('./routes/taskRoutes');
const alertRoutes = require('./routes/alertRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const authMiddleware = require('./middleware/authMiddleware');
const {
  updateComment,
  deleteComment,
} = require('./controllers/commentController');
const {
  startDeadlineAlertsCron,
  startDailySummaryCron,
} = require('./services/cronJobs');

const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 5555;

app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:5174', 'http://localhost:5175'],
  credentials: true,
}));

app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/projects/:projectId/tasks', taskRoutes);
app.use('/api/alerts', alertRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/notifications', notificationRoutes);

// ✅ Direct comment routes
app.put('/api/comments/:commentId', authMiddleware, updateComment);
app.delete('/api/comments/:commentId', authMiddleware, deleteComment);

// ✅ Global tasks routes
const { getMyTasks, updateTask, deleteTask } = require('./controllers/taskController');
app.get('/api/tasks/my-tasks', authMiddleware, getMyTasks);
app.put('/api/tasks/:id', authMiddleware, updateTask);
app.delete('/api/tasks/:id', authMiddleware, deleteTask);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

const findAvailablePort = async (startPort, maxAttempts = 5) => {
  let port = Number(startPort);
  for (let i = 0; i < maxAttempts; i++) {
    try {
      await new Promise((resolve, reject) => {
        const tester = net.createServer()
          .once('error', (err) => {
            tester.close();
            reject(err);
          })
          .once('listening', () => {
            tester.close();
            resolve();
          })
          .listen(port);
      });

      return port;
    } catch (err) {
      if (err.code === 'EADDRINUSE') {
        port += 1;
        continue;
      }
      throw err;
    }
  }

  throw new Error(`No available ports starting at ${startPort}`);
};

const startServer = async () => {
  await connectDB();

  // ✅ Start cron jobs only after MongoDB is ready and keep references so we can stop them.
  const deadlineTask = startDeadlineAlertsCron();
  const dailyTask = startDailySummaryCron();

  const chosenPort = await findAvailablePort(PORT, 10);

  const server = app.listen(chosenPort, () => {
    console.log(`Server running on port ${chosenPort}`);
  });

  const shutdown = async (signal) => {
    console.log(`\nReceived ${signal}. Shutting down gracefully...`);
    try {
      if (server) {
        server.close(() => console.log('HTTP server closed'));
      }

      if (deadlineTask && typeof deadlineTask.stop === 'function') deadlineTask.stop();
      if (dailyTask && typeof dailyTask.stop === 'function') dailyTask.stop();

      try {
        await mongoose.connection.close();
        console.log('MongoDB connection closed');
      } catch (err) {
        console.error('Error closing MongoDB connection:', err.message);
      }

      process.exit(0);
    } catch (err) {
      console.error('Error during shutdown:', err.message);
      process.exit(1);
    }
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));

  process.on('unhandledRejection', (reason) => {
    console.error('Unhandled Rejection:', reason);
  });

  process.on('uncaughtException', (err) => {
    console.error('Uncaught Exception:', err);
    shutdown('uncaughtException');
  });
};

startServer().catch((error) => {
  console.error('Failed to start server:', error.message);
  process.exit(1);
});
