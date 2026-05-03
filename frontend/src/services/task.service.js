import api from './api';
import { ENDPOINTS } from '../utils/constants';

// Tasks

/**
 * Fetch tasks by project
 * @param {string} projectId - Project ID
 * @returns {Promise}
 */
export const getTasksByProject = (projectId) =>
  api.get(`/projects/${projectId}/tasks`);

/**
 * Fetch all tasks assigned to the current user globally
 * @returns {Promise}
 */
export const getMyTasks = () =>
  api.get('/tasks/my-tasks');

/**
 * Fetch single task by ID
 * @param {string} projectId - Project ID
 * @param {string} taskId - Task ID
 * @returns {Promise}
 */
export const getTask = (projectId, taskId) =>
  api.get(`/projects/${projectId}/tasks/${taskId}`);

/**
 * Create new task
 * @param {string} projectId - Project ID
 * @param {Object} taskData - { title, description, priority, dueDate?, assigneeId? }
 * @returns {Promise}
 */
export const createTask = async (projectId, taskData) => {
  const user = JSON.parse(localStorage.getItem('user'));
  console.log("USER:", user);
  console.log("TASK DATA:", taskData);
  const res = await api.post(`/projects/${projectId}/tasks`, taskData);
  console.log("RESPONSE:", res);
  return res;
};

/**
 * Update task
 * @param {string} projectId - Project ID
 * @param {string} taskId - Task ID
 * @param {Object} taskData - Partial task data to update
 * @returns {Promise}
 */
export const updateTask = (taskId, taskData) =>
  api.put(`/tasks/${taskId}`, taskData);

/**
 * Delete task
 * @param {string} projectId - Project ID
 * @param {string} taskId - Task ID
 * @returns {Promise}
 */
export const deleteTask = (taskId) =>
  api.delete(`/tasks/${taskId}`);

// Comments

/**
 * Get comments for a task
 * @param {string} taskId - Task ID
 * @returns {Promise}
 */
export const getComments = (taskId) =>
  api.get(`${ENDPOINTS.TASKS}/${taskId}/comments`);

/**
 * Add comment to task
 * @param {string} taskId - Task ID
 * @param {Object} data - { message }
 * @returns {Promise}
 */
export const addComment = (taskId, data) =>
  api.post(`${ENDPOINTS.TASKS}/${taskId}/comments`, data);

/**
 * Delete comment
 * @param {string} taskId - Task ID
 * @param {string} commentId - Comment ID
 * @returns {Promise}
 */
export const deleteComment = (taskId, commentId) =>
  api.delete(`${ENDPOINTS.TASKS}/${taskId}/comments/${commentId}`);

// Project Members (for assignee dropdown)

/**
 * Get project members for assignee dropdown
 * @param {string} projectId - Project ID
 * @returns {Promise}
 */
export const getProjectMembers = (projectId) =>
  api.get(`${ENDPOINTS.PROJECTS}/${projectId}/members`);

export default {
  getTasksByProject,
  getMyTasks,
  getTask,
  createTask,
  updateTask,
  deleteTask,
  getComments,
  addComment,
  deleteComment,
  getProjectMembers,
};
