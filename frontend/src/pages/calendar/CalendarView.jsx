import { useState, useEffect } from 'react';
import { Calendar, dateFnsLocalizer } from 'react-big-calendar';
import format from 'date-fns/format';
import parse from 'date-fns/parse';
import startOfWeek from 'date-fns/startOfWeek';
import getDay from 'date-fns/getDay';
import enUS from 'date-fns/locale/en-US';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import { getMyTasks } from '../../services/task.service';
import TaskModal from '../../components/tasks/TaskModal';
import Spinner from '../../components/ui/Spinner';
import Card from '../../components/ui/Card';

const locales = {
  'en-US': enUS,
};

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek,
  getDay,
  locales,
});

export default function CalendarView() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTask, setSelectedTask] = useState(null);

  const fetchTasks = async () => {
    try {
      const { data } = await getMyTasks();
      // Format tasks for the calendar
      const formattedTasks = (data || []).map(task => ({
        ...task,
        title: task.title,
        start: task.dueDate ? new Date(task.dueDate) : new Date(),
        end: task.dueDate ? new Date(task.dueDate) : new Date(),
        allDay: true,
      }));
      setTasks(formattedTasks);
    } catch (err) {
      console.error('Failed to fetch tasks for calendar', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const eventStyleGetter = (event) => {
    const isOverdue = new Date(event.dueDate) < new Date() && event.status !== 'done';
    const isCompleted = event.status === 'done';

    let backgroundColor = '#4f46e5'; // Default indigo
    if (isCompleted) backgroundColor = '#22c55e'; // Green
    if (isOverdue) backgroundColor = '#ef4444'; // Red

    return {
      style: {
        backgroundColor,
        borderRadius: '4px',
        opacity: 0.9,
        color: 'white',
        border: '0px',
        display: 'block'
      }
    };
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Calendar</h1>
        <p className="text-slate-400">View your task deadlines across the month.</p>
      </div>

      <Card className="p-6">
        <style dangerouslySetInnerHTML={{__html: `
          .rbc-calendar { min-height: 600px; color: #cbd5e1; }
          .rbc-header { border-bottom: 1px solid #334155; padding: 10px; font-weight: 600; }
          .rbc-month-view, .rbc-time-view, .rbc-agenda-view { border: 1px solid #334155; border-radius: 8px; overflow: hidden; }
          .rbc-day-bg { border-left: 1px solid #334155; }
          .rbc-month-row { border-top: 1px solid #334155; }
          .rbc-off-range-bg { bg: #0f172a; }
          .rbc-today { background-color: rgba(99, 102, 241, 0.1); }
          .rbc-event { padding: 4px 8px; font-size: 12px; font-weight: 500; }
          .rbc-toolbar button { color: #cbd5e1; border-color: #334155; }
          .rbc-toolbar button:hover { background-color: #334155; }
          .rbc-toolbar button.rbc-active { background-color: #475569; color: white; }
        `}} />
        
        <Calendar
          localizer={localizer}
          events={tasks}
          startAccessor="start"
          endAccessor="end"
          style={{ height: 700 }}
          eventPropGetter={eventStyleGetter}
          onSelectEvent={(event) => setSelectedTask(event)}
          views={['month', 'week', 'agenda']}
        />
      </Card>

      {selectedTask && (
        <TaskModal 
          task={selectedTask} 
          onClose={() => setSelectedTask(null)} 
        />
      )}
    </div>
  );
}
