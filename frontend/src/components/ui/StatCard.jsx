export default function StatCard({ title, value, icon: Icon, colorClass }) {
  // Extract base color from colorClass, e.g., 'indigo', 'green'
  const baseColorMatch = colorClass.match(/text-([a-z]+)-/);
  const color = baseColorMatch ? baseColorMatch[1] : 'indigo';
  
  return (
    <div className={`bg-white/5 backdrop-blur-lg border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-colors duration-300 flex items-center gap-4 relative overflow-hidden group`}>
      {/* Background glow effect */}
      <div className={`absolute -right-6 -top-6 w-24 h-24 bg-${color}-500/20 rounded-full blur-2xl group-hover:bg-${color}-500/30 transition-all duration-500`}></div>
      
      <div className={`p-4 bg-${color}-500/10 rounded-xl border border-${color}-500/20 shadow-[0_0_15px_rgba(0,0,0,0)] shadow-${color}-500/10`}>
        {Icon && <Icon className={`w-8 h-8 ${colorClass}`} />}
      </div>
      <div>
        <p className="text-sm font-medium text-slate-400 tracking-wide">{title}</p>
        <p className="text-3xl font-bold text-white mt-1">{value}</p>
      </div>
    </div>
  );
}
