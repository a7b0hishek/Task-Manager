export default function ProjectCard({ project, onClick }) {
  // Mock progress calculation for aesthetic purposes (since completedTasks might not be populated)
  const progress = project?.tasksCount ? Math.min(Math.round((project.tasksCount / (project.tasksCount + 2)) * 100), 100) : 0;

  return (
    <div 
      onClick={onClick}
      className="bg-[#0f172a]/60 backdrop-blur-xl border border-white/10 rounded-2xl p-6 hover:-translate-y-1.5 transition-all duration-300 cursor-pointer hover:bg-[#0f172a]/80 hover:shadow-[0_10px_40px_rgba(99,102,241,0.15)] hover:border-indigo-500/30 group flex flex-col h-full relative overflow-hidden"
    >
      <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-3xl group-hover:bg-indigo-500/20 transition-all duration-500 transform translate-x-1/2 -translate-y-1/2"></div>
      
      <div className="flex justify-between items-start mb-4 relative z-10">
        <h3 className="text-xl font-bold text-white truncate pr-2 group-hover:text-indigo-400 transition-colors duration-300">
          {project?.title || project?.name || 'Untitled Project'}
        </h3>
        <span className={`text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-full font-bold shadow-sm ${
          project?.status === 'completed' 
            ? 'bg-green-500/10 text-green-400 border border-green-500/30 shadow-[0_0_10px_rgba(34,197,94,0.2)]' 
            : 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/30 shadow-[0_0_10px_rgba(99,102,241,0.2)]'
        }`}>
          {project?.status || 'Active'}
        </span>
      </div>
      
      <p className="text-sm text-slate-400 line-clamp-2 mb-6 flex-1 relative z-10 font-medium leading-relaxed">
        {project?.description || 'No description provided for this project.'}
      </p>

      {/* Progress Bar */}
      <div className="mb-6 relative z-10">
        <div className="flex justify-between items-center mb-2 text-xs font-medium">
          <span className="text-slate-400">Progress</span>
          <span className="text-indigo-400">{progress}%</span>
        </div>
        <div className="w-full bg-slate-800 rounded-full h-1.5 border border-white/5 overflow-hidden">
          <div 
            className="bg-gradient-to-r from-indigo-500 to-purple-500 h-1.5 rounded-full shadow-[0_0_10px_#6366f1] transition-all duration-1000 ease-out" 
            style={{ width: `${progress}%` }}
          ></div>
        </div>
      </div>

      <div className="mt-auto pt-5 border-t border-white/10 flex justify-between items-center relative z-10">
        <div className="flex items-center">
          <span className="bg-[#0f172a] px-3 py-1.5 rounded-lg border border-white/5 flex items-center gap-2 shadow-inner">
            <span className="w-2 h-2 rounded-full bg-indigo-500 shadow-[0_0_8px_#6366f1] animate-pulse"></span>
            <span className="text-xs font-semibold text-slate-300">{project?.tasksCount || project?.tasks?.length || 0} Tasks</span>
          </span>
        </div>
        <div className="flex items-center gap-1">
          {/* Avatar placeholders */}
          <div className="flex -space-x-2">
            {[...Array(Math.min(project?.members?.length || 1, 3))].map((_, i) => (
              <div key={i} className="w-7 h-7 rounded-full border-2 border-[#0f172a] bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-[10px] text-white font-bold shadow-md">
                U
              </div>
            ))}
          </div>
          {project?.members?.length > 3 && (
            <span className="text-xs font-bold text-slate-400 ml-1 bg-white/5 px-1.5 py-0.5 rounded-md border border-white/10">+{project.members.length - 3}</span>
          )}
        </div>
      </div>
    </div>
  );
}
