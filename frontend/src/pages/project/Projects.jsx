import { useEffect, useState } from 'react';
import { getProjects } from '../../services/project.service';
import ProjectCard from '../../components/ui/ProjectCard';
import Loader from '../../components/ui/Loader';
import { getErrorMessage } from '../../utils/errors';
import RoleGuard from '../../components/common/RoleGuard';
import { ROLES } from '../../utils/constants';
import { Plus, LayoutDashboard } from 'lucide-react';
import CreateProjectModal from '../../components/projects/CreateProjectModal';

function EmptyState({ onOpenModal }) {
  return (
    <div className="text-center mt-20 p-12 bg-white/5 backdrop-blur-lg border border-white/10 rounded-3xl max-w-2xl mx-auto shadow-2xl">
      <div className="w-20 h-20 bg-gradient-to-br from-indigo-500/20 to-purple-500/20 rounded-full flex items-center justify-center mx-auto mb-6 border border-white/5 shadow-inner">
        <LayoutDashboard className="w-10 h-10 text-indigo-400" />
      </div>
      <h2 className="text-2xl font-bold text-white mb-3">No Projects Yet</h2>
      <p className="text-slate-400 mb-8 max-w-md mx-auto leading-relaxed">You haven't been added to any projects. Create your first project to start tracking tasks and collaborating with your team.</p>
      <RoleGuard role={ROLES.ADMIN}>
        <button 
          onClick={onOpenModal}
          className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white px-7 py-3.5 rounded-xl shadow-[0_0_20px_rgba(99,102,241,0.4)] hover:shadow-[0_0_30px_rgba(99,102,241,0.6)] hover:scale-105 transition-all duration-300 font-medium flex items-center gap-2 mx-auto"
        >
          <Plus className="w-5 h-5" />
          Create your first project
        </button>
      </RoleGuard>
    </div>
  );
}

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const handleProjectCreated = (newProject) => {
    const projectWithRole = { ...newProject, userRole: 'owner' };
    setProjects((prev) => [projectWithRole, ...prev]);
  };

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        setLoading(true);
        const { data } = await getProjects();
        setProjects(Array.isArray(data?.data) ? data.data : []);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };

    fetchProjects();
  }, []);

  if (loading) return <Loader />;
  if (error) return <div className="text-red-400 p-6 bg-red-500/10 border border-red-500/20 rounded-xl max-w-2xl mx-auto mt-10 shadow-lg">{error}</div>;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-center bg-white/5 backdrop-blur-lg border border-white/10 p-6 rounded-3xl shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl transform translate-x-1/2 -translate-y-1/2"></div>
        <div className="relative z-10">
          <h1 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400 mb-2">Projects Overview</h1>
          <p className="text-slate-400 font-medium">Manage and track all your team's projects.</p>
        </div>
        
        <div className="relative z-10">
          <RoleGuard role={ROLES.ADMIN}>
            <button 
              onClick={() => setIsCreateModalOpen(true)}
              className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white px-6 py-3 rounded-xl shadow-[0_0_15px_rgba(99,102,241,0.3)] hover:shadow-[0_0_25px_rgba(99,102,241,0.5)] hover:scale-105 transition-all duration-300 font-semibold flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Create Project
            </button>
          </RoleGuard>
        </div>
      </div>

      {projects?.length === 0 ? (
        <EmptyState onOpenModal={() => setIsCreateModalOpen(true)} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects?.map((project) => (
            <ProjectCard key={project?._id} project={project} />
          ))}
        </div>
      )}

      {isCreateModalOpen && (
        <CreateProjectModal 
          onClose={() => setIsCreateModalOpen(false)}
          onProjectCreated={handleProjectCreated}
        />
      )}
    </div>
  );
}
