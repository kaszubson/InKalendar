import React, { useState } from 'react';
import { Job, JobType } from '../types';
import { JOB_LABELS, JOB_POINTS, MAX_DAILY_POINTS } from '../constants';
import { canAddJob, calculateDayStatus } from '../utils/schedule';
import { JobBadge } from './JobBadge';
import { X, Plus, AlertCircle, Calendar as CalendarIcon, User, Clock, ChevronDown, Check, RefreshCw, Sparkles, Feather, Crown, MessageCircle } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { pl } from 'date-fns/locale';

interface DayModalProps {
  date: string;
  jobs: Job[];
  onClose: () => void;
  onAddJob: (job: Job) => void;
  onEditJob: (job: Job) => void;
  onRemoveJob: (id: string) => void;
}

export const DayModal: React.FC<DayModalProps> = ({ date, jobs, onClose, onAddJob, onEditJob, onRemoveJob }) => {
  const [activeTab, setActiveTab] = useState<'list' | 'add'>(jobs.length === 0 ? 'add' : 'list');
  
  // Editing State
  const [editingJobId, setEditingJobId] = useState<string | null>(null);

  // Form State
  const [selectedType, setSelectedType] = useState<JobType>(JobType.SMALL);
  const [clientName, setClientName] = useState('');
  const [description, setDescription] = useState('');
  const [time, setTime] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [error, setError] = useState<string | null>(null);

  const dayStatus = calculateDayStatus(jobs);
  const formattedDate = format(parseISO(date), 'EEEE, d MMMM yyyy', { locale: pl });

  // Capitalize first letter of date
  const formattedDateCapitalized = formattedDate.charAt(0).toUpperCase() + formattedDate.slice(1);

  const handleTimeChange = (newHour: string, newMinute: string) => {
    if (!newHour) {
      setTime('');
      return;
    }
    setTime(`${newHour}:${newMinute}`);
  };

  const currentHour = time ? time.split(':')[0] : '';
  const currentMinute = time ? time.split(':')[1] : '00';

  const resetForm = () => {
    setClientName('');
    setDescription('');
    setTime('');
    setPhoneNumber('');
    setSelectedType(JobType.SMALL);
    setError(null);
    setEditingJobId(null);
  };

  const handleEditStart = (job: Job) => {
    setEditingJobId(job.id);
    setClientName(job.clientName);
    setDescription(job.description || '');
    setTime(job.time || '');
    setPhoneNumber(job.phoneNumber || '');
    setSelectedType(job.type);
    setError(null);
    setActiveTab('add');
  };

  const handleCancelEdit = () => {
    resetForm();
    // If we were adding, just stay there, but reset.
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName.trim()) {
      setError("Imię klienta jest wymagane");
      return;
    }

    // Check capacity
    // If editing, we must exclude the current job from capacity check to see if the *new* type fits
    // Or if type didn't change, we are fine.
    
    let jobsForValidation = jobs;
    if (editingJobId) {
       jobsForValidation = jobs.filter(j => j.id !== editingJobId);
    }

    const validation = canAddJob(jobsForValidation, selectedType);
    if (!validation.allowed) {
      setError(validation.reason || "Nie można zapisać zadania");
      return;
    }

    if (editingJobId) {
       // Update existing
       const updatedJob: Job = {
           id: editingJobId,
           date,
           type: selectedType,
           clientName,
           description,
           time: time || undefined,
           phoneNumber: phoneNumber || undefined
       };
       onEditJob(updatedJob);
    } else {
       // Add new
       const newJob: Job = {
        id: crypto.randomUUID(),
        date,
        type: selectedType,
        clientName,
        description,
        time: time || undefined,
        phoneNumber: phoneNumber || undefined
      };
      onAddJob(newJob);
    }

    resetForm();
    setActiveTab('list');
  };

  const handleTypeSelect = (type: JobType) => {
    setSelectedType(type);
    setError(null); 
  };

  // Determine if types are selectable based on current capacity
  const getTypeAvailability = (type: JobType) => {
    // If editing, exclude current job
    let jobsForCheck = jobs;
    if (editingJobId) {
        jobsForCheck = jobs.filter(j => j.id !== editingJobId);
    }
    const check = canAddJob(jobsForCheck, type);
    return check;
  };

  const generateSmsLink = () => {
    if (!phoneNumber) return '#';
    const cleanPhone = phoneNumber.replace(/\s+/g, '');
    const message = `Cześć ${clientName}, przypominam o wizycie w dniu ${formattedDate}${time ? ` o godzinie ${time}` : ''}.`;
    return `sms:${cleanPhone}?body=${encodeURIComponent(message)}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-slate-900 border border-slate-700 rounded-xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden">
        
        {/* Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-900">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg ${dayStatus.isFull ? 'bg-rose-500/10 text-rose-500' : 'bg-emerald-500/10 text-emerald-500'}`}>
              <CalendarIcon size={20} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-100">{formattedDateCapitalized}</h2>
              <p className="text-xs text-slate-400 font-medium flex items-center gap-2">
                Pojemność: 
                <span className={`bg-slate-800 px-1.5 py-0.5 rounded text-slate-200 ${dayStatus.isFull ? 'text-rose-400' : ''}`}>
                  {dayStatus.points}/{MAX_DAILY_POINTS}
                </span>
                {dayStatus.hasWholeDay && <span className="text-rose-400 ml-1">• Cały dzień zajęty</span>}
              </p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-full transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-slate-800 bg-slate-900/50">
          <button 
            onClick={() => {
                resetForm();
                setActiveTab('list');
            }}
            className={`flex-1 py-3 text-sm font-medium transition-colors relative ${activeTab === 'list' ? 'text-white' : 'text-slate-500 hover:text-slate-300'}`}
          >
            Harmonogram ({jobs.length})
            {activeTab === 'list' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-500"></div>}
          </button>
          <button 
            onClick={() => {
              setError(null);
              setActiveTab('add');
              // Keep editing state if we just switched back and forth, or reset? 
              // Typically clicking the tab means "I want to add/edit". If we are already editing, stay editing.
            }}
            disabled={dayStatus.isFull && !editingJobId}
            className={`flex-1 py-3 text-sm font-medium transition-colors relative ${activeTab === 'add' ? 'text-white' : 'text-slate-500 hover:text-slate-300'} ${(dayStatus.isFull && !editingJobId) ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            {editingJobId ? 'Edytuj zadanie' : 'Dodaj zadanie'}
            {activeTab === 'add' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-500"></div>}
          </button>
        </div>

        {/* Content */}
        <div className="p-4 overflow-y-auto flex-1 bg-slate-900/50">
          {activeTab === 'list' ? (
            <div className="space-y-3 min-h-[200px]">
              {jobs.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-slate-500 space-y-2 py-10">
                  <User size={32} className="opacity-20" />
                  <p>Brak zaplanowanych zadań na ten dzień.</p>
                  {!dayStatus.isFull && (
                    <button onClick={() => setActiveTab('add')} className="text-indigo-400 hover:text-indigo-300 text-sm font-medium mt-2">
                      + Dodaj pierwsze zadanie
                    </button>
                  )}
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                    <p className="text-xs text-slate-500 mb-2">Kliknij zadanie, aby je edytować.</p>
                    {jobs.sort((a,b) => {
                    const timeA = a.time ? a.time.padStart(5, '0') : '';
                    const timeB = b.time ? b.time.padStart(5, '0') : '';
                    if (!timeA && !timeB) return 0;
                    if (!timeA) return 1;
                    if (!timeB) return -1;
                    return timeA.localeCompare(timeB);
                    }).map(job => (
                    <JobBadge 
                        key={job.id} 
                        job={job} 
                        onDelete={onRemoveJob}
                        onClick={handleEditStart} 
                    />
                    ))}
                </div>
              )}
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              
              {/* Job Type Selector */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Rodzaj tatuażu</label>
                    {editingJobId && (
                        <button type="button" onClick={handleCancelEdit} className="text-xs text-rose-400 hover:text-rose-300 flex items-center gap-1">
                            <RefreshCw size={10} /> Anuluj edycję
                        </button>
                    )}
                </div>
                <div className="grid grid-cols-1 gap-2">
                  {Object.values(JobType).map((type) => {
                    const status = getTypeAvailability(type);
                    const isSelected = selectedType === type;
                    const isDisabled = !status.allowed && !isSelected; // Allow selected to stay selected

                    // Define icons for each type
                    const Icons = {
                        [JobType.SMALL]: Sparkles,
                        [JobType.BIG]: Feather,
                        [JobType.WHOLE_DAY]: Crown,
                    };
                    const TypeIcon = Icons[type];

                    return (
                      <div 
                        key={type}
                        onClick={() => !isDisabled && handleTypeSelect(type)}
                        className={`
                          relative p-3 rounded-lg border-2 cursor-pointer transition-all flex items-center justify-between
                          ${isSelected 
                            ? 'border-indigo-500 bg-indigo-500/10' 
                            : isDisabled 
                              ? 'border-slate-800 bg-slate-900 opacity-50 cursor-not-allowed' 
                              : 'border-slate-700 bg-slate-800 hover:border-slate-600'
                          }
                        `}
                      >
                        <div className="flex items-center gap-3">
                           {/* Icon Box */}
                           <div className={`p-2 rounded-lg flex items-center justify-center ${
                               type === JobType.WHOLE_DAY 
                                ? (isSelected ? 'bg-rose-500 text-white' : 'bg-rose-500/10 text-rose-500') 
                                : type === JobType.BIG 
                                    ? (isSelected ? 'bg-orange-500 text-white' : 'bg-orange-500/10 text-orange-500')
                                    : (isSelected ? 'bg-emerald-500 text-white' : 'bg-emerald-500/10 text-emerald-500')
                           }`}>
                                <TypeIcon size={18} />
                           </div>
                           
                           <div className="flex flex-col">
                             <span className={`text-sm font-bold ${isSelected ? 'text-white' : 'text-slate-300'}`}>{JOB_LABELS[type]}</span>
                             <span className="text-[10px] text-slate-500">Zajmuje {JOB_POINTS[type]} pkt pojemności</span>
                           </div>
                        </div>
                        {isDisabled && <span className="text-[10px] text-rose-500 font-medium px-2 py-0.5 bg-rose-500/10 rounded">{status.reason?.split('.')[0]}</span>}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Time Selection */}
              <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Godzina rozpoczęcia (Opcjonalnie)</label>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                        <Clock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" size={16} />
                        <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500">
                          <ChevronDown size={14} />
                        </div>
                        <select
                            value={currentHour}
                            onChange={(e) => handleTimeChange(e.target.value, currentMinute)}
                            className="w-full appearance-none bg-slate-950 border border-slate-700 rounded-lg p-3 pl-10 pr-8 text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all cursor-pointer"
                        >
                            <option value="">--</option>
                            {Array.from({ length: 24 }).map((_, i) => (
                                <option key={i} value={i.toString().padStart(2, '0')}>
                                    {i.toString().padStart(2, '0')}
                                </option>
                            ))}
                        </select>
                    </div>
                    <span className="self-center text-slate-500 font-bold">:</span>
                    <div className="relative flex-1">
                        <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500">
                          <ChevronDown size={14} />
                        </div>
                        <select
                            value={currentMinute}
                            onChange={(e) => handleTimeChange(currentHour, e.target.value)}
                            disabled={!currentHour}
                            className={`w-full appearance-none bg-slate-950 border border-slate-700 rounded-lg p-3 pr-8 text-center text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all cursor-pointer ${!currentHour ? 'opacity-50 cursor-not-allowed' : ''}`}
                        >
                            {['00', '15', '30', '45'].map((m) => (
                                <option key={m} value={m}>
                                    {m}
                                </option>
                            ))}
                        </select>
                    </div>
                  </div>
              </div>

              {/* Client Details */}
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Imię klienta</label>
                  <input
                    type="text"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="np. Jan Kowalski"
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent placeholder:text-slate-600 transition-all"
                  />
                </div>
                
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Numer telefonu (Opcjonalnie)</label>
                  <div className="flex gap-2">
                    <input
                      type="tel"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder="np. 500 123 456"
                      className="flex-1 bg-slate-950 border border-slate-700 rounded-lg p-3 text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent placeholder:text-slate-600 transition-all"
                    />
                    {phoneNumber && (
                        <a
                            href={generateSmsLink()}
                            className="bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-400 border border-indigo-600/30 rounded-lg p-3 flex items-center justify-center transition-colors"
                            title="Wyślij SMS z przypomnieniem"
                        >
                            <MessageCircle size={20} />
                        </a>
                    )}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Opis (Opcjonalnie)</label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="np. Tradycyjny tygrys na przedramieniu..."
                    rows={2}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent placeholder:text-slate-600 transition-all resize-none"
                  />
                </div>
              </div>

              {/* Error Message */}
              {error && (
                <div className="bg-rose-900/30 border border-rose-800 text-rose-200 text-sm p-3 rounded-lg flex items-start gap-2">
                  <AlertCircle size={16} className="mt-0.5 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {/* Actions */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={!!error && error !== "Imię klienta jest wymagane"}
                  className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 px-4 rounded-lg shadow-lg shadow-indigo-500/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {editingJobId ? <Check size={18} /> : <Plus size={18} />}
                  {editingJobId ? 'Zapisz zmiany' : 'Dodaj do harmonogramu'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};