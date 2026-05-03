import { create } from 'zustand';

/**
 * Tasks store - Global task state management
 */
const useTasksStore = create((set) => ({
  // State
  tasks: [],
  loading: false,
  error: null,
  selectedTask: null,
  filter: {
    status: null,
    priority: null,
    projectId: null,
    assigneeId: null,
  },
  searchQuery: '',

  // Setters
  setTasks: (tasks) => set({ tasks }),

  setLoading: (loading) => set({ loading }),

  setError: (error) => set({ error }),

  setSelectedTask: (task) => set({ selectedTask: task }),

  setFilter: (filter) => set((state) => ({
    filter: { ...state.filter, ...filter }
  })),

  setSearchQuery: (query) => set({ searchQuery: query }),

  // Actions
  addTask: (task) =>
    set((state) => ({
      tasks: [task, ...state.tasks],
    })),

  updateTaskLocal: (taskId, updates) =>
    set((state) => ({
      tasks: state.tasks.map((t) =>
        t._id === taskId ? { ...t, ...updates } : t
      ),
      selectedTask:
        state.selectedTask?._id === taskId
          ? { ...state.selectedTask, ...updates }
          : state.selectedTask,
    })),

  removeTask: (taskId) =>
    set((state) => ({
      tasks: state.tasks.filter((t) => t._id !== taskId),
      selectedTask:
        state.selectedTask?._id === taskId ? null : state.selectedTask,
    })),

  clearError: () => set({ error: null }),

  reset: () =>
    set({
      tasks: [],
      loading: false,
      error: null,
      selectedTask: null,
      filter: {
        status: null,
        priority: null,
        projectId: null,
        assigneeId: null,
      },
      searchQuery: '',
    }),

  // Derived state selectors
  getFilteredTasks: () => {
    const state = useTasksStore.getState();
    let filtered = state.tasks;

    if (state.filter.status) {
      filtered = filtered.filter((t) => t.status === state.filter.status);
    }
    if (state.filter.priority) {
      filtered = filtered.filter((t) => t.priority === state.filter.priority);
    }
    if (state.filter.projectId) {
      filtered = filtered.filter((t) => t.projectId === state.filter.projectId);
    }
    if (state.filter.assigneeId) {
      filtered = filtered.filter((t) => t.assignee?.id === state.filter.assigneeId);
    }
    if (state.searchQuery) {
      const query = state.searchQuery.toLowerCase();
      filtered = filtered.filter(
        (t) =>
          t.title.toLowerCase().includes(query) ||
          t.description?.toLowerCase().includes(query)
      );
    }

    return filtered;
  },

  getTasksByStatus: () => {
    const state = useTasksStore.getState();
    return {
      todo: state.tasks.filter((t) => t.status === 'todo'),
      inProgress: state.tasks.filter((t) => t.status === 'in-progress'),
      done: state.tasks.filter((t) => t.status === 'done'),
    };
  },
}));

export default useTasksStore;
