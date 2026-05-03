import { useState, useEffect } from 'react';
import { X, Send, Clock } from 'lucide-react';
import Button from '../ui/Button';
import Spinner from '../ui/Spinner';
import { getComments, addComment } from '../../services/task.service';
import useAuth from '../../hooks/useAuth';
import { formatDistanceToNow } from 'date-fns';

export default function TaskModal({ task, onClose }) {
  const { user } = useAuth();
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchComments = async () => {
    try {
      const { data } = await getComments(task._id);
      setComments(data || []);
    } catch (err) {
      console.error('Failed to fetch comments', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (task) {
      fetchComments();
    }
  }, [task]);

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    try {
      const { data } = await addComment(task._id, { text: newComment });
      setComments([data, ...comments]);
      setNewComment('');
    } catch (err) {
      console.error('Failed to add comment', err);
    }
  };

  if (!task) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 animate-in fade-in duration-200">
      <div className="bg-slate-900 w-full max-w-2xl rounded-2xl border border-slate-700 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-slate-700/50 bg-slate-800/50">
          <div>
            <h2 className="text-xl font-semibold text-white mb-1">{task.title}</h2>
            <div className="flex items-center gap-3 text-sm text-slate-400">
              <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                task.status === 'done' ? 'bg-green-500/10 text-green-400' : 
                task.status === 'in-progress' ? 'bg-yellow-500/10 text-yellow-400' : 'bg-slate-700 text-slate-300'
              }`}>
                {task.status || 'todo'}
              </span>
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No due date'}
              </span>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-full transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          <div>
            <h3 className="text-sm font-medium text-slate-400 uppercase tracking-wider mb-2">Description</h3>
            <p className="text-slate-300 text-sm whitespace-pre-wrap bg-slate-800/50 p-4 rounded-xl border border-slate-700/30">
              {task.description || 'No description provided.'}
            </p>
          </div>

          <div>
            <h3 className="text-sm font-medium text-slate-400 uppercase tracking-wider mb-4 border-b border-slate-700/50 pb-2">Comments</h3>
            
            <form onSubmit={handleAddComment} className="mb-6 flex gap-3">
              <input 
                type="text" 
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Write a comment..." 
                className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <Button type="submit" variant="primary" disabled={!newComment.trim()}>
                <Send className="w-4 h-4" />
              </Button>
            </form>

            {loading ? (
              <div className="flex justify-center p-4"><Spinner /></div>
            ) : comments.length === 0 ? (
              <p className="text-center text-slate-500 text-sm py-4">No comments yet.</p>
            ) : (
              <div className="space-y-4">
                {comments.map((comment) => (
                  <div key={comment._id} className="flex gap-3">
                    <div className="w-8 h-8 rounded-full bg-slate-700 flex-shrink-0 flex items-center justify-center text-xs font-bold text-white">
                      {comment.user?.name?.charAt(0) || 'U'}
                    </div>
                    <div className="flex-1 bg-slate-800/50 rounded-xl p-3 border border-slate-700/30">
                      <div className="flex justify-between items-baseline mb-1">
                        <span className="text-sm font-medium text-slate-200">{comment.user?.name || 'Unknown'}</span>
                        <span className="text-[11px] text-slate-500">{formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}</span>
                      </div>
                      <p className="text-sm text-slate-300">{comment.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
