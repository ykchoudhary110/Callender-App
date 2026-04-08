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

export default function App() {
  const [currentDate, setCurrentDate] = useState(new Date()); // Default to current date
  const [selectionStart, setSelectionStart] = useState(null);
  const [selectionEnd, setSelectionEnd] = useState(null);
  const [hoverDate, setHoverDate] = useState(null);
  const [notes, setNotes] = useState({});

  // Load notes from local storage on mount
  useEffect(() => {
    const savedNotes = localStorage.getItem('calendar_notes');
    if (savedNotes) {
      setNotes(JSON.parse(savedNotes));
    }
  }, []);

  const currentMonthKey = `${currentDate.getFullYear()}-${currentDate.getMonth()}`;

  const handleNotesChange = (e) => {
    const newNotes = { ...notes, [currentMonthKey]: e.target.value };
    setNotes(newNotes);
    localStorage.setItem('calendar_notes', JSON.stringify(newNotes));
  };

  const exportOfflineNotes = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(notes));
    const downloadElement = document.createElement('a');
    downloadElement.setAttribute("href", dataStr);
    downloadElement.setAttribute("download", "calendar_notes_backup.json");
    document.body.appendChild(downloadElement);
    downloadElement.click();
    downloadElement.remove();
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
    } else {
      setSelectionEnd(date);
    }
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
    
    // Adjust day index so Monday is 0, Sunday is 6
    let startIdx = firstDayOfMonth.getDay() - 1;
    if (startIdx === -1) startIdx = 6; 

    const days = [];
    const prevMonthLastDay = new Date(year, month, 0).getDate();

    // Previous month filler days
    for (let i = startIdx - 1; i >= 0; i--) {
      days.push({
        date: new Date(year, month - 1, prevMonthLastDay - i),
        isCurrentMonth: false,
      });
    }

    // Current month days
    for (let i = 1; i <= lastDayOfMonth.getDate(); i++) {
      days.push({
        date: new Date(year, month, i),
        isCurrentMonth: true,
      });
    }

    // Next month filler days (to complete 42 cell grid)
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
    // Winter (Dec, Jan, Feb)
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
    // Spring (Mar, Apr, May) - Cherry Blossoms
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
    // Summer (Jun, Jul, Aug) - Sun Rays & Motes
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
    // Autumn (Sep, Oct, Nov) - Falling Leaves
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
    <div className="min-h-screen bg-[url('https://images.unsplash.com/photo-1523419409543-a5bff0a7f44e?auto=format&fit=crop&w=1400&q=80')] bg-cover bg-center flex items-center justify-center p-4 md:p-8 font-sans selection:bg-sky-200">
  
  {/* Overlay for better visibility */}
  <div className="absolute inset-0 bg-black/20 backdrop-blur-[2px] pointer-events-none"></div>
      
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
        `}
      </style>

      {/* Wall Calendar Container */}
      <div className="relative w-full max-w-2xl bg-white shadow-2xl rounded-sm mt-8 pb-8 transition-all duration-1000 ease-in-out hover:shadow-3xl">
        
        {/* Physical Hanging Elements */}
        <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-full flex flex-col items-center z-20">
          <div className="w-6 h-6 border-4 border-gray-800 rounded-full border-b-transparent -mb-1 transform rotate-45"></div>
          <div className="w-1.5 h-6 bg-gray-800 rounded-t-full"></div>
        </div>
        
        {/* Spiral Binding */}
        <div className="absolute top-0 left-0 w-full flex justify-between px-6 md:px-12 -translate-y-1/2 z-20 pointer-events-none">
          {[...Array(24)].map((_, i) => (
            <div key={i} className="w-2 h-8 bg-gradient-to-b from-gray-200 via-gray-400 to-gray-200 rounded-full shadow-[0_2px_4px_rgba(0,0,0,0.5)] border border-gray-500"></div>
          ))}
        </div>

        {/* Hero Image & Header Section */}
        <div className="relative w-full h-64 md:h-80 bg-gray-200 overflow-hidden group">
          {/* Default Image (Mountain Climber aesthetic) */}
          <img 
            src="https://images.unsplash.com/photo-1522163182402-834f871fd851?ixlib=rb-4.0.3&auto=format&fit=crop&w=1400&q=80" 
            alt="Climber" 
            className="w-full h-full object-cover object-center"
          />
          
          {renderWeatherEffect()}

          {/* Navigation Overlay (visible on hover) */}
          <div className="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-between px-4 z-20">
            <button 
              onClick={prevMonth}
              className="p-2 rounded-full bg-white/80 hover:bg-white text-sky-600 shadow-lg backdrop-blur-sm transition-all"
            >
              <ChevronLeft size={24} />
            </button>
            <button 
              onClick={nextMonth}
              className="p-2 rounded-full bg-white/80 hover:bg-white text-sky-600 shadow-lg backdrop-blur-sm transition-all"
            >
              <ChevronRight size={24} />
            </button>
          </div>

          {/* Blue Wave/Polygon Shape from reference */}
          <svg 
            viewBox="0 0 100 100" 
            preserveAspectRatio="none" 
            className="absolute bottom-0 w-full h-24 md:h-32 text-[#0ea5e9] fill-current"
          >
            <polygon points="0,55 40,100 100,20 100,100 0,100" />
          </svg>

          {/* Month & Year Text */}
          <div className="absolute bottom-4 right-6 md:right-10 text-right z-10 text-white">
            <div className="text-xl md:text-2xl font-light tracking-widest opacity-90">
              {currentDate.getFullYear()}
            </div>
            <div className="text-3xl md:text-5xl font-bold tracking-tight">
              {MONTHS[currentDate.getMonth()]}
            </div>
          </div>
        </div>

        {/* Content Section (Notes + Grid) */}
        <div className="flex flex-col md:flex-row px-6 md:px-10 pt-8 gap-8 md:gap-12">
          
          {/* Notes Section */}
          <div className="w-full md:w-1/3 flex flex-col">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xs font-bold text-gray-800 uppercase tracking-wider">Notes</h3>
              <button 
                onClick={exportOfflineNotes}
                className="text-[10px] bg-sky-100 text-sky-700 px-2 py-1 rounded hover:bg-sky-200 transition-colors font-semibold"
              >
                SAVE OFFLINE
              </button>
            </div>
            <textarea
              value={notes[currentMonthKey] || ''}
              onChange={handleNotesChange}
              className="w-full flex-grow min-h-[150px] resize-none outline-none text-sm text-gray-600 bg-transparent"
              style={{
                backgroundImage: 'repeating-linear-gradient(transparent, transparent 31px, #e5e7eb 31px, #e5e7eb 32px)',
                lineHeight: '28px',
                paddingTop: '4px'
              }}
              placeholder="Add your notes here..."
            />
          </div>

          {/* Calendar Grid Section */}
          <div className="w-full md:w-2/3">
            {/* Days of Week Header */}
            <div className="grid grid-cols-7 mb-4">
              {DAYS_OF_WEEK.map((day, i) => (
                <div 
                  key={day} 
                  className={`text-center text-[10px] md:text-xs font-bold tracking-wider ${
                    i >= 5 ? 'text-[#0ea5e9]' : 'text-gray-500'
                  }`}
                >
                  {day}
                </div>
              ))}
            </div>

            {/* Days Grid */}
            <div className="grid grid-cols-7 gap-y-2 md:gap-y-4">
              {calendarDays.map((dayObj, index) => {
                const isSelectedStart = isSameDay(dayObj.date, selectionStart);
                const isSelectedEnd = isSameDay(dayObj.date, selectionEnd);
                const isSelected = isSelectedStart || isSelectedEnd;
                const inRange = isInRange(dayObj.date);
                const isToday = isSameDay(dayObj.date, new Date());
                
                const holidayKey = `${dayObj.date.getMonth()}-${dayObj.date.getDate()}`;
                const holidayName = INDIAN_HOLIDAYS[holidayKey];

                return (
                  <div 
                    key={index} 
                    className="relative flex flex-col items-center py-1 cursor-pointer h-12"
                    onClick={() => handleDayClick(dayObj.date)}
                    onMouseEnter={() => handleDayHover(dayObj.date)}
                  >
                    {/* Range Backgrounds */}
                    {inRange && (
                      <div className="absolute inset-y-0 left-0 right-0 bg-[#e0f2fe] z-0"></div>
                    )}
                    {isSelectedStart && (selectionEnd || hoverDate) && dayObj.date < (selectionEnd || hoverDate) && (
                      <div className="absolute inset-y-0 right-0 w-1/2 bg-[#e0f2fe] z-0"></div>
                    )}
                    {isSelectedEnd && selectionStart && dayObj.date > selectionStart && (
                      <div className="absolute inset-y-0 left-0 w-1/2 bg-[#e0f2fe] z-0"></div>
                    )}

                    {/* Date Number */}
                    <div 
                      className={`
                        relative z-10 w-8 h-8 flex items-center justify-center rounded-full text-xs md:text-sm transition-colors duration-1500

                        ${isSelected ? 'bg-[#0ea5e9] text-white font-bold shadow-md' : ''}
                        ${!isSelected && inRange ? 'text-[#0ea5e9] font-medium' : ''}
                        ${!isSelected && !inRange && dayObj.isCurrentMonth ? 'text-gray-700 hover:bg-gray-100' : ''}
                        ${!isSelected && !inRange && !dayObj.isCurrentMonth ? 'text-gray-300' : ''}
                        ${isToday && !isSelected ? 'ring-2 ring-[#0ea5e9] ring-offset-2' : ''}
                        ${holidayName && !isSelected && !inRange && dayObj.isCurrentMonth ? 'text-red-600 font-bold' : ''}
                      `}
                    >
                      {dayObj.date.getDate()}
                    </div>

                    {/* Holiday Indicator */}
                    {holidayName && dayObj.isCurrentMonth && (
                      <div className="absolute bottom-[-2px] w-[150%] text-center text-[7px] md:text-[8px] leading-tight text-red-500 font-semibold truncate z-20 pointer-events-none">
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
    </div>
  );
}