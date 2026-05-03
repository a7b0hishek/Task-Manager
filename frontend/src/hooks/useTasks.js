import { useCallback } from 'react';
import useTasksStore from '../store/tasks.store';
import useAuth from './useAuth';
import useRole from './useRole';
import * as taskService from '../services/task.service';
import { getErrorMessage } from '../utils/errors';

/**
 * Custom hook for task management with API integration
 * Handles CRUD operations, loading/error states, and optimistic updates
 */
export const useTasks = () => {
  const { user } = useAuth();
  const { isAdmin } = useRole();

  // Store selectors
  const tasks = useTasksStore((state) => state.tasks);
  const loading = useTasksStore((state) => state.loading);
  const error = useTasksStore((state) => state.error);
  const selectedTask = useTasksStore((state) => state.selectedTask);
  const filter = useTasksStore((state) => state.filter);
  const searchQuery = useTasksStore((state) => state.searchQuery);

  // Store actions
  const setTasks = useTasksStore((state) => state.setTasks);
  const setLoading = useTasksStore((state) => state.setLoading);
  const setError = useTasksStore((state) => state.setError);
  const setSelectedTask = useTasksStore((state) => state.setSelectedTask);
  const addTask = useTasksStore((state) => state.addTask);
  const updateTaskLocal = useTasksStore((state) => state.updateTaskLocal);
  const removeTask = useTasksStore((state) => state.removeTask);
  const clearError = useTasksStore((state) => state.clearError);
  const getFilteredTasks = useTasksStore((state) => state.getFilteredTasks);
  const getTasksByStatus = useTasksStore((state) => state.getTasksByStatus);
  const setFilter = useTasksStore((state) => state.setFilter);
  const setSearchQuery = useTasksStore((state) => state.setSearchQuery);

  // Fetch all tasks for a project
  const fetchTasks = useCallback(async (projectId) => {
    try {
      setLoading(true);
      setError(null);
      const { data } = await taskService.getTasksByProject(projectId);
      setTasks(data || []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [setTasks, setLoading, setError]);

  // Fetch single task
  const fetchTask = useCallback(
    async (projectId, taskId) => {
      try {
        setLoading(true);
        const { data } = await taskService.getTask(projectId, taskId);
        setSelectedTask(data);
        return data;
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    },
    [setSelectedTask, setLoading, setError]
  );

  // Create task
  const createTaskAction = useCallback(
    async (projectId, taskData) => {
      try {
        setLoading(true);
        setError(null);
        const { data } = await taskService.createTask(projectId, taskData);
        addTask(data);
        return data;
      } catch (err) {
        setError(getErrorMessage(err));
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [addTask, setLoading, setError]
  );

  // Update task
  const updateTaskAction = useCallback(
    async (projectId, taskId, updates) => {
      let originalTask;
      try {
        originalTask = tasks.find((t) => t._id === taskId);

        // Optimistic update
        updateTaskLocal(taskId, updates);

        // API call
        const { data } = await taskService.updateTask(taskId, updates);
        updateTaskLocal(taskId, data);
        return data;
      } catch (err) {
        // Revert on error
        if (originalTask) {
          updateTaskLocal(taskId, originalTask);
        }
        setError(getErrorMessage(err));
        throw err;
      }
    },
    [tasks, updateTaskLocal, setError]
  );

  // Delete task
  const deleteTaskAction = useCallback(
    async (projectId, taskId) => {
      let deletedTask;
      try {
        deletedTask = tasks.find((t) => t._id === taskId);

        // Optimistic delete
        removeTask(taskId);

        // API call
        await taskService.deleteTask(taskId);
      } catch (err) {
        // Revert on error
        if (deletedTask) {
          addTask(deletedTask);
        }
        setError(getErrorMessage(err));
        throw err;
      }
    },
    [tasks, removeTask, addTask, setError]
  );

  // Check if user can edit task
  const canEditTask = useCallback(
    (task) => {
      if (isAdmin) return true;
      if (user?._id === task.createdBy?._id || user?._id === task.assignee?._id || user?._id === task.assignee) return true;
      return false;
    },
    [user, isAdmin]
  );

  // Check if user can delete task
  const canDeleteTask = useCallback(
    () => {
      if (isAdmin) return true;
      return false;
    },
    [isAdmin]
  );

  return {
    // State
    tasks,
    loading,
    error,
    selectedTask,
    filter,
    searchQuery,

    // Actions
    fetchTasks,
    fetchTask,
    createTask: createTaskAction,
    updateTask: updateTaskAction,
    deleteTask: deleteTaskAction,

    // Filters
    setFilter,
    setSearchQuery,
    getFilteredTasks,
    getTasksByStatus,

    // Permissions
    canEditTask,
    canDeleteTask,

    // Utilities
    clearError,
  };
};

export default useTasks;
