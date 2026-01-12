import React from 'react';
import { Job, JobType } from '../types';
import { Trash2, Clock } from 'lucide-react';

interface JobBadgeProps {
  job: Job;
  onDelete?: (id: string) => void;
  onClick?: (job: Job) => void;
  compact?: boolean;
}

const formatJobTime = (time: string) => {
  if (!time) return '';
  const [hours, minutes] = time.split(':');
  // Ensure we have at least hours, default minutes to '00'
  const formattedHours = hours.padStart(2, '0');
  const formattedMinutes = minutes ? minutes.padStart(2, '0') : '00';
  return `${formattedHours}:${formattedMinutes}`;
};

export const JobBadge: React.FC<JobBadgeProps> = ({ job, onDelete, onClick, compact = false }) => {
  const colorClasses = {
    // Distinct colors: Emerald (Green), Orange (Big), Rose (Red)
    [JobType.SMALL]: 'bg-emerald-900/60 text-emerald-100 border-emerald-700/60',
    [JobType.BIG]: 'bg-orange-900/60 text-orange-100 border-orange-700/60',
    [JobType.WHOLE_DAY]: 'bg-rose-900/60 text-rose-100 border-rose-700/60',
  };

  const labelShort = {
    [JobType.SMALL]: 'M',
    [JobType.BIG]: 'D',
    [JobType.WHOLE_DAY]: 'CAŁY',
  };

  const displayTime = job.time ? formatJobTime(job.time) : null;

  if (compact) {
    return (
      <div className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${colorClasses[job.type]} truncate flex items-center gap-1`}>
        <span>{labelShort[job.type]}</span>
        {displayTime && <span className="opacity-75 font-normal ml-0.5 border-l border-white/20 pl-1">{displayTime}</span>}
      </div>
    );
  }

  return (
    <div 
      onClick={() => onClick && onClick(job)}
      className={`group flex items-center justify-between p-2 rounded-md border mb-2 ${colorClasses[job.type]} transition-all hover:bg-opacity-80 ${onClick ? 'cursor-pointer hover:shadow-md' : ''}`}
    >
      <div className="overflow-hidden flex-1">
        <div className="font-semibold text-sm flex items-center gap-2">
           <span className="opacity-90 text-xs uppercase tracking-wider border border-current px-1 rounded-[3px] shrink-0">{labelShort[job.type]}</span>
           <span className="truncate">{job.clientName}</span>
        </div>
        <div className="flex items-center gap-2 mt-1">
          {displayTime && (
            <div className="flex items-center gap-1 text-xs opacity-90 bg-black/20 px-1.5 py-0.5 rounded shrink-0">
              <Clock size={10} />
              <span>{displayTime}</span>
            </div>
          )}
          {job.description && (
            <div className="text-xs opacity-80 truncate">{job.description}</div>
          )}
        </div>
      </div>
      {onDelete && (
        <button 
          onClick={(e) => {
            e.stopPropagation();
            onDelete(job.id);
          }}
          className="p-1.5 ml-2 rounded hover:bg-black/20 text-current opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
          aria-label="Usuń zadanie"
        >
          <Trash2 size={14} />
        </button>
      )}
    </div>
  );
};