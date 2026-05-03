import { Loader2 } from 'lucide-react';

export default function Loader({ fullScreen = false }) {
  const content = (
    <div className="flex flex-col items-center justify-center space-y-4">
      <Loader2 className="w-10 h-10 text-indigo-500 animate-spin" />
      <p className="text-indigo-400 font-medium tracking-widest animate-pulse">LOADING...</p>
    </div>
  );

  if (fullScreen) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#0f172a] via-[#020617] to-[#020617] flex items-center justify-center z-50 fixed inset-0">
        {content}
      </div>
    );
  }

  return (
    <div className="flex justify-center items-center h-64 w-full">
      {content}
    </div>
  );
}
