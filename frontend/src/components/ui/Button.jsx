export default function Button({ children, onClick, type = 'button', variant = 'primary', className = '', disabled = false, ...props }) {
  const baseStyles = 'inline-flex items-center justify-center font-medium transition-all duration-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 disabled:opacity-50 disabled:cursor-not-allowed';
  
  const variants = {
    primary: 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white hover:scale-105 hover:shadow-[0_0_20px_rgba(99,102,241,0.5)] focus:ring-indigo-500',
    secondary: 'bg-white/5 backdrop-blur-sm border border-white/10 text-white hover:bg-white/10 hover:scale-[1.02] focus:ring-slate-500 shadow-sm',
    danger: 'bg-gradient-to-r from-red-500 to-rose-600 text-white hover:scale-105 hover:shadow-[0_0_20px_rgba(239,68,68,0.5)] focus:ring-red-500',
    ghost: 'bg-transparent text-slate-300 hover:text-white hover:bg-white/10 focus:ring-slate-500',
  };

  const sizes = {
    sm: 'text-sm px-3 py-1.5',
    md: 'text-sm px-4 py-2',
    lg: 'text-base px-6 py-3',
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${baseStyles} ${variants[variant]} ${sizes.md} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
