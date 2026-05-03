export default function Card({ children, className = '', hoverable = false }) {
  return (
    <div className={`bg-slate-800 rounded-2xl shadow-lg border border-slate-700/50 ${hoverable ? 'hover:scale-[1.02] transition-transform duration-200' : ''} ${className}`}>
      {children}
    </div>
  );
}
