import React, { useState, useEffect, useRef } from 'react';
import StudentList from './components/StudentList';
import WardenList from './components/WardenList';
import Auth from './components/Auth';
import Demographics from './components/Demographics';
import HealthRecords from './components/HealthRecords';
import WardenScheduleComponent from './components/WardenSchedule';
import Rules from './components/Rules';
import WardenReportComponent from './components/WardenReport';
import ManagementOrganization from './components/ManagementOrganization';
import OtherInfo from './components/OtherInfo';
import Chatbot from './components/Chatbot';
import { User, ViewState, Student, Warden, HealthRecord, WardenSchedule, Rule, WardenReport } from './types';
import { 
  Users, BarChart2, Shield, Calendar, Activity, 
  ClipboardList, BookOpen, LogOut, UserCircle, Network, Settings, RefreshCcw, Check, X, Upload, Info, MessageSquare
} from 'lucide-react';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [currentView, setCurrentView] = useState<ViewState>('STUDENTS');
  // Default to false (Hide state) for hide-and-seek behavior
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Theme & Logo Settings State
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [theme, setTheme] = useState({ primary: '#1E88E5', secondary: '#F5F9FF' });
  const [logo, setLogo] = useState<string | null>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);

  // Mock Data States for Students
  const [students, setStudents] = useState<Student[]>([
    { id: '1', name: 'Ahmad Albab', gender: 'Lelaki', class: '6 Arif', race: 'Melayu' },
    { id: '2', name: 'Chong Wei', gender: 'Lelaki', class: '5 Bestari', race: 'Cina' },
    { id: '3', name: 'Siti Aminah', gender: 'Perempuan', class: '6 Arif', race: 'Melayu' },
    { id: '4', name: 'Mutu Samy', gender: 'Lelaki', class: '4 Cerdik', race: 'India' },
    { id: '5', name: 'Jessica James', gender: 'Perempuan', class: '5 Bestari', race: 'Dayak' },
  ]);

  // Warden Data with LocalStorage Persistence
  const [wardens, setWardens] = useState<Warden[]>(() => {
    const saved = localStorage.getItem('asrama_wardens');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Failed to parse wardens from local storage", e);
        return [];
      }
    }
    // Default initial data if nothing in storage
    return [
      { id: '1', name: 'Cikgu Ahmad', phone: '019-1234567', notes: 'Ketua Warden' },
      { id: '2', name: 'Ustaz Hafiz', phone: '013-9876543', notes: 'Warden Blok Putra' }
    ];
  });

  // Health Data State
  const [healthRecords, setHealthRecords] = useState<HealthRecord[]>([
    { id: '1', studentName: 'Ahmad Albab', illness: 'Asma', action: 'Inhaler perlu dibawa sentiasa' },
    { id: '2', studentName: 'Chong Wei', illness: 'Alahan Seafood', action: 'Pantau menu makanan' },
  ]);

  // Schedule Data State
  const [schedules, setSchedules] = useState<WardenSchedule[]>(() => {
    const saved = localStorage.getItem('asrama_schedules');
    return saved ? JSON.parse(saved) : [];
  });

  // Rules Data State
  const [rules, setRules] = useState<Rule[]>(() => {
    const saved = localStorage.getItem('asrama_rules');
    return saved ? JSON.parse(saved) : [
      { id: '1', text: 'Hadir tepat pada masa.' },
      { id: '2', text: 'Menjaga kebersihan diri dan bilik.' },
      { id: '3', text: 'Menghormati guru dan rakan.' },
      { id: '4', text: 'Mengikuti jadual lampu tutup.' },
    ];
  });

  // Report Data State
  const [reports, setReports] = useState<WardenReport[]>(() => {
    const saved = localStorage.getItem('asrama_reports');
    return saved ? JSON.parse(saved) : [];
  });

  // Persistence Effects
  useEffect(() => {
    localStorage.setItem('asrama_wardens', JSON.stringify(wardens));
  }, [wardens]);

  useEffect(() => {
    localStorage.setItem('asrama_schedules', JSON.stringify(schedules));
  }, [schedules]);

  useEffect(() => {
    localStorage.setItem('asrama_rules', JSON.stringify(rules));
  }, [rules]);

  useEffect(() => {
    localStorage.setItem('asrama_reports', JSON.stringify(reports));
  }, [reports]);

  // Theme & Logo Persistence & Application
  useEffect(() => {
    const savedTheme = localStorage.getItem('asrama_theme_config');
    if (savedTheme) {
        try {
            const parsed = JSON.parse(savedTheme);
            setTheme(parsed);
            updateCssVars(parsed);
        } catch(e) { console.error("Theme parse error", e)}
    }

    const savedLogo = localStorage.getItem('asrama_logo');
    if (savedLogo) {
        setLogo(savedLogo);
    }
  }, []);

  const updateCssVars = (t: {primary: string, secondary: string}) => {
    document.documentElement.style.setProperty('--color-primary', t.primary);
    document.documentElement.style.setProperty('--color-secondary', t.secondary);
  };

  const handleSaveTheme = () => {
    localStorage.setItem('asrama_theme_config', JSON.stringify(theme));
    updateCssVars(theme);
    setIsSettingsOpen(false);
  };

  const handleResetTheme = () => {
    const defaults = { primary: '#1E88E5', secondary: '#F5F9FF' };
    setTheme(defaults);
    updateCssVars(defaults); 
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        setLogo(base64);
        localStorage.setItem('asrama_logo', base64);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveLogo = () => {
    setLogo(null);
    localStorage.removeItem('asrama_logo');
    if (logoInputRef.current) logoInputRef.current.value = '';
  };

  useEffect(() => {
    // Check for existing session
    const session = sessionStorage.getItem('asrama_session');
    if (session) {
      setUser(JSON.parse(session));
    }
  }, []);

  const handleLogin = (loggedInUser: User) => {
    setUser(loggedInUser);
    sessionStorage.setItem('asrama_session', JSON.stringify(loggedInUser));
  };

  const handleLogout = () => {
    setUser(null);
    sessionStorage.removeItem('asrama_session');
    setCurrentView('STUDENTS');
  };

  const navItems = [
    { id: 'STUDENTS', label: 'Senarai Murid', icon: Users },
    { id: 'DEMOGRAPHICS', label: 'Demografi', icon: BarChart2 },
    { id: 'MANAGEMENT', label: 'Pengurusan Asrama', icon: Network },
    { id: 'WARDENS', label: 'Senarai Warden', icon: Shield },
    { id: 'SCHEDULE', label: 'Jadual Bertugas', icon: Calendar },
    { id: 'HEALTH', label: 'Kesihatan', icon: Activity },
    { id: 'REPORT', label: 'Pelaporan', icon: ClipboardList },
    { id: 'CHAT', label: 'Pembantu AI', icon: MessageSquare },
    { id: 'RULES', label: 'Peraturan', icon: BookOpen },
    { id: 'OTHERS', label: 'Maklumat Lain', icon: Info },
  ];

  if (!user) {
    return <Auth onLogin={handleLogin} logoUrl={logo} />;
  }

  // Permission check helper
  const canEdit = user.role === 'admin';

  return (
    <div className="flex min-h-screen bg-secondary transition-colors duration-300">
      {/* Sidebar Navigation - Hide and Seek Logic */}
      <aside 
        className={`${isSidebarOpen ? 'w-64' : 'w-20'} bg-white shadow-xl transition-all duration-300 ease-in-out fixed h-full z-20 flex flex-col print:hidden overflow-hidden group`}
        onMouseEnter={() => setIsSidebarOpen(true)}
        onMouseLeave={() => setIsSidebarOpen(false)}
      >
        {/* Sidebar Header with Logo */}
        <div className="h-24 flex items-center justify-center border-b border-gray-100 relative overflow-hidden transition-all bg-white">
            <div className={`flex items-center gap-3 transition-all duration-300 ${isSidebarOpen ? 'px-4 w-full' : 'justify-center'}`}>
                {/* Logo Area */}
                <div className={`relative flex-shrink-0 transition-all duration-300 flex items-center justify-center ${isSidebarOpen ? 'w-10 h-10' : 'w-12 h-12'}`}>
                    {logo ? (
                        <img 
                            src={logo} 
                            alt="Logo" 
                            className="w-full h-full object-contain drop-shadow-sm" 
                        />
                    ) : (
                        <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center text-primary">
                            <Shield size={24} />
                        </div>
                    )}
                </div>
                
                {/* Text - Only visible when open */}
                <div className={`flex flex-col transition-all duration-300 origin-left overflow-hidden whitespace-nowrap ${isSidebarOpen ? 'opacity-100 scale-100 w-auto' : 'opacity-0 scale-0 w-0'}`}>
                    <h1 className="font-bold text-primary text-sm leading-tight tracking-wide">ASRAMA <br/> SK TATAU</h1>
                </div>
            </div>
        </div>

        <div className="flex-1 py-6 overflow-y-auto overflow-x-hidden">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setCurrentView(item.id as ViewState)}
              className={`w-full flex items-center px-6 py-3 mb-1 transition-all duration-200 relative
                ${currentView === item.id 
                  ? 'text-primary bg-blue-50 border-r-4 border-primary' 
                  : 'text-gray-500 hover:bg-gray-50 hover:text-primary'
                }`}
            >
              <div className={`transition-all duration-300 flex-shrink-0 ${isSidebarOpen ? 'mr-3' : 'mx-auto'}`}>
                 <item.icon size={20} />
              </div>
              
              <span className={`font-medium whitespace-nowrap transition-all duration-300 origin-left
                  ${isSidebarOpen ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-4 absolute'}
              `}>
                {item.label}
              </span>
            </button>
          ))}
        </div>

        {/* User Profile & Actions */}
        <div className="p-4 border-t border-gray-100 bg-gray-50">
          <div className={`flex flex-col gap-3 transition-all duration-300`}>
             
             {/* Profile Info */}
             <div className={`flex items-center gap-2 overflow-hidden transition-all duration-300 ${isSidebarOpen ? 'opacity-100' : 'opacity-0 h-0 hidden'}`}>
                <div className="bg-blue-200 p-2 rounded-full text-blue-700 flex-shrink-0">
                    <UserCircle size={20} />
                </div>
                <div className="text-xs whitespace-nowrap">
                  <p className="font-bold text-gray-800 truncate max-w-[140px]">{user.name}</p>
                  <p className="text-gray-500 capitalize">{user.role}</p>
                </div>
              </div>

              {/* Action Buttons Row */}
              <div className={`flex items-center ${isSidebarOpen ? 'justify-between' : 'justify-center flex-col gap-4'}`}>
                {/* Settings Button (Admin Only) */}
                {user.role === 'admin' && (
                  <button 
                    onClick={() => setIsSettingsOpen(true)}
                    className="text-gray-500 hover:text-primary hover:bg-blue-50 p-2 rounded-lg transition-all"
                    title="Tetapan"
                  >
                    <Settings size={20} />
                  </button>
                )}

                {/* Logout Button */}
                <button 
                  onClick={handleLogout} 
                  className="text-red-500 hover:bg-red-50 p-2 rounded-lg transition-all"
                  title="Log Keluar"
                >
                  <LogOut size={20} />
                </button>
              </div>

          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className={`flex-1 transition-all duration-300 ease-in-out ${isSidebarOpen ? 'ml-64' : 'ml-20'} p-8 print:ml-0 print:p-0`}>
        {/* Header - Hidden on Print */}
        <header className="flex justify-between items-center mb-8 print:hidden">
            <div>
                <h2 className="text-2xl font-bold text-gray-800">
                    {navItems.find(n => n.id === currentView)?.label}
                </h2>
                <p className="text-sm text-gray-500">Selamat datang, {user.name}</p>
            </div>
            <div className="bg-white px-4 py-2 rounded-lg shadow-sm text-sm font-medium text-primary">
                {new Date().toLocaleDateString('ms-MY', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </div>
        </header>

        {/* Content Render Logic */}
        <div className="min-h-[500px]">
          {currentView === 'STUDENTS' && (
            <StudentList students={students} setStudents={setStudents} />
          )}

          {currentView === 'DEMOGRAPHICS' && (
            <Demographics students={students} />
          )}

          {currentView === 'MANAGEMENT' && (
            <ManagementOrganization />
          )}

          {currentView === 'WARDENS' && (
            <WardenList wardens={wardens} setWardens={setWardens} userRole={user.role} />
          )}

          {currentView === 'SCHEDULE' && (
            <WardenScheduleComponent wardens={wardens} schedules={schedules} setSchedules={setSchedules} />
          )}

          {currentView === 'HEALTH' && (
            <HealthRecords records={healthRecords} setRecords={setHealthRecords} />
          )}

          {currentView === 'RULES' && (
            <Rules rules={rules} setRules={setRules} />
          )}
          
          {currentView === 'CHAT' && (
            <Chatbot />
          )}

          {currentView === 'OTHERS' && (
            <OtherInfo />
          )}
          
          {currentView === 'REPORT' && (
            <WardenReportComponent reports={reports} setReports={setReports} currentUser={user.name} />
          )}
        </div>

        <footer className="mt-12 text-center text-gray-400 text-sm print:hidden">
          &copy; Asrama SK Tatau. Hak Cipta Terpelihara.
        </footer>
      </main>

      {/* Settings Modal */}
      {isSettingsOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 animate-fade-in backdrop-blur-sm">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm overflow-hidden">
                <div className="bg-primary px-6 py-4 flex justify-between items-center text-white">
                    <h3 className="font-bold text-lg flex items-center gap-2">
                        <Settings size={18} /> 
                        Tetapan Sistem
                    </h3>
                    <button onClick={() => setIsSettingsOpen(false)} className="hover:bg-white/20 p-1 rounded transition">
                        <X size={20} />
                    </button>
                </div>
                
                <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
                    
                    {/* Theme Colors Section */}
                    <div>
                        <h4 className="text-sm font-bold text-gray-800 uppercase mb-3 border-b pb-1">Warna Tema</h4>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-xs font-semibold text-gray-500 mb-1">Warna Utama</label>
                                <div className="flex items-center gap-3">
                                    <input 
                                        type="color" 
                                        value={theme.primary}
                                        onChange={(e) => {
                                            setTheme({...theme, primary: e.target.value});
                                            updateCssVars({...theme, primary: e.target.value});
                                        }}
                                        className="h-8 w-12 p-0.5 rounded cursor-pointer border border-gray-200"
                                    />
                                    <input 
                                        type="text" 
                                        value={theme.primary}
                                        onChange={(e) => setTheme({...theme, primary: e.target.value})}
                                        className="flex-1 p-1.5 border border-gray-300 rounded text-xs uppercase font-mono"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-gray-500 mb-1">Warna Latar</label>
                                <div className="flex items-center gap-3">
                                    <input 
                                        type="color" 
                                        value={theme.secondary}
                                        onChange={(e) => {
                                            setTheme({...theme, secondary: e.target.value});
                                            updateCssVars({...theme, secondary: e.target.value});
                                        }}
                                        className="h-8 w-12 p-0.5 rounded cursor-pointer border border-gray-200"
                                    />
                                    <input 
                                        type="text" 
                                        value={theme.secondary}
                                        onChange={(e) => setTheme({...theme, secondary: e.target.value})}
                                        className="flex-1 p-1.5 border border-gray-300 rounded text-xs uppercase font-mono"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Logo Section */}
                    <div>
                        <h4 className="text-sm font-bold text-gray-800 uppercase mb-3 border-b pb-1">Logo Sekolah</h4>
                        <div className="flex gap-4 items-center">
                             <div className="w-20 h-20 border border-gray-200 rounded-lg flex items-center justify-center bg-gray-50 overflow-hidden shrink-0">
                                {logo ? (
                                    <img src={logo} alt="Logo Preview" className="w-full h-full object-contain" />
                                ) : (
                                    <span className="text-xs text-gray-400 text-center px-1">Tiada Logo</span>
                                )}
                             </div>
                             <div className="flex-1">
                                 <input 
                                    type="file" 
                                    ref={logoInputRef}
                                    accept="image/*" 
                                    onChange={handleLogoUpload} 
                                    className="hidden"
                                 />
                                 <button 
                                    onClick={() => logoInputRef.current?.click()}
                                    className="w-full mb-2 flex items-center justify-center gap-2 bg-blue-50 text-blue-700 py-2 rounded-lg text-xs font-semibold hover:bg-blue-100 transition"
                                 >
                                    <Upload size={14} /> Muat Naik Logo
                                 </button>
                                 {logo && (
                                     <button 
                                        onClick={handleRemoveLogo}
                                        className="w-full text-red-500 text-xs hover:underline"
                                     >
                                        Padam Logo
                                     </button>
                                 )}
                             </div>
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-3 pt-4 border-t border-gray-100">
                        <button 
                            onClick={handleResetTheme} 
                            className="flex items-center justify-center gap-2 px-4 py-2 border border-gray-300 text-gray-600 rounded-lg hover:bg-gray-50 text-sm font-medium transition"
                        >
                            <RefreshCcw size={16} /> Reset
                        </button>
                        <button 
                            onClick={handleSaveTheme} 
                            className="flex-1 flex items-center justify-center gap-2 bg-primary text-white rounded-lg hover:brightness-90 font-medium shadow-md transition"
                        >
                            <Check size={18} /> Simpan
                        </button>
                    </div>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};

export default App;