import { useState, useEffect } from 'react';
import { getAnalytics } from '../../services/dashboard.service';
import Card from '../../components/ui/Card';
import Spinner from '../../components/ui/Spinner';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';

const COLORS = ['#22c55e', '#ef4444', '#f59e0b', '#6366f1'];

export default function Analytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const response = await getAnalytics();
        setData(response.data);
      } catch (error) {
        console.error('Failed to fetch analytics', error);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!data) return null;

  const pieData = [
    { name: 'Completed', value: data.completedTasks },
    { name: 'Overdue', value: data.overdueTasks },
    { name: 'Pending', value: Math.max(0, data.pendingTasks - data.overdueTasks) }, // pending non-overdue
  ].filter(d => d.value > 0);

  const barData = data?.tasksPerDay?.map(d => ({
    date: new Date(d.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
    Tasks: d.count
  }))?.reverse() || [];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Analytics</h1>
        <p className="text-slate-400">Track your task completion and productivity trends.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="p-6 bg-indigo-500/10 border-indigo-500/20">
          <p className="text-slate-400 text-sm font-medium mb-1">Total Tasks</p>
          <p className="text-3xl font-bold text-white">{data.totalTasks}</p>
        </Card>
        <Card className="p-6 bg-green-500/10 border-green-500/20">
          <p className="text-slate-400 text-sm font-medium mb-1">Completed</p>
          <p className="text-3xl font-bold text-green-400">{data.completedTasks}</p>
        </Card>
        <Card className="p-6 bg-yellow-500/10 border-yellow-500/20">
          <p className="text-slate-400 text-sm font-medium mb-1">Pending</p>
          <p className="text-3xl font-bold text-yellow-400">{data.pendingTasks}</p>
        </Card>
        <Card className="p-6 bg-red-500/10 border-red-500/20">
          <p className="text-slate-400 text-sm font-medium mb-1">Overdue</p>
          <p className="text-3xl font-bold text-red-400">{data.overdueTasks}</p>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="p-6">
          <h2 className="text-lg font-semibold text-white mb-6">Task Status Distribution</h2>
          <div className="h-80">
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={80}
                    outerRadius={110}
                    paddingAngle={5}
                    dataKey="value"
                    stroke="none"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', borderRadius: '8px', color: '#f8fafc' }}
                    itemStyle={{ color: '#f8fafc' }}
                  />
                  <Legend verticalAlign="bottom" height={36} iconType="circle" />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-slate-500">No data available</div>
            )}
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="text-lg font-semibold text-white mb-6">Tasks Created (Last 7 Days)</h2>
          <div className="h-80">
            {barData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                  <XAxis dataKey="date" stroke="#94a3b8" tick={{ fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <YAxis stroke="#94a3b8" tick={{ fill: '#94a3b8' }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip 
                    cursor={{ fill: '#334155', opacity: 0.4 }}
                    contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', borderRadius: '8px', color: '#f8fafc' }}
                  />
                  <Bar dataKey="Tasks" fill="#6366f1" radius={[4, 4, 0, 0]} maxBarSize={50} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-slate-500">No data available</div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
