import { useEffect, useState } from 'react';
import { getDashboardStats } from '../../services/dashboard.service';
import StatCard from '../../components/ui/StatCard';
import Loader from '../../components/ui/Loader';
import { FolderKanban, CheckSquare, Clock } from 'lucide-react';
import { getErrorMessage } from '../../utils/errors';
import useAuth from '../../hooks/useAuth';

export default function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [stats, setStats] = useState(null);
  const { user } = useAuth();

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

  if (loading) return <Loader />;
  if (!user) return <Loader fullScreen />;
  if (error) return <div className="p-6 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl shadow-lg max-w-2xl mx-auto mt-10 font-medium">{error}</div>;

  const totalProjects = stats?.totalProjects || 0;
  const totalTasks = stats?.totalTasks || 0;
  const completedTasks = stats?.completedTasks || 0;
  const overdueTasks = stats?.overdueTasks || 0;
  const myTasks = stats?.myTasks || 0;
  const recentTasks = stats?.recentTasks || [];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="bg-white/5 backdrop-blur-lg border border-white/10 p-8 rounded-3xl relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-bl from-purple-500/20 to-indigo-500/20 rounded-full blur-3xl transform translate-x-1/3 -translate-y-1/3"></div>
        <div className="relative z-10">
          <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400 mb-3 tracking-tight">
            Welcome back, {user?.name?.split(' ')[0] || 'User'}!
          </h1>
          <p className="text-slate-400 text-lg font-medium">Here's what's happening with your projects today.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard title="Total Projects" value={totalProjects} icon={FolderKanban} colorClass="text-indigo" />
        <StatCard title="Total Tasks" value={totalTasks} icon={CheckSquare} colorClass="text-blue" />
        <StatCard title="Completed Tasks" value={completedTasks} icon={Clock} colorClass="text-green" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white/5 backdrop-blur-lg border border-white/10 rounded-3xl overflow-hidden flex flex-col h-full shadow-2xl relative">
          <div className="absolute -left-10 -bottom-10 w-40 h-40 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none"></div>
          <div className="px-6 py-5 border-b border-white/10 flex justify-between items-center bg-white/5 relative z-10">
            <h2 className="text-lg font-bold text-white tracking-wide">Recent Tasks</h2>
          </div>
          <div className="divide-y divide-white/5 flex-1 p-2 relative z-10">
            {!Array.isArray(recentTasks) || recentTasks.length === 0 ? (
              <div className="p-12 text-center text-slate-500 font-medium">No recent tasks.</div>
            ) : (
              recentTasks?.map(task => (
                <div key={task?._id} className="p-5 m-2 rounded-xl hover:bg-white/10 border border-transparent hover:border-white/10 transition-all cursor-pointer group shadow-sm hover:shadow-md">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-semibold text-slate-200 group-hover:text-indigo-300 transition-colors pr-4">{task?.title}</h3>
                    <span className={`text-xs px-3 py-1 rounded-full font-medium whitespace-nowrap ${task?.status === 'done' ? 'bg-green-500/20 text-green-400 border border-green-500/30' : 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30'}`}>
                      {task?.status || 'Active'}
                    </span>
                  </div>
                  <p className="text-sm text-slate-400 line-clamp-2">{task?.description || 'No description'}</p>
                </div>
              ))
            )}
          </div>
        </div>
        
        <div className="bg-white/5 backdrop-blur-lg border border-white/10 rounded-3xl overflow-hidden flex flex-col h-full shadow-2xl relative">
          <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-red-500/10 rounded-full blur-2xl pointer-events-none"></div>
          <div className="px-6 py-5 border-b border-white/10 flex justify-between items-center bg-white/5 relative z-10">
            <h2 className="text-lg font-bold text-white tracking-wide">Dashboard Summary</h2>
          </div>
          <div className="p-8 flex-1 flex flex-col justify-center space-y-6 relative z-10">
             <div className="flex justify-between items-center bg-white/5 hover:bg-white/10 transition-colors border border-white/10 p-6 rounded-2xl shadow-inner group">
               <span className="text-slate-300 font-medium tracking-wide">Overdue Tasks</span>
               <span className="text-4xl font-extrabold text-red-400 drop-shadow-[0_0_12px_rgba(248,113,113,0.5)] group-hover:scale-110 transition-transform">{overdueTasks}</span>
             </div>
             <div className="flex justify-between items-center bg-white/5 hover:bg-white/10 transition-colors border border-white/10 p-6 rounded-2xl shadow-inner group">
               <span className="text-slate-300 font-medium tracking-wide">My Assigned Tasks</span>
               <span className="text-4xl font-extrabold text-indigo-400 drop-shadow-[0_0_12px_rgba(129,140,248,0.5)] group-hover:scale-110 transition-transform">{myTasks}</span>
             </div>
             
             {/* Chart Placeholder Area */}
             <div className="mt-4 pt-6 border-t border-white/10 text-center">
                <div className="inline-flex items-center justify-center p-4 rounded-xl bg-white/5 border border-white/10 border-dashed w-full text-slate-500 font-medium">
                  Chart Visualizations
                </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}
