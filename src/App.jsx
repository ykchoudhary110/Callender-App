import React, { useState, useEffect, useMemo } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const DAYS_OF_WEEK = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
const MONTHS = [
  'JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE',
  'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'
];

const INDIAN_HOLIDAYS = {
  "0-26": "Republic Day",
  "2-18": "Holi",
  "4-1": "Labour Day",
  "7-15": "Independence Day",
  "9-2": "Gandhi Jayanti",
  "9-24": "Diwali",
  "11-25": "Christmas"
};

const HEADER_IMAGES = [
  "https://images.unsplash.com/photo-1522163182402-834f871fd851",
  "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee",
  "https://images.unsplash.com/photo-1493244040629-496f6d136cc3",
  "https://images.unsplash.com/photo-1470770841072-f978cf4d019e",
  "https://images.unsplash.com/photo-1501785888041-af3ef285b470"
];

export default function App() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectionStart, setSelectionStart] = useState(null);
  const [selectionEnd, setSelectionEnd] = useState(null);
  const [hoverDate, setHoverDate] = useState(null);
  const [notes, setNotes] = useState({
    monthly: {},
    daily: {},
    range: []
  });

  const [currentImage, setCurrentImage] = useState(0);
  const [fade, setFade] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [activeNoteTab, setActiveNoteTab] = useState('monthly');
  const [modalConfig, setModalConfig] = useState({ isOpen: false, type: '', start: null, end: null, dateStr: '' });
  const [tempNote, setTempNote] = useState('');

  useEffect(() => {
    const savedNotes = localStorage.getItem('calendar_notes');
    if (savedNotes) {
      try {
        const parsed = JSON.parse(savedNotes);
        setNotes({
          monthly: parsed.monthly || {},
          daily: parsed.daily || {},
          range: parsed.range || []
        });
      } catch (err) {
        console.log("Error loading notes", err);
      }
    }
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setFade(false);
      setTimeout(() => {
        setCurrentImage((prev) => (prev + 1) % HEADER_IMAGES.length);
        setFade(true);
      }, 300);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    setDarkMode(prefersDark);
  }, []);

  const handleMouseMove = (e) => {
    const { innerWidth, innerHeight } = window;
    const x = (e.clientX / innerWidth - 0.5) * 20;
    const y = (e.clientY / innerHeight - 0.5) * 20;
    setOffset({ x, y });
  };

  const currentMonthKey = `${currentDate.getFullYear()}-${currentDate.getMonth() + 1}`;

  const handleNotesChange = (e) => {
    const newNotes = {
      ...notes,
      monthly: {
        ...notes.monthly,
        [currentMonthKey]: e.target.value
      }
    };
    setNotes(newNotes);
    localStorage.setItem('calendar_notes', JSON.stringify(newNotes));
  };

  const exportOfflineNotes = () => {
    let text = `📅 Calendar Notes Report\n\n`;

    text += `🗓 Monthly Notes:\n`;
    Object.entries(notes.monthly).forEach(([key, value]) => {
      text += `• ${key}: ${value}\n`;
    });

    text += `\n📌 Daily Notes:\n`;
    Object.entries(notes.daily).forEach(([date, value]) => {
      text += `• ${date}: ${value}\n`;
    });

    text += `\n📊 Date Range Notes:\n`;
    if (notes.range && notes.range.length > 0) {
      notes.range.forEach((r) => {
        const startStr = new Date(r.start).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        const endStr = new Date(r.end).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        text += `• From ${startStr} → To ${endStr}\n  Note: ${r.text}\n`;
      });
    } else {
      text += `• No range notes available.\n`;
    }

    text += `\n✨ Stay organized and productive!\n`;

    const blob = new Blob([text], { type: 'text/plain' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = "calendar_notes.txt";
    a.click();
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const prevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const isSameDay = (date1, date2) => {
    if (!date1 || !date2) return false;
    return date1.getDate() === date2.getDate() &&
           date1.getMonth() === date2.getMonth() &&
           date1.getFullYear() === date2.getFullYear();
  };

  const handleDayClick = (date) => {
    if (!selectionStart || (selectionStart && selectionEnd)) {
      setSelectionStart(date);
      setSelectionEnd(null);
    } else if (date < selectionStart) {
      setSelectionStart(date);
    } else if (date.getTime() === selectionStart.getTime()) {
      setSelectionStart(null);
    } else {
      setSelectionEnd(date);
      
      setTimeout(() => {
        setModalConfig({ isOpen: true, type: 'range', start: selectionStart, end: date });
        setTempNote('');
      }, 300);
    }
  };

  const handleSaveNote = () => {
    setNotes(prev => {
        let updatedNotes = { ...prev };
        if (modalConfig.type === 'daily') {
            if (!tempNote.trim()) {
                delete updatedNotes.daily[modalConfig.dateStr];
            } else {
                updatedNotes.daily = { ...prev.daily, [modalConfig.dateStr]: tempNote };
            }
        } else if (modalConfig.type === 'range') {
            if (tempNote.trim()) {
                const newRangeNote = {
                    start: modalConfig.start.toISOString(),
                    end: modalConfig.end.toISOString(),
                    text: tempNote
                };
                updatedNotes.range = [...(prev.range || []), newRangeNote];
            }
        }
        localStorage.setItem('calendar_notes', JSON.stringify(updatedNotes));
        return updatedNotes;
    });
    setModalConfig({ isOpen: false });
  };

  const handleDayHover = (date) => {
    if (selectionStart && !selectionEnd) {
      setHoverDate(date);
    }
  };

  const calendarDays = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDayOfMonth = new Date(year, month, 1);
    const lastDayOfMonth = new Date(year, month + 1, 0);
    
    let startIdx = firstDayOfMonth.getDay() - 1;
    if (startIdx === -1) startIdx = 6; 

    const days = [];
    const prevMonthLastDay = new Date(year, month, 0).getDate();

    for (let i = startIdx - 1; i >= 0; i--) {
      days.push({
        date: new Date(year, month - 1, prevMonthLastDay - i),
        isCurrentMonth: false,
      });
    }

    for (let i = 1; i <= lastDayOfMonth.getDate(); i++) {
      days.push({
        date: new Date(year, month, i),
        isCurrentMonth: true,
      });
    }

    const remaining = 42 - days.length;
    for (let i = 1; i <= remaining; i++) {
      days.push({
        date: new Date(year, month + 1, i),
        isCurrentMonth: false,
      });
    }

    return days;
  }, [currentDate]);

  const isInRange = (date) => {
    if (!selectionStart) return false;
    const end = selectionEnd || hoverDate;
    if (!end) return false;
    return date > selectionStart && date < end;
  };

  const renderWeatherEffect = () => {
    const month = currentDate.getMonth();
    // Winter
    if (month === 11 || month === 0 || month === 1) {
      return (
        <div className="absolute inset-0 pointer-events-none z-10 overflow-hidden">
          {[...Array(50)].map((_, i) => (
            <div key={i} className="absolute bg-white rounded-full opacity-70"
                 style={{
                   left: `${Math.random() * 100}%`,
                   top: `-20px`,
                   width: `${Math.random() * 5 + 2}px`,
                   height: `${Math.random() * 5 + 2}px`,
                   animation: `weather-fall ${Math.random() * 6 + 6}s linear infinite`,
                   animationDelay: `-${Math.random() * 5}s`
                 }} />
          ))}
        </div>
      );
    }
    // Spring
    if (month >= 2 && month <= 4) {
      return (
        <div className="absolute inset-0 pointer-events-none z-10 overflow-hidden">
          {[...Array(30)].map((_, i) => (
            <div key={i} className="absolute bg-pink-200 rounded-bl-full rounded-tr-full opacity-70 shadow-sm"
                 style={{
                   left: `${Math.random() * 100}%`,
                   top: `-20px`,
                   width: `${Math.random() * 8 + 6}px`,
                   height: `${Math.random() * 8 + 6}px`,
                   animation: `weather-fall ${Math.random() * 4 + 3}s linear infinite`,
                   animationDelay: `-${Math.random() * 5}s`
                 }} />
          ))}
        </div>
      );
    }
    // Summer
    if (month >= 5 && month <= 7) {
      return (
        <div className="absolute inset-0 pointer-events-none z-10 overflow-hidden">
           <div className="absolute top-[-50px] right-[-50px] w-64 h-64 bg-yellow-300 rounded-full blur-[80px] opacity-40" style={{animation: 'weather-pulse 4s ease-in-out infinite'}}></div>
           {[...Array(20)].map((_, i) => (
            <div key={i} className="absolute bg-yellow-100 rounded-full blur-[1px] opacity-40"
                 style={{
                   left: `${Math.random() * 100}%`,
                   top: `${Math.random() * 100}%`,
                   width: `${Math.random() * 6 + 2}px`,
                   height: `${Math.random() * 6 + 2}px`,
                   animation: `weather-pulse ${Math.random() * 3 + 2}s ease-in-out infinite`,
                   animationDelay: `-${Math.random() * 5}s`
                 }} />
          ))}
        </div>
      );
    }
    // Autumn
    if (month >= 8 && month <= 10) {
      return (
        <div className="absolute inset-0 pointer-events-none z-10 overflow-hidden">
          {[...Array(25)].map((_, i) => (
            <div key={i} className="absolute opacity-80"
                 style={{
                   left: `${Math.random() * 100}%`,
                   top: `-20px`,
                   width: `${Math.random() * 10 + 5}px`,
                   height: `${Math.random() * 10 + 5}px`,
                   backgroundColor: ['#fb923c', '#f59e0b', '#dc2626'][Math.floor(Math.random() * 3)],
                   borderRadius: '50% 0 50% 0',
                   animation: `weather-fall ${Math.random() * 4 + 3}s linear infinite`,
                   animationDelay: `-${Math.random() * 5}s`
                 }} />
          ))}
        </div>
      );
    }
  };

  return (
    <div 
      onMouseMove={handleMouseMove}
      className={`${darkMode ? 'dark' : ''} min-h-screen relative flex items-center justify-center p-4 md:p-8 font-sans animate-[fadeIn_1s_ease-in-out] overflow-hidden`}
    >
      {/* Background Parallax */}
      <div 
        className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1523419409543-a5bff0a7f44e?auto=format&fit=crop&w=1400&q=80')] bg-cover bg-center transition-transform duration-75"
        style={{ transform: `translate(${offset.x}px, ${offset.y}px) scale(1.05)` }}
      ></div>
      <div className="absolute inset-0 bg-gradient-to-b from-blue-200/20 via-white/30 to-white/70 dark:from-gray-900/60 dark:via-gray-800/70 dark:to-gray-900/90 backdrop-blur-[2px] pointer-events-none"></div>
      
      {/* Dark Mode Toggle */}
      <button
        onClick={() => setDarkMode(!darkMode)}
        className="absolute top-4 right-4 z-50 bg-white/80 dark:bg-gray-800 text-black dark:text-white px-3 py-1 rounded shadow cursor-pointer transition-colors"
      >
        {darkMode ? "☀️" : "🌙"}
      </button>

      <style>
        {`
          @keyframes weather-fall {
            0% { transform: translateY(0) rotate(0deg); }
            100% { transform: translateY(400px) rotate(360deg); }
          }
          @keyframes weather-pulse {
            0%, 100% { transform: scale(1); opacity: 0.3; }
            50% { transform: scale(1.2); opacity: 0.6; }
          }
          @keyframes fadeIn {
            from { opacity: 0; transform: scale(0.98); }
            to { opacity: 1; transform: scale(1); }
          }
          
          /* Custom scrollbar */
          .custom-scrollbar::-webkit-scrollbar {
            width: 6px;
          }
          .custom-scrollbar::-webkit-scrollbar-track {
            background: transparent;
          }
          .custom-scrollbar::-webkit-scrollbar-thumb {
            background-color: rgba(156, 163, 175, 0.5);
            border-radius: 20px;
          }
        `}
      </style>

      {/* Main Container */}
      <div className="relative w-full max-w-2xl bg-white/70 dark:bg-gray-900/80 text-black dark:text-white backdrop-blur-xl border border-white/30 shadow-[0_30px_80px_rgba(0,0,0,0.6)] rounded-lg mt-8 pb-8 transition-transform duration-300 hover:scale-[1.02] hover:-translate-y-1">
        
        {/* Dynamic Glow */}
        <div className="absolute -inset-1 bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 blur-2xl opacity-20 animate-pulse pointer-events-none rounded-lg z-0"></div>

        {/* Physical Hanging Elements */}
        <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-full flex flex-col items-center z-20">
          <div className="w-6 h-6 border-4 border-gray-800 dark:border-gray-300 rounded-full border-b-transparent -mb-1 transform rotate-45"></div>
          <div className="w-1.5 h-6 bg-gray-800 dark:bg-gray-300 rounded-t-full"></div>
        </div>
        
        {/* Spiral Binding */}
        <div className="absolute top-0 left-0 w-full flex justify-between px-6 md:px-12 -translate-y-1/2 z-20 pointer-events-none">
          {[...Array(24)].map((_, i) => (
            <div key={i} className="w-2 h-8 bg-gradient-to-b from-gray-200 via-gray-400 to-gray-200 dark:from-gray-600 dark:via-gray-400 dark:to-gray-600 rounded-full shadow-[0_2px_4px_rgba(0,0,0,0.5)] border border-gray-500"></div>
          ))}
        </div>

        {/* Hero Header */}
        <div className="relative w-full h-64 md:h-80 bg-gray-200 dark:bg-gray-800 overflow-hidden group rounded-t-lg">
          <img 
            src={HEADER_IMAGES[currentImage]}
            alt="Header Background"
            className={`w-full h-full object-cover object-center transition-opacity duration-1000 ease-in-out ${fade ? 'opacity-100' : 'opacity-0'}`}
          />
          
          {renderWeatherEffect()}

          <div className="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-between px-4 z-20">
            <button 
              onClick={prevMonth}
              className="p-2 rounded-full bg-white/80 dark:bg-gray-800/80 hover:bg-white dark:hover:bg-gray-700 text-sky-600 dark:text-sky-400 shadow-lg backdrop-blur-sm transition-all"
            >
              <ChevronLeft size={24} />
            </button>
            <button 
              onClick={nextMonth}
              className="p-2 rounded-full bg-white/80 dark:bg-gray-800/80 hover:bg-white dark:hover:bg-gray-700 text-sky-600 dark:text-sky-400 shadow-lg backdrop-blur-sm transition-all"
            >
              <ChevronRight size={24} />
            </button>
          </div>

          <svg 
            viewBox="0 0 100 100" 
            preserveAspectRatio="none" 
            className="absolute bottom-0 w-full h-24 md:h-32 text-white/70 dark:text-gray-900/80 fill-current"
          >
            <polygon points="0,55 40,100 100,20 100,100 0,100" />
          </svg>

          <div className="absolute bottom-4 right-6 md:right-10 text-right z-30 text-white drop-shadow-md">
            <div className="text-xl md:text-2xl font-light tracking-widest opacity-90">
              {currentDate.getFullYear()}
            </div>
            <div className="text-3xl md:text-5xl font-bold tracking-tight">
              {MONTHS[currentDate.getMonth()]}
            </div>
          </div>
        </div>

        {/* Content Section */}
        <div className="flex flex-col md:flex-row px-6 md:px-10 pt-8 gap-8 md:gap-12 relative z-10">
          
          <div className="absolute inset-0 bg-gradient-to-t from-transparent via-white/10 to-white/30 dark:via-gray-800/10 dark:to-gray-800/30 pointer-events-none rounded-b-lg"></div>

          {/* Notes Container */}
          <div className="w-full md:w-1/3 flex flex-col bg-white/60 dark:bg-gray-800/60 backdrop-blur-md p-4 rounded-lg shadow-md z-10 border border-white/20 dark:border-gray-700/50">
            <div className="flex justify-between items-center mb-3">
              <h3 className="text-xs font-bold text-gray-800 dark:text-gray-200 uppercase tracking-wider">Notes</h3>
              <button 
                onClick={exportOfflineNotes}
                className="text-[10px] bg-sky-100 dark:bg-sky-900/50 text-sky-700 dark:text-sky-300 px-2 py-1 rounded hover:bg-sky-200 dark:hover:bg-sky-800 transition-colors font-semibold shadow-sm"
              >
                SAVE OFFLINE
              </button>
            </div>

            {/* Note Tabs */}
            <div className="flex w-full gap-1 mb-3 border-b border-gray-200 dark:border-gray-700 pb-2">
              {['monthly', 'daily', 'range'].map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveNoteTab(tab)}
                  className={`flex-1 text-center text-[10px] sm:text-xs font-semibold px-1 py-1.5 rounded-md transition-all ${
                    activeNoteTab === tab 
                      ? 'bg-sky-500 text-white shadow-md' 
                      : 'bg-white/50 dark:bg-gray-800/50 text-gray-600 dark:text-gray-300 hover:bg-white/80 dark:hover:bg-gray-700'
                  }`}
                >
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ))}
            </div>

            {activeNoteTab === 'monthly' && (
              <textarea
                value={notes.monthly?.[currentMonthKey] || ''}
                onChange={handleNotesChange}
                className="w-full flex-grow min-h-[150px] resize-none outline-none text-sm text-gray-700 dark:text-gray-200 bg-white/40 dark:bg-gray-700/40 backdrop-blur-md rounded-md p-3 border border-gray-200 dark:border-gray-600 focus:border-sky-300 dark:focus:border-sky-600 transition-colors custom-scrollbar"
                placeholder="Add your monthly notes here..."
              />
            )}

            {activeNoteTab === 'daily' && (
              <div className="w-full flex-grow h-[150px] overflow-y-auto text-sm text-gray-700 dark:text-gray-200 bg-white/40 dark:bg-gray-700/40 backdrop-blur-md rounded-md p-3 border border-gray-200 dark:border-gray-600 custom-scrollbar">
                {Object.entries(notes.daily).length === 0 ? (
                  <p className="text-gray-500 dark:text-gray-400 italic text-center mt-4">Double-click any date to add a daily note.</p>
                ) : (
                  <ul className="space-y-3">
                    {Object.entries(notes.daily).sort().map(([date, text]) => (
                      <li key={date} className="border-b border-gray-300 dark:border-gray-600 pb-2 last:border-0">
                        <span className="font-bold text-sky-600 dark:text-sky-400 block text-xs mb-1">{date}</span>
                        <span className="break-words">{text}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {activeNoteTab === 'range' && (
              <div className="w-full flex-grow h-[150px] overflow-y-auto text-sm text-gray-700 dark:text-gray-200 bg-white/40 dark:bg-gray-700/40 backdrop-blur-md rounded-md p-3 border border-gray-200 dark:border-gray-600 custom-scrollbar">
                {(!notes.range || notes.range.length === 0) ? (
                  <p className="text-gray-500 dark:text-gray-400 italic text-center mt-4">Select a start and end date to add a range note.</p>
                ) : (
                  <ul className="space-y-3">
                    {notes.range.map((r, i) => {
                      const startStr = new Date(r.start).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
                      const endStr = new Date(r.end).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
                      return (
                        <li key={i} className="border-b border-gray-300 dark:border-gray-600 pb-2 last:border-0">
                          <span className="font-bold text-sky-600 dark:text-sky-400 block text-xs mb-1">
                            {startStr} - {endStr}
                          </span>
                          <span className="break-words">{r.text}</span>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            )}
          </div>

          {/* Calendar Grid */}
          <div className="w-full md:w-2/3 z-10">
            <div className="grid grid-cols-7 mb-4">
              {DAYS_OF_WEEK.map((day, i) => (
                <div 
                  key={day} 
                  className={`text-center text-[10px] md:text-xs font-bold tracking-wider ${
                    i >= 5 ? 'text-[#0ea5e9] dark:text-sky-400' : 'text-gray-500 dark:text-gray-400'
                  }`}
                >
                  {day}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-y-2 md:gap-y-4">
              {calendarDays.map((dayObj, index) => {
                const isSelectedStart = isSameDay(dayObj.date, selectionStart);
                const isSelectedEnd = isSameDay(dayObj.date, selectionEnd);
                const isSelected = isSelectedStart || isSelectedEnd;
                const inRange = isInRange(dayObj.date);
                const isToday = isSameDay(dayObj.date, new Date());
                
                const holidayKey = `${dayObj.date.getMonth()}-${dayObj.date.getDate()}`;
                const holidayName = INDIAN_HOLIDAYS[holidayKey];
                const dateKeyStr = `${dayObj.date.getFullYear()}-${String(dayObj.date.getMonth() + 1).padStart(2, '0')}-${String(dayObj.date.getDate()).padStart(2, '0')}`;

                const day = dayObj.date.getDay();
                const isWeekend = day === 0 || day === 6;

                return (
                  <div 
                    key={index} 
                    className="relative flex flex-col items-center py-1 cursor-pointer h-14 group"
                    onClick={() => handleDayClick(dayObj.date)}
                    onMouseEnter={() => handleDayHover(dayObj.date)}
                    onDoubleClick={() => {
                      setModalConfig({ isOpen: true, type: 'daily', dateStr: dateKeyStr });
                      setTempNote(notes.daily?.[dateKeyStr] || '');
                    }}
                  >
                    {/* Background Ranges */}
                    {inRange && (
                      <div className="absolute inset-y-0 left-0 right-0 bg-[#e0f2fe] dark:bg-sky-900/30 z-0"></div>
                    )}
                    {isSelectedStart && (selectionEnd || hoverDate) && dayObj.date < (selectionEnd || hoverDate) && (
                      <div className="absolute inset-y-0 right-0 w-1/2 bg-[#e0f2fe] dark:bg-sky-900/30 z-0"></div>
                    )}
                    {isSelectedEnd && selectionStart && dayObj.date > selectionStart && (
                      <div className="absolute inset-y-0 left-0 w-1/2 bg-[#e0f2fe] dark:bg-sky-900/30 z-0"></div>
                    )}

                    {/* Date Number UI */}
                    <div 
                      className={`
                        relative z-10 w-8 h-8 flex items-center justify-center rounded-full text-xs md:text-sm transition-all duration-300
                        ${isSelected ? 'bg-[#0ea5e9] text-white font-bold shadow-md scale-110' : ''}
                        ${!isSelected && inRange ? 'text-[#0ea5e9] dark:text-sky-300 font-medium' : ''}
                        ${!isSelected && !inRange && dayObj.isCurrentMonth ? 'text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700' : ''}
                        ${!isSelected && !inRange && !dayObj.isCurrentMonth ? 'text-gray-300 dark:text-gray-600' : ''}
                        ${isToday && !isSelected ? 'ring-2 ring-[#0ea5e9] ring-offset-1 dark:ring-offset-gray-800' : ''}
                        ${holidayName && !isSelected && !inRange && dayObj.isCurrentMonth ? 'text-red-600 dark:text-red-400 font-bold' : ''}
                        ${isWeekend && dayObj.isCurrentMonth && !isSelected && !inRange ? 'bg-blue-50 dark:bg-blue-900/20' : ''}
                      `}
                    >
                      {dayObj.date.getDate()}
                    </div>

                    {/* Daily Note Indicator */}
                    {notes.daily?.[dateKeyStr] && (
                      <div className="w-1.5 h-1.5 bg-yellow-400 rounded-full mt-1 z-10 shadow-sm animate-pulse"></div>
                    )}

                    {/* Holiday Indicator */}
                    {holidayName && dayObj.isCurrentMonth && (
                      <div className="absolute bottom-[-4px] w-[150%] text-center text-[7px] md:text-[8px] leading-tight text-red-500 dark:text-red-400 font-semibold truncate z-20 pointer-events-none opacity-80 group-hover:opacity-100 transition-opacity">
                        {holidayName}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Note Input Modal */}
      {modalConfig.isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-[fadeIn_0.2s_ease-in-out]">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-2xl w-full max-w-md border border-white/20 dark:border-gray-600">
            <h3 className="text-lg font-bold mb-4 text-gray-800 dark:text-white">
              {modalConfig.type === 'daily' ? `Note for ${modalConfig.dateStr}` : 'Date Range Note'}
            </h3>
            <textarea
              className="w-full min-h-[120px] p-3 border rounded-md bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500 custom-scrollbar resize-none"
              placeholder="Type your note here..."
              value={tempNote}
              onChange={(e) => setTempNote(e.target.value)}
              autoFocus
            />
            <div className="flex justify-end gap-3 mt-5">
              <button
                onClick={() => setModalConfig({ isOpen: false })}
                className="px-4 py-2 text-sm font-semibold text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveNote}
                className="px-5 py-2 text-sm font-semibold bg-sky-500 text-white rounded-md hover:bg-sky-600 shadow-md transition-colors"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
