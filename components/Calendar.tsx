import React, { useState, useMemo } from 'react';
import { 
  startOfMonth, 
  endOfMonth, 
  eachDayOfInterval, 
  format, 
  isToday, 
  getDay, 
  addMonths, 
  subMonths,
  isSameMonth,
  parseISO,
  startOfWeek,
  endOfWeek,
  addWeeks,
  subWeeks
} from 'date-fns';
import { pl } from 'date-fns/locale';
import { Job, JobType } from '../types';
import { MAX_DAILY_POINTS } from '../constants';
import { calculateDayStatus } from '../utils/schedule';
import { ChevronLeft, ChevronRight, Plus, Sparkles, Feather, CalendarCheck, Crown, LayoutGrid, List, Clock } from 'lucide-react';
import { JobBadge } from './JobBadge';
import { DayModal } from './DayModal';

interface CalendarProps {
  jobs: Job[];
  addJob: (job: Job) => void;
  editJob: (job: Job) => void;
  removeJob: (id: string) => void;
  getJobsForDate: (date: string) => Job[];
}

type ViewMode = 'month' | 'week';

export const Calendar: React.FC<CalendarProps> = ({ jobs, addJob, editJob, removeJob, getJobsForDate }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('month');

  // Today's Data
  const today = new Date();
  const todayStr = format(today, 'yyyy-MM-dd');
  const todayJobs = getJobsForDate(todayStr);
  const todayFormatted = format(today, 'EEEE, d MMMM', { locale: pl });
  const todayFormattedCapitalized = todayFormatted.charAt(0).toUpperCase() + todayFormatted.slice(1);

  // Navigation Logic
  const handlePrev = () => {
    if (viewMode === 'month') {
      setCurrentDate(subMonths(currentDate, 1));
    } else {
      setCurrentDate(subWeeks(currentDate, 1));
    }
  };

  const handleNext = () => {
    if (viewMode === 'month') {
      setCurrentDate(addMonths(currentDate, 1));
    } else {
      setCurrentDate(addWeeks(currentDate, 1));
    }
  };

  // Grid Generation Logic
  const daysToRender = useMemo(() => {
    if (viewMode === 'month') {
      const monthStart = startOfMonth(currentDate);
      const monthEnd = endOfMonth(currentDate);
      return eachDayOfInterval({ start: monthStart, end: monthEnd });
    } else {
      // Week starts on Monday in PL
      const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 });
      const weekEnd = endOfWeek(currentDate, { weekStartsOn: 1 });
      return eachDayOfInterval({ start: weekStart, end: weekEnd });
    }
  }, [currentDate, viewMode]);
  
  // Padding for Month View only
  const paddingDays = useMemo(() => {
    if (viewMode === 'week') return [];
    const monthStart = startOfMonth(currentDate);
    const startDayOfWeek = (getDay(monthStart) + 6) % 7; 
    return Array(startDayOfWeek).fill(null);
  }, [currentDate, viewMode]);

  // Monthly/Weekly Statistics Context
  const stats = useMemo(() => {
    const rangeJobs = jobs.filter(job => {
      const jobDate = parseISO(job.date);
      if (viewMode === 'month') {
        return isSameMonth(jobDate, currentDate);
      } else {
        const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 });
        const weekEnd = endOfWeek(currentDate, { weekStartsOn: 1 });
        return jobDate >= weekStart && jobDate <= weekEnd;
      }
    });

    const totalBookings = rangeJobs.length;
    const wholeDaySessions = rangeJobs.filter(j => j.type === JobType.WHOLE_DAY).length;
    const bigTattoos = rangeJobs.filter(j => j.type === JobType.BIG).length;
    const smallTattoos = rangeJobs.filter(j => j.type === JobType.SMALL).length;

    return { totalBookings, wholeDaySessions, bigTattoos, smallTattoos };
  }, [jobs, currentDate, viewMode]);

  const headerTitle = useMemo(() => {
    if (viewMode === 'month') {
        const monthName = format(currentDate, 'MMMM yyyy', { locale: pl });
        return monthName.charAt(0).toUpperCase() + monthName.slice(1);
    } else {
        const start = startOfWeek(currentDate, { weekStartsOn: 1 });
        const end = endOfWeek(currentDate, { weekStartsOn: 1 });
        // e.g. "12 - 18 Września 2023"
        const startStr = format(start, 'd');
        const endStr = format(end, 'd MMMM yyyy', { locale: pl });
        return `${startStr} - ${endStr}`;
    }
  }, [currentDate, viewMode]);

  // Labels for Nav buttons
  const navLabels = useMemo(() => {
    if (viewMode === 'month') {
        const prev = subMonths(currentDate, 1);
        const next = addMonths(currentDate, 1);
        return {
            prev: format(prev, 'MMMM', { locale: pl }),
            next: format(next, 'MMMM', { locale: pl })
        };
    } else {
        return { prev: 'Poprzedni tydzień', next: 'Następny tydzień' };
    }
  }, [currentDate, viewMode]);

  return (
    <div className="w-full max-w-7xl mx-auto px-2 md:px-4 py-4 md:py-8">
      
      {/* Today's Schedule Section */}
      <div className="mb-6 md:mb-8 bg-slate-900/60 border border-slate-800 rounded-2xl p-4 md:p-6 relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none transition-opacity group-hover:opacity-75"></div>
        
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-4 relative z-10">
          <div>
            <div className="flex items-center gap-2 text-indigo-400 mb-1">
              <Clock size={16} />
              <span className="text-xs font-bold uppercase tracking-wider">Dzisiaj</span>
            </div>
            <h2 className="text-2xl md:text-3xl font-bold text-white">{todayFormattedCapitalized}</h2>
          </div>
          
          <button 
             onClick={() => setSelectedDate(todayStr)}
             className="self-start px-4 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-slate-600 text-slate-200 text-sm font-medium rounded-lg transition-all flex items-center gap-2 shadow-sm"
           >
             <List size={16} />
             {todayJobs.length > 0 ? 'Zarządzaj dniem' : 'Zaplanuj coś'}
           </button>
        </div>

        <div className="relative z-10">
          {todayJobs.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {todayJobs.sort((a,b) => {
                  const timeA = a.time ? a.time.padStart(5, '0') : ''; // No time goes first, or sort by time logic consistent with grid
                  const timeB = b.time ? b.time.padStart(5, '0') : '';
                  if (!timeA && !timeB) return 0;
                  if (!timeA) return 1; // Put no-time at the end for the "Schedule" view? Or keep consistent? 
                  // Let's keep consistent with Grid: no time (undefined) vs time. 
                  // In Grid: !timeA return 1 (pushes null to end).
                  if (!timeB) return -1;
                  return timeA.localeCompare(timeB);
              }).map(job => (
                <div key={job.id} className="transform transition-transform hover:-translate-y-0.5 shadow-sm">
                   <JobBadge job={job} onClick={() => setSelectedDate(todayStr)} />
                </div>
              ))}
            </div>
          ) : (
             <div className="flex flex-col items-center justify-center py-8 text-slate-500 bg-slate-950/30 rounded-xl border border-dashed border-slate-800">
                <Crown size={32} className="opacity-20 mb-2" />
                <p className="text-sm font-medium">Brak zaplanowanych sesji na dziś.</p>
                <p className="text-xs opacity-60">Ciesz się wolnym dniem lub dodaj zadanie.</p>
             </div>
          )}
        </div>
      </div>

      {/* Header */}
      <div className="space-y-4 md:space-y-6 mb-4 md:mb-8">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div className="flex flex-col gap-2">
            <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight first-letter:uppercase">
              {headerTitle}
            </h1>
            <div className="flex flex-wrap items-center gap-2 md:gap-4">
               <p className="text-slate-400 text-sm md:text-base hidden sm:block">Zarządzaj harmonogramem</p>
               {/* View Switcher */}
               <div className="flex bg-slate-900 rounded-lg p-1 border border-slate-800">
                  <button 
                    onClick={() => setViewMode('month')}
                    className={`flex items-center gap-1 md:gap-2 px-2 md:px-3 py-1.5 rounded-md text-[10px] md:text-xs font-bold transition-all ${viewMode === 'month' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'}`}
                  >
                    <LayoutGrid size={12} className="md:w-3.5 md:h-3.5" />
                    Miesiąc
                  </button>
                  <button 
                    onClick={() => setViewMode('week')}
                    className={`flex items-center gap-1 md:gap-2 px-2 md:px-3 py-1.5 rounded-md text-[10px] md:text-xs font-bold transition-all ${viewMode === 'week' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'}`}
                  >
                    <List size={12} className="md:w-3.5 md:h-3.5" />
                    Tydzień
                  </button>
               </div>
            </div>
          </div>

          <div className="flex items-center gap-1 md:gap-2 bg-slate-900 p-1 rounded-lg border border-slate-800 self-start xl:self-auto w-full md:w-auto justify-between md:justify-start">
            <button 
              onClick={handlePrev}
              className="flex items-center gap-2 px-3 py-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-md transition-colors text-sm font-medium group"
              title={navLabels.prev}
            >
              <ChevronLeft size={20} />
              <span className="hidden md:inline group-hover:text-slate-200 capitalize">{navLabels.prev}</span>
            </button>
            <div className="h-6 w-px bg-slate-800 mx-1 hidden md:block"></div>
            <button 
              onClick={() => setCurrentDate(new Date())}
              className="px-3 py-2 text-sm font-medium text-indigo-400 hover:text-indigo-300 hover:bg-slate-800 rounded-md transition-colors"
            >
              Dziś
            </button>
            <div className="h-6 w-px bg-slate-800 mx-1 hidden md:block"></div>
            <button 
              onClick={handleNext}
              className="flex items-center gap-2 px-3 py-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-md transition-colors text-sm font-medium group"
              title={navLabels.next}
            >
              <span className="hidden md:inline group-hover:text-slate-200 capitalize">{navLabels.next}</span>
              <ChevronRight size={20} />
            </button>
          </div>
        </div>

        {/* Statistics Bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-3">
          <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-2 md:p-3 flex items-center gap-2 md:gap-3">
            <div className="p-1.5 md:p-2 bg-indigo-500/10 text-indigo-400 rounded-lg">
              <CalendarCheck size={16} className="md:w-5 md:h-5" />
            </div>
            <div>
              <div className="text-lg md:text-2xl font-bold text-slate-100 leading-none">{stats.totalBookings}</div>
              <div className="text-[10px] md:text-xs font-medium text-slate-500 uppercase mt-0.5 md:mt-1 truncate">
                {viewMode === 'month' ? 'Rezerwacje' : 'Tydzień'}
              </div>
            </div>
          </div>
          <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-2 md:p-3 flex items-center gap-2 md:gap-3">
             <div className="p-1.5 md:p-2 bg-emerald-500/10 text-emerald-400 rounded-lg">
              <Sparkles size={16} className="md:w-5 md:h-5" />
            </div>
            <div>
              <div className="text-lg md:text-2xl font-bold text-slate-100 leading-none">{stats.smallTattoos}</div>
              <div className="text-[10px] md:text-xs font-medium text-slate-500 uppercase mt-0.5 md:mt-1 truncate">Małe</div>
            </div>
          </div>
          <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-2 md:p-3 flex items-center gap-2 md:gap-3">
             <div className="p-1.5 md:p-2 bg-orange-500/10 text-orange-400 rounded-lg">
              <Feather size={16} className="md:w-5 md:h-5" />
            </div>
            <div>
              <div className="text-lg md:text-2xl font-bold text-slate-100 leading-none">{stats.bigTattoos}</div>
              <div className="text-[10px] md:text-xs font-medium text-slate-500 uppercase mt-0.5 md:mt-1 truncate">Duże</div>
            </div>
          </div>
          <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-2 md:p-3 flex items-center gap-2 md:gap-3">
             <div className="p-1.5 md:p-2 bg-rose-500/10 text-rose-400 rounded-lg">
              <Crown size={16} className="md:w-5 md:h-5" />
            </div>
            <div>
              <div className="text-lg md:text-2xl font-bold text-slate-100 leading-none">{stats.wholeDaySessions}</div>
              <div className="text-[10px] md:text-xs font-medium text-slate-500 uppercase mt-0.5 md:mt-1 truncate">Cały dzień</div>
            </div>
          </div>
        </div>
      </div>

      {/* Weekday Headers */}
      <div className="grid grid-cols-7 gap-1 md:gap-4 mb-2 md:mb-4">
        {['Pon', 'Wt', 'Śr', 'Czw', 'Pt', 'Sob', 'Niedz'].map(day => (
          <div key={day} className="text-center text-[10px] md:text-sm font-semibold text-slate-500 uppercase tracking-wider truncate">
            {day}
          </div>
        ))}
      </div>

      {/* Grid */}
      <div className={`grid grid-cols-7 gap-1 md:gap-4 ${viewMode === 'week' ? '' : 'auto-rows-fr'}`}>
        {paddingDays.map((_, index) => (
          <div key={`padding-${index}`} className="bg-transparent" />
        ))}
        
        {daysToRender.map((day) => {
          const dateStr = format(day, 'yyyy-MM-dd');
          const dayJobs = getJobsForDate(dateStr);
          const { points, isFull, hasWholeDay } = calculateDayStatus(dayJobs);
          const isCurrentDay = isToday(day);

          return (
            <div 
              key={dateStr}
              onClick={() => setSelectedDate(dateStr)}
              className={`
                rounded-lg md:rounded-xl border p-1 md:p-3 flex flex-col gap-0.5 md:gap-1 transition-all cursor-pointer group relative overflow-hidden
                ${viewMode === 'week' ? 'min-h-[200px] md:min-h-[400px]' : 'min-h-[85px] md:min-h-[160px]'}
                ${isCurrentDay ? 'border-indigo-500 shadow-[0_0_15px_rgba(99,102,241,0.15)] bg-slate-900/80' : ''}
                ${!isCurrentDay && !isFull ? 'border-slate-800 bg-slate-900/30 hover:bg-slate-800/50 hover:border-slate-700' : ''}
                ${isFull ? 'bg-slate-900/50 border-rose-900/30 bg-[repeating-linear-gradient(45deg,rgba(244,63,94,0.05)_0px,rgba(244,63,94,0.05)_10px,transparent_10px,transparent_20px)]' : ''}
              `}
            >
              {/* Day Number Header */}
              <div className="flex items-center justify-between z-10 relative">
                <span className={`text-sm md:text-lg font-bold ${isCurrentDay ? 'text-indigo-400' : 'text-slate-300'}`}>
                  {format(day, 'd')}
                </span>
              </div>

              {/* Dynamic Capacity Bar */}
              <div className="flex gap-px md:gap-0.5 h-1 md:h-1.5 w-full mb-0.5 md:mb-1 z-10 relative">
                {Array.from({ length: MAX_DAILY_POINTS }).map((_, i) => (
                  <div
                    key={i}
                    className={`flex-1 rounded-full transition-colors ${
                      hasWholeDay
                        ? 'bg-rose-500' // Whole day takes all slots visually
                        : i < points
                          ? (isFull ? 'bg-orange-500' : 'bg-emerald-500')
                          : 'bg-slate-800'
                    }`}
                  />
                ))}
              </div>

              {/* Jobs List */}
              <div className="flex-1 flex flex-col gap-1 md:gap-1.5 overflow-hidden z-10 relative">
                {dayJobs.sort((a,b) => {
                  const timeA = a.time ? a.time.padStart(5, '0') : '';
                  const timeB = b.time ? b.time.padStart(5, '0') : '';
                  if (!timeA && !timeB) return 0;
                  if (!timeA) return 1;
                  if (!timeB) return -1;
                  return timeA.localeCompare(timeB);
                }).slice(0, viewMode === 'week' ? 10 : 3).map(job => (
                  <JobBadge key={job.id} job={job} compact={viewMode === 'month'} />
                ))}
                
                {/* Show '+ more' only if we have more than the limit */}
                {dayJobs.length > (viewMode === 'week' ? 10 : 3) && (
                  <div className="text-[9px] md:text-[10px] text-slate-500 pl-1 font-medium leading-tight">
                    + {dayJobs.length - (viewMode === 'week' ? 10 : 3)} więcej...
                  </div>
                )}
              </div>

              {/* Full Overlay (On Hover if full) */}
              {isFull && (
                 <div className="absolute inset-0 bg-slate-950/90 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-[2px] z-20 rounded-lg md:rounded-xl pointer-events-none">
                    <span className={`text-[10px] md:text-xs font-bold uppercase tracking-widest border px-1.5 py-0.5 md:px-2 md:py-1 rounded text-center ${hasWholeDay ? 'text-rose-400 border-rose-500/30 bg-rose-500/10' : 'text-orange-400 border-orange-500/30 bg-orange-500/10'}`}>
                      {hasWholeDay ? 'Pełny dzień' : 'Zajęty'}
                    </span>
                 </div>
              )}

              {/* Add Button (On Hover if not full) */}
              {!isFull && (
                <div className="absolute top-1 right-1 md:top-2 md:right-2 opacity-0 group-hover:opacity-100 transition-all duration-200 z-10">
                  <div className="bg-indigo-600 text-white p-0.5 md:p-1 rounded shadow-lg">
                    <Plus size={12} className="md:w-3.5 md:h-3.5" strokeWidth={3} />
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Modal */}
      {selectedDate && (
        <DayModal
          date={selectedDate}
          jobs={getJobsForDate(selectedDate)}
          onClose={() => setSelectedDate(null)}
          onAddJob={addJob}
          onEditJob={editJob}
          onRemoveJob={removeJob}
        />
      )}
    </div>
  );
};