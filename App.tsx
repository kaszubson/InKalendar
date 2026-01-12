import React from 'react';
import { useJobs } from './hooks/useJobs';
import { Calendar } from './components/Calendar';
import { PenTool } from 'lucide-react';

const App: React.FC = () => {
  const { jobs, addJob, editJob, removeJob, getJobsForDate } = useJobs();

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 selection:bg-indigo-500/30">
      
      {/* Simple Nav */}
      <nav className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 p-2 rounded-lg text-white shadow-lg shadow-indigo-600/20">
              <PenTool size={20} />
            </div>
            <span className="font-bold text-xl tracking-tight text-white">INKalendar</span>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main>
        <Calendar 
          jobs={jobs} 
          addJob={addJob} 
          editJob={editJob}
          removeJob={removeJob}
          getJobsForDate={getJobsForDate}
        />
      </main>
      
    </div>
  );
};

export default App;