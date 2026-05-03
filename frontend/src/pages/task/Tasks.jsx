import { useState, useEffect } from 'react';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Spinner from '../../components/ui/Spinner';
import { Filter, CheckCircle2, Circle, Clock, Plus, Trash2 } from 'lucide-react';
import { getMyTasks, deleteTask } from '../../services/task.service';
import { getErrorMessage } from '../../utils/errors';
import TaskModal from '../../components/tasks/TaskModal';
import CreateTaskModal from '../../components/tasks/CreateTaskModal';
import RoleGuard from '../../components/common/RoleGuard';
import { ROLES } from '../../utils/constants';
import useAuth from '../../hooks/useAuth';

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedTask, setSelectedTask] = useState(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        setLoading(true);
        const { data } = await getMyTasks();
        setTasks(Array.isArray(data?.data) ? data.data : []);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };

    fetchTasks();
  }, []);

  const handleDeleteTask = async (task) => {
    if (!window.confirm(`Are you sure you want to delete "${task.title}"?`)) return;
    try {
      await deleteTask(task._id);
      setTasks(prev => prev.filter(t => t._id !== task._id));
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleTaskCreated = (newTask) => {
    // Only add to 'My Tasks' if it is assigned to the current user
    if (newTask.assignee?._id === user._id || newTask.assignee === user._id) {
      setTasks(prev => [newTask, ...prev]);
    } else {
      // It's created but not assigned to me, so I don't need to see it in "My Tasks", 
      // but if the user wants it to show up anyway (since Admin created it), we can add it:
      setTasks(prev => [newTask, ...prev]);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Spinner size="lg" />
      </div>
    );
  }

  const getStatusBadge = (status) => {
    switch (status) {
      case 'done': return <Badge variant="green"><CheckCircle2 className="w-3 h-3 mr-1" /> Done</Badge>;
      case 'in-progress': return <Badge variant="yellow"><Clock className="w-3 h-3 mr-1" /> In Progress</Badge>;
      case 'todo':
      default: return <Badge variant="gray"><Circle className="w-3 h-3 mr-1" /> To Do</Badge>;
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'text-red-400';
      case 'medium': return 'text-yellow-400';
      case 'low': return 'text-green-400';
      default: return 'text-slate-400';
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex justify-between items-center bg-white/5 backdrop-blur-lg border border-white/10 p-6 rounded-3xl shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl transform translate-x-1/2 -translate-y-1/2"></div>
        <div className="relative z-10">
          <h1 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400 mb-2">My Tasks</h1>
          <p className="text-slate-400 font-medium">View and manage tasks assigned to you.</p>
        </div>
        
        <div className="flex items-center gap-3 relative z-10">
          <Button variant="secondary" className="hover:shadow-[0_0_15px_rgba(255,255,255,0.1)]">
            <Filter className="w-4 h-4 mr-2 text-indigo-400" />
            Filter
          </Button>
          <RoleGuard role={ROLES.ADMIN}>
            <button 
              onClick={() => setIsCreateModalOpen(true)}
              className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white px-5 py-2.5 rounded-xl shadow-[0_0_15px_rgba(99,102,241,0.4)] hover:shadow-[0_0_25px_rgba(99,102,241,0.6)] hover:scale-105 transition-all duration-300 font-bold flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Create Task
            </button>
          </RoleGuard>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl">
          {error}
        </div>
      )}

      <div className="bg-[#0f172a]/60 backdrop-blur-xl border border-white/10 rounded-2xl shadow-[0_10px_40px_rgba(0,0,0,0.5)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-400">
            <thead className="text-xs text-slate-300 uppercase bg-white/5 border-b border-white/10">
              <tr>
                <th scope="col" className="px-6 py-5 font-bold tracking-wider">Task Name</th>
                <th scope="col" className="px-6 py-5 font-bold tracking-wider">Status</th>
                <th scope="col" className="px-6 py-5 font-bold tracking-wider">Priority</th>
                <th scope="col" className="px-6 py-5 font-bold tracking-wider">Assignee</th>
                <th scope="col" className="px-6 py-5 font-bold tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {tasks?.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-12 text-center">
                    <div className="flex flex-col items-center justify-center">
                      <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mb-4 border border-white/10">
                        <CheckCircle2 className="w-8 h-8 text-indigo-400/50" />
                      </div>
                      <p className="text-slate-300 font-medium text-lg">No tasks found.</p>
                      <p className="text-slate-500 mt-1">You're all caught up!</p>
                    </div>
                  </td>
                </tr>
              ) : (
                tasks?.map((task) => (
                  <tr key={task._id} className="hover:bg-white/5 hover:shadow-[inset_4px_0_0_#6366f1] transition-all duration-200">
                    <td className="px-6 py-5 font-semibold text-white">
                      {task.title}
                    </td>
                    <td className="px-6 py-5">
                      {getStatusBadge(task.status)}
                    </td>
                    <td className="px-6 py-5">
                      <span className={`capitalize font-bold px-2 py-1 rounded-md bg-white/5 border border-white/5 ${getPriorityColor(task.priority)}`}>
                        {task.priority}
                      </span>
                    </td>
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 border-2 border-[#0f172a] shadow-md flex items-center justify-center text-xs font-bold text-white">
                          {task.assignee?.name?.charAt(0) || '?'}
                        </div>
                        <span className="font-medium text-slate-300">{task.assignee?.name || 'Unassigned'}</span>
                      </div>
                    </td>
                    <td className="px-6 py-5 text-right">
                      <div className="flex items-center justify-end gap-3">
                        <button 
                          onClick={() => setSelectedTask(task)}
                          className="bg-white/5 hover:bg-indigo-500/20 text-indigo-400 px-3 py-1.5 rounded-lg border border-white/5 hover:border-indigo-500/30 font-medium transition-all duration-300 shadow-sm"
                        >
                          View Task
                        </button>
                        {user?.role === 'admin' && (
                          <button 
                            onClick={() => handleDeleteTask(task)}
                            className="bg-white/5 hover:bg-red-500/20 text-red-400 p-2 rounded-lg border border-white/5 hover:border-red-500/30 transition-all duration-300 shadow-sm"
                            title="Delete Task"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedTask && (
        <TaskModal 
          task={selectedTask} 
          onClose={() => setSelectedTask(null)} 
        />
      )}

      {isCreateModalOpen && (
        <CreateTaskModal 
          onClose={() => setIsCreateModalOpen(false)}
          onTaskCreated={handleTaskCreated}
        />
      )}
    </div>
  );
}
