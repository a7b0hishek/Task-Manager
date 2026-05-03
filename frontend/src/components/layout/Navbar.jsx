import { useState, useEffect, useRef } from 'react';
import { Bell, Search, CheckCircle2 } from 'lucide-react';
import useAuth from '../../hooks/useAuth';
import { getNotifications, markAsRead, markAllAsRead } from '../../services/notification.service';
import { formatDistanceToNow } from 'date-fns';

export default function Navbar() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);

  const fetchNotifications = async () => {
    try {
      const { data, unreadCount } = await getNotifications();
      setNotifications(data || []);
      setUnreadCount(unreadCount || 0);
    } catch (err) {
      console.error('Failed to fetch notifications', err);
    }
  };

  useEffect(() => {
    fetchNotifications();

    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleMarkAsRead = async (id) => {
    try {
      await markAsRead(id);
      setNotifications(notifications.map(n => n._id === id ? { ...n, isRead: true } : n));
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await markAllAsRead();
      setNotifications(notifications.map(n => ({ ...n, isRead: true })));
      setUnreadCount(0);
      setShowDropdown(false);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <header className="h-16 bg-[#0f172a]/60 backdrop-blur-xl border-b border-white/10 flex items-center justify-between px-8 sticky top-0 z-10 shadow-sm">
      <div className="flex flex-1 items-center gap-4">
        <div className="relative w-64">
          <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-400 transition-colors" />
          <input 
            type="text" 
            placeholder="Search..." 
            className="w-full bg-white/5 border border-white/10 hover:border-indigo-500/50 rounded-full pl-11 pr-4 py-2 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white/10 shadow-[0_0_15px_rgba(99,102,241,0.05)] focus:shadow-[0_0_20px_rgba(99,102,241,0.2)] transition-all duration-300"
          />
        </div>
      </div>
      
      <div className="flex items-center gap-6">
        <div className="relative" ref={dropdownRef}>
          <button 
            onClick={() => setShowDropdown(!showDropdown)}
            className="relative text-slate-400 hover:text-indigo-400 hover:scale-110 hover:drop-shadow-[0_0_8px_rgba(99,102,241,0.8)] transition-all focus:outline-none p-2 rounded-full hover:bg-white/5"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-indigo-500 text-[10px] font-bold text-white border-2 border-slate-900">
                {unreadCount}
              </span>
            )}
          </button>

          {showDropdown && (
            <div className="absolute right-0 mt-3 w-80 bg-[#0f172a]/95 backdrop-blur-xl border border-white/10 rounded-2xl shadow-[0_10px_40px_rgba(0,0,0,0.5)] z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
              <div className="px-4 py-3 border-b border-white/10 flex justify-between items-center bg-white/5">
                <h3 className="font-semibold text-white">Notifications</h3>
                {unreadCount > 0 && (
                  <button onClick={handleMarkAllAsRead} className="text-xs text-indigo-400 hover:text-indigo-300 font-medium">
                    Mark all read
                  </button>
                )}
              </div>
              <div className="max-h-96 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="p-4 text-center text-sm text-slate-500">
                    No notifications yet
                  </div>
                ) : (
                  <div className="divide-y divide-slate-700/50">
                    {notifications.map(notif => (
                      <div key={notif._id} className={`p-4 hover:bg-slate-700/30 transition-colors ${!notif.isRead ? 'bg-slate-800/80' : ''}`}>
                        <div className="flex justify-between items-start gap-2">
                          <p className={`text-sm ${!notif.isRead ? 'text-slate-200 font-medium' : 'text-slate-400'}`}>
                            {notif.message}
                          </p>
                          {!notif.isRead && (
                            <button 
                              onClick={() => handleMarkAsRead(notif._id)}
                              className="text-slate-500 hover:text-indigo-400 transition-colors"
                              title="Mark as read"
                            >
                              <CheckCircle2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                        <span className="text-[11px] text-slate-500 mt-2 block">
                          {formatDistanceToNow(new Date(notif.createdAt), { addSuffix: true })}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
        
        <div className="flex items-center gap-3 pl-6 border-l border-white/10">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-medium text-slate-200">{user?.name || 'User'}</p>
            <p className="text-xs text-indigo-400 font-medium capitalize">{user?.role || 'Guest'}</p>
          </div>
          <div className="relative">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full blur opacity-70 group-hover:opacity-100 transition duration-1000 group-hover:duration-200"></div>
            <div className="relative w-10 h-10 rounded-full bg-gradient-to-tr from-slate-800 to-slate-900 border border-white/10 flex items-center justify-center text-white font-bold text-sm shadow-inner ring-2 ring-indigo-500/50">
              {(user?.name?.charAt(0) || 'U').toUpperCase()}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
