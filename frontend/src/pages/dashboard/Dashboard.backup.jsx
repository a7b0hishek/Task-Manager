import { useEffect, useState } from 'react';
import { getDashboardStats } from '../../services/dashboard.service';
import Card from '../../components/ui/Card';
import Spinner from '../../components/ui/Spinner';
import { FolderKanban, CheckSquare, Clock } from 'lucide-react';
import { getErrorMessage } from '../../utils/errors';

export default function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [stats, setStats] = useState(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const { data } = await getDashboardStats();
        setStats(data);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Spinner size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl">
        {error}
      </div>
    );
  }

  const totalProjects = stats?.totalProjects || 0;
  const totalTasks = stats?.totalTasks || 0;
  const completedTasks = stats?.completedTasks || 0;
  const overdueTasks = stats?.overdueTasks || 0;
  const myTasks = stats?.myTasks || 0;
  const recentTasks = stats?.recentTasks || [];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Overview</h1>
        <p className="text-slate-400">Here's what's happening with your projects today.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-6 flex items-center gap-4 hoverable">
          <div className="p-4 bg-indigo-500/10 rounded-xl">
            <FolderKanban className="w-8 h-8 text-indigo-400" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-400">Total Projects</p>
            <p className="text-3xl font-bold text-white">{totalProjects}</p>
          </div>
        </Card>

        <Card className="p-6 flex items-center gap-4 hoverable">
          <div className="p-4 bg-blue-500/10 rounded-xl">
            <CheckSquare className="w-8 h-8 text-blue-400" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-400">Total Tasks</p>
            <p className="text-3xl font-bold text-white">{totalTasks}</p>
          </div>
        </Card>

        <Card className="p-6 flex items-center gap-4 hoverable">
          <div className="p-4 bg-green-500/10 rounded-xl">
            <Clock className="w-8 h-8 text-green-400" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-400">Completed Tasks</p>
            <p className="text-3xl font-bold text-white">{completedTasks}</p>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="p-0 overflow-hidden flex flex-col h-full">
          <div className="px-6 py-5 border-b border-slate-700/50 flex justify-between items-center bg-slate-800/50">
            <h2 className="text-lg font-semibold text-white">Recent Tasks</h2>
          </div>
          <div className="divide-y divide-slate-700/50 flex-1">
            {!Array.isArray(recentTasks) || recentTasks.length === 0 ? (
              <div className="p-8 text-center text-slate-500">No recent tasks.</div>
            ) : (
              recentTasks.map(task => (
                <div key={task._id} className="p-6 hover:bg-slate-700/20 transition-colors">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-medium text-slate-200">{task.title}</h3>
                    <span className={`text-xs px-2 py-1 rounded-full ${task.status === 'done' ? 'bg-green-500/10 text-green-400' : 'bg-slate-700 text-slate-300'}`}>
                      {task.status || 'Active'}
                    </span>
                  </div>
                  <p className="text-sm text-slate-500 line-clamp-2">{task.description || 'No description'}</p>
                </div>
              ))
            )}
          </div>
        </Card>
        
        <Card className="p-0 overflow-hidden flex flex-col h-full">
          <div className="px-6 py-5 border-b border-slate-700/50 flex justify-between items-center bg-slate-800/50">
            <h2 className="text-lg font-semibold text-white">Dashboard Summary</h2>
          </div>
          <div className="p-8 flex-1 flex flex-col justify-center space-y-4">
             <div className="flex justify-between items-center bg-slate-800 p-4 rounded-xl">
               <span className="text-slate-400 font-medium">Overdue Tasks</span>
               <span className="text-2xl font-bold text-red-400">{overdueTasks}</span>
             </div>
             <div className="flex justify-between items-center bg-slate-800 p-4 rounded-xl">
               <span className="text-slate-400 font-medium">My Assigned Tasks</span>
               <span className="text-2xl font-bold text-indigo-400">{myTasks}</span>
             </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
