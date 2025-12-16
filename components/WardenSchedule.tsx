import React, { useState, useEffect } from 'react';
import { Warden, WardenSchedule } from '../types';
import { 
  ChevronLeft, ChevronRight, Calendar as CalendarIcon, 
  User, Save, X, LayoutGrid, CalendarDays, Bell, BellRing, Clock 
} from 'lucide-react';

interface Props {
  wardens: Warden[];
  schedules: WardenSchedule[];
  setSchedules: (schedules: WardenSchedule[]) => void;
}

const WardenScheduleComponent: React.FC<Props> = ({ wardens, schedules, setSchedules }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<'MONTH' | 'WEEK'>('MONTH');
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedWardenId, setSelectedWardenId] = useState<string>('');
  
  // Notification States
  const [showNotifications, setShowNotifications] = useState(false);
  const [activeAlerts, setActiveAlerts] = useState<{message: string, type: 'today' | 'upcoming', warden: string}[]>([]);

  // Duty Start Time (Standardized to 6:00 PM / 18:00)
  const DUTY_START_HOUR = 18; 

  // --- Notification Logic ---
  useEffect(() => {
    // 1. Request Browser Permission on Mount
    if ("Notification" in window && Notification.permission !== "granted") {
      Notification.requestPermission();
    }

    // 2. Function to generate alerts list
    const generateAlerts = () => {
      const now = new Date();
      const todayStr = now.toISOString().split('T')[0];
      
      const tomorrow = new Date(now);
      tomorrow.setDate(tomorrow.getDate() + 1);
      const tomorrowStr = tomorrow.toISOString().split('T')[0];

      const alerts: {message: string, type: 'today' | 'upcoming', warden: string}[] = [];

      // Check Today
      const todaySchedule = schedules.find(s => s.date === todayStr);
      if (todaySchedule) {
        alerts.push({
          message: `Hari ini: ${todaySchedule.wardenName} bertugas.`,
          type: 'today',
          warden: todaySchedule.wardenName
        });
      }

      // Check Tomorrow
      const tomorrowSchedule = schedules.find(s => s.date === tomorrowStr);
      if (tomorrowSchedule) {
        alerts.push({
          message: `Esok: ${tomorrowSchedule.wardenName} akan bertugas.`,
          type: 'upcoming',
          warden: tomorrowSchedule.wardenName
        });
      }

      setActiveAlerts(alerts);
    };

    // 3. Function to check time for "1 Hour Before" push notification
    const checkTimeForNotification = () => {
      const now = new Date();
      const currentHour = now.getHours();
      const todayStr = now.toISOString().split('T')[0];

      // Trigger if it's 1 hour before duty (e.g., 17:00 for 18:00 start)
      if (currentHour === DUTY_START_HOUR - 1) {
        const todaySchedule = schedules.find(s => s.date === todayStr);
        
        // Use a flag in sessionStorage to ensure we don't spam alert every minute of that hour
        const hasNotified = sessionStorage.getItem(`notified_${todayStr}`);

        if (todaySchedule && !hasNotified) {
          // Browser Notification
          if ("Notification" in window && Notification.permission === "granted") {
            new Notification("Peringatan Tugas Asrama", {
              body: `Peringatan: ${todaySchedule.wardenName}, tugas anda bermula dalam 1 jam (6:00 PM).`,
              icon: '/vite.svg' // Fallback icon
            });
          } else {
            // Fallback to simple alert if browser notification blocked
            // alert(`Peringatan: ${todaySchedule.wardenName}, tugas anda bermula dalam 1 jam.`);
          }
          
          // Mark as notified for today
          sessionStorage.setItem(`notified_${todayStr}`, 'true');
        }
      }
    };

    generateAlerts();
    
    // Check time immediately and then every minute
    checkTimeForNotification();
    const interval = setInterval(checkTimeForNotification, 60000); 

    return () => clearInterval(interval);
  }, [schedules]);

  // Calendar Logic Helpers
  const getDaysInMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  const getFirstDayOfMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth(), 1).getDay(); // 0 = Sunday

  const monthNames = [
    "Januari", "Februari", "Mac", "April", "Mei", "Jun",
    "Julai", "Ogos", "September", "Oktober", "November", "Disember"
  ];

  const daysOfWeek = ["Ahad", "Isnin", "Selasa", "Rabu", "Khamis", "Jumaat", "Sabtu"];

  const handlePrev = () => {
    if (viewMode === 'MONTH') {
      setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
    } else {
      const newDate = new Date(currentDate);
      newDate.setDate(newDate.getDate() - 7);
      setCurrentDate(newDate);
    }
  };

  const handleNext = () => {
    if (viewMode === 'MONTH') {
      setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
    } else {
      const newDate = new Date(currentDate);
      newDate.setDate(newDate.getDate() + 7);
      setCurrentDate(newDate);
    }
  };

  const handleDateClick = (dateStr: string) => {
    setSelectedDate(dateStr);
    
    // Check if a warden is already assigned
    const existing = schedules.find(s => s.date === dateStr);
    setSelectedWardenId(existing ? existing.wardenId : '');
    setIsModalOpen(true);
  };

  const handleSaveSchedule = () => {
    if (selectedDate) {
      // Find warden details
      const warden = wardens.find(w => w.id === selectedWardenId);
      const wardenName = warden ? warden.name : '';

      // Remove existing entry for this date if exists
      const filtered = schedules.filter(s => s.date !== selectedDate);

      if (selectedWardenId) {
        setSchedules([...filtered, { date: selectedDate, wardenId: selectedWardenId, wardenName }]);
      } else {
        // If empty selection, just remove the entry (effectively deleting the duty)
        setSchedules(filtered);
      }
      setIsModalOpen(false);
    }
  };

  const getHeaderText = () => {
    if (viewMode === 'MONTH') {
      return `${monthNames[currentDate.getMonth()]} ${currentDate.getFullYear()}`;
    } else {
      const startOfWeek = new Date(currentDate);
      startOfWeek.setDate(currentDate.getDate() - currentDate.getDay());
      const endOfWeek = new Date(startOfWeek);
      endOfWeek.setDate(startOfWeek.getDate() + 6);
      
      const format = (d: Date) => `${d.getDate()} ${monthNames[d.getMonth()].substring(0,3)}`;
      return `${format(startOfWeek)} - ${format(endOfWeek)} ${endOfWeek.getFullYear()}`;
    }
  };

  // Render Calendar Grid Cells
  const renderCells = () => {
    let cells = [];
    const todayStr = new Date().toDateString();

    if (viewMode === 'MONTH') {
      const totalDays = getDaysInMonth(currentDate);
      const startDay = getFirstDayOfMonth(currentDate);
      
      // Blanks for previous month days
      for (let i = 0; i < startDay; i++) {
        cells.push(<div key={`blank-${i}`} className="bg-gray-50/50 border border-gray-100 min-h-[100px]"></div>);
      }

      // Days of the month
      for (let day = 1; day <= totalDays; day++) {
        const dateObj = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
        const dateStr = `${dateObj.getFullYear()}-${String(dateObj.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        cells.push(renderSingleCell(dateObj, dateStr, day, todayStr));
      }
    } else {
      // Week View
      const startOfWeek = new Date(currentDate);
      startOfWeek.setDate(currentDate.getDate() - currentDate.getDay());

      for (let i = 0; i < 7; i++) {
        const dateObj = new Date(startOfWeek);
        dateObj.setDate(startOfWeek.getDate() + i);
        const dateStr = `${dateObj.getFullYear()}-${String(dateObj.getMonth() + 1).padStart(2, '0')}-${String(dateObj.getDate()).padStart(2, '0')}`;
        cells.push(renderSingleCell(dateObj, dateStr, dateObj.getDate(), todayStr));
      }
    }
    return cells;
  };

  const renderSingleCell = (dateObj: Date, dateStr: string, dayNumber: number, todayStr: string) => {
    const schedule = schedules.find(s => s.date === dateStr);
    const isToday = todayStr === dateObj.toDateString();

    return (
      <div 
        key={dateStr} 
        onClick={() => handleDateClick(dateStr)}
        className={`min-h-[100px] border border-gray-200 bg-white p-2 relative hover:bg-blue-50 transition cursor-pointer group
          ${isToday ? 'ring-2 ring-primary ring-inset' : ''}
          ${viewMode === 'WEEK' ? 'min-h-[300px]' : ''}
        `}
      >
        <div className={`text-sm font-semibold mb-2 w-7 h-7 flex items-center justify-center rounded-full 
          ${isToday ? 'bg-primary text-white' : 'text-gray-700 group-hover:bg-blue-200'}
        `}>
          {dayNumber}
        </div>
        
        {schedule ? (
          <div className="bg-blue-100 text-blue-800 text-xs p-2 rounded-md border border-blue-200 break-words font-medium shadow-sm">
             <span className="line-clamp-2">{schedule.wardenName}</span>
          </div>
        ) : (
          <div className="h-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
              <span className="text-xs text-gray-400 border border-dashed border-gray-300 px-2 py-1 rounded">
                  + Tetap
              </span>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="animate-fade-in space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-md p-6 relative">
        <div className="flex flex-col xl:flex-row justify-between items-center gap-4 mb-6">
          <h2 className="text-2xl font-bold text-primary flex items-center gap-2">
            <span className="bg-blue-100 p-2 rounded-lg"><CalendarIcon size={24} /></span> Jadual Bertugas Warden
          </h2>
          
          <div className="flex flex-wrap items-center gap-4 justify-center">
             
             {/* Notification Bell */}
             <div className="relative">
                <button 
                  onClick={() => setShowNotifications(!showNotifications)}
                  className={`p-2 rounded-full transition relative
                    ${showNotifications ? 'bg-blue-100 text-primary' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}
                  `}
                >
                  {activeAlerts.some(a => a.type === 'today') ? <BellRing size={20} className="animate-pulse text-red-500"/> : <Bell size={20} />}
                  
                  {activeAlerts.length > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold w-4 h-4 flex items-center justify-center rounded-full">
                      {activeAlerts.length}
                    </span>
                  )}
                </button>

                {/* Dropdown */}
                {showNotifications && (
                  <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-gray-200 z-50 animate-fade-in overflow-hidden">
                    <div className="p-3 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
                      <h4 className="font-semibold text-gray-700 text-sm">Pemberitahuan Tugas</h4>
                      <button onClick={() => setShowNotifications(false)} className="text-gray-400 hover:text-gray-600"><X size={14}/></button>
                    </div>
                    <div className="max-h-64 overflow-y-auto">
                      {activeAlerts.length > 0 ? (
                        activeAlerts.map((alert, idx) => (
                          <div key={idx} className={`p-4 border-b border-gray-50 hover:bg-gray-50 transition flex items-start gap-3
                            ${alert.type === 'today' ? 'bg-red-50/50' : ''}
                          `}>
                            <div className={`mt-1 p-1.5 rounded-full ${alert.type === 'today' ? 'bg-red-100 text-red-600' : 'bg-blue-100 text-blue-600'}`}>
                              <Clock size={16} />
                            </div>
                            <div>
                              <p className={`text-sm font-medium ${alert.type === 'today' ? 'text-gray-800' : 'text-gray-600'}`}>
                                {alert.message}
                              </p>
                              {alert.type === 'today' && (
                                <p className="text-xs text-red-500 mt-1 font-semibold">Bermula 6:00 PM</p>
                              )}
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="p-8 text-center text-gray-400 text-sm">
                          Tiada pemberitahuan semasa.
                        </div>
                      )}
                    </div>
                  </div>
                )}
             </div>

             {/* View Toggle */}
            <div className="flex bg-gray-100 p-1 rounded-lg">
                <button 
                  onClick={() => setViewMode('MONTH')}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition ${viewMode === 'MONTH' ? 'bg-white text-primary shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                >
                    <LayoutGrid size={16} /> Bulan
                </button>
                <button 
                  onClick={() => setViewMode('WEEK')}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition ${viewMode === 'WEEK' ? 'bg-white text-primary shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                >
                    <CalendarDays size={16} /> Minggu
                </button>
            </div>

            {/* Navigation */}
            <div className="flex items-center gap-2 bg-gray-50 p-1.5 rounded-lg border border-gray-200">
                <button onClick={handlePrev} className="p-1.5 hover:bg-white hover:shadow-sm rounded-full transition text-gray-600">
                <ChevronLeft size={20} />
                </button>
                <div className="text-sm md:text-lg font-semibold text-gray-800 min-w-[150px] text-center select-none">
                {getHeaderText()}
                </div>
                <button onClick={handleNext} className="p-1.5 hover:bg-white hover:shadow-sm rounded-full transition text-gray-600">
                <ChevronRight size={20} />
                </button>
            </div>
          </div>
        </div>

        {/* Calendar Grid */}
        <div className="rounded-lg overflow-hidden border border-gray-200 shadow-sm">
            {/* Days Header */}
            <div className="grid grid-cols-7 bg-primary text-white text-center py-3 font-semibold text-sm uppercase tracking-wide">
                {daysOfWeek.map(day => <div key={day}>{day}</div>)}
            </div>
            
            {/* Days Cells */}
            <div className="grid grid-cols-7">
                {renderCells()}
            </div>
        </div>
      </div>

      {/* Modal for Assigning Warden */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 animate-fade-in">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden">
                <div className="bg-primary px-6 py-4 flex justify-between items-center text-white">
                    <h3 className="font-bold text-lg flex items-center gap-2">
                        <CalendarIcon size={18} /> 
                        Tetapkan Bertugas: <span className="font-normal opacity-90">{selectedDate}</span>
                    </h3>
                    <button onClick={() => setIsModalOpen(false)} className="hover:bg-white/20 p-1 rounded transition">
                        <X size={20} />
                    </button>
                </div>
                
                <div className="p-6 space-y-4">
                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-gray-600 flex items-center gap-2">
                            <User size={16} /> Pilih Warden Bertugas
                        </label>
                        <select 
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none bg-white"
                            value={selectedWardenId}
                            onChange={(e) => setSelectedWardenId(e.target.value)}
                        >
                            <option value="">-- Tiada Tugasan / Cuti --</option>
                            {wardens.map(w => (
                                <option key={w.id} value={w.id}>{w.name}</option>
                            ))}
                        </select>
                        <p className="text-xs text-gray-400">
                            Pilih warden daripada senarai yang didaftarkan.
                        </p>
                    </div>

                    <div className="flex gap-3 pt-4 border-t border-gray-100">
                        <button 
                            onClick={() => setIsModalOpen(false)} 
                            className="flex-1 py-2.5 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 font-medium transition"
                        >
                            Batal
                        </button>
                        <button 
                            onClick={handleSaveSchedule} 
                            className="flex-1 py-2.5 bg-primary text-white rounded-lg hover:bg-blue-700 font-medium shadow-lg shadow-blue-200 transition flex justify-center items-center gap-2"
                        >
                            <Save size={18} /> Simpan Jadual
                        </button>
                    </div>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};

export default WardenScheduleComponent;