import React, { useState, useEffect, useRef } from 'react';
import { WardenReport } from '../types';
import { 
  ClipboardList, Calendar, CheckCircle, AlertTriangle, 
  Camera, Trash2, Printer, Save, ArrowLeft, Plus, Image as ImageIcon,
  QrCode, X, Search, FileText, History, Edit2, Utensils
} from 'lucide-react';
import { Html5QrcodeScanner } from 'html5-qrcode';

interface Props {
  reports: WardenReport[];
  setReports: (reports: WardenReport[]) => void;
  currentUser: string;
}

const WardenReportComponent: React.FC<Props> = ({ reports, setReports, currentUser }) => {
  const [view, setView] = useState<'LIST' | 'FORM'>('LIST');
  const [currentReport, setCurrentReport] = useState<Partial<WardenReport>>({});
  const [searchTerm, setSearchTerm] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // QR Scanner States
  const [isScanning, setIsScanning] = useState(false);
  const [scanTarget, setScanTarget] = useState<'discipline' | 'rollCallMorning' | 'rollCallNight' | null>(null);

  // Helper to format date
  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('ms-MY', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    }).format(date);
  };

  // Filter Logic for History
  const filteredReports = reports.filter(r => 
    r.date.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.preparedBy.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (r.discipline && r.discipline.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (r.overallComment && r.overallComment.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const initNewReport = () => {
    const today = new Date();
    setCurrentReport({
      id: Date.now().toString(),
      date: formatDate(today),
      cleanliness: 'Bersih',
      menuCompliance: 'Patuh',
      recreation: 'Dijalankan',
      prepClass: 'Memuaskan',
      lightOffTime: '22:30',
      discipline: '',
      damageReport: '',
      overallComment: '',
      rollCallMorning: '',
      rollCallNight: '',
      menuBreakfast: '',
      menuLunch: '',
      menuDinner: '',
      menuSupper: '',
      foodComment: '',
      preparedBy: currentUser,
      images: []
    });
    setView('FORM');
  };

  const handleSave = () => {
    if (currentReport.date && currentReport.id) {
      // Remove existing if editing, then add new version
      const filtered = reports.filter(r => r.id !== currentReport.id);
      setReports([currentReport as WardenReport, ...filtered]);
      setView('LIST');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files) as File[];
      const remainingSlots = 3 - (currentReport.images?.length || 0);
      
      if (files.length > remainingSlots) {
        alert(`Anda hanya boleh memuat naik maksimum 3 gambar. Baki slot: ${remainingSlots}`);
        return;
      }

      files.forEach(file => {
        const reader = new FileReader();
        reader.onloadend = () => {
          const base64String = reader.result as string;
          setCurrentReport(prev => ({
            ...prev,
            images: [...(prev.images || []), base64String]
          }));
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const removeImage = (index: number) => {
    setCurrentReport(prev => ({
      ...prev,
      images: prev.images?.filter((_, i) => i !== index)
    }));
  };

  const viewReport = (report: WardenReport) => {
    setCurrentReport(report);
    setView('FORM');
  };

  // --- QR SCANNER LOGIC ---
  
  const startScanning = (target: 'discipline' | 'rollCallMorning' | 'rollCallNight') => {
    setScanTarget(target);
    setIsScanning(true);
  };

  const stopScanning = () => {
    setIsScanning(false);
    setScanTarget(null);
    // Force cleanup of the scanner DOM elements if needed by the library
    const element = document.getElementById('reader');
    if (element) element.innerHTML = '';
  };

  useEffect(() => {
    let scanner: any;
    if (isScanning) {
      // Small delay to ensure modal DOM is ready
      setTimeout(() => {
        scanner = new Html5QrcodeScanner(
          "reader",
          { fps: 10, qrbox: { width: 250, height: 250 } },
          /* verbose= */ false
        );
        
        scanner.render((decodedText: string) => {
          // Success Callback
          handleScanSuccess(decodedText);
          scanner.clear();
          stopScanning();
        }, (errorMessage: any) => {
          // parse error, ignore it.
        });
      }, 100);
    }

    return () => {
      if (scanner) {
        scanner.clear().catch((error: any) => console.error("Failed to clear scanner", error));
      }
    };
  }, [isScanning]);

  const handleScanSuccess = (text: string) => {
    if (!scanTarget) return;

    setCurrentReport(prev => {
      const currentText = prev[scanTarget] || '';
      const separator = currentText.length > 0 ? ', ' : '';
      return {
        ...prev,
        [scanTarget]: `${currentText}${separator}${text}`
      };
    });
  };


  // --- RENDER FORM SECTION HELPER ---
  const SectionHeader = ({ icon: Icon, title }: { icon: any, title: string }) => (
    <div className="flex items-center gap-2 border-b border-gray-200 pb-2 mb-4 mt-6 break-after-avoid">
      <Icon className="text-primary" size={20} />
      <h3 className="font-bold text-gray-700 uppercase text-sm tracking-wide">{title}</h3>
    </div>
  );

  const StatusSelector = ({ 
    label, 
    value, 
    options, 
    onChange 
  }: { 
    label: string, 
    value: string | undefined, 
    options: string[], 
    onChange: (val: any) => void 
  }) => (
    <div className="mb-4 break-inside-avoid">
      <label className="block text-sm font-semibold text-gray-600 mb-2">{label}</label>
      <div className="flex gap-2 print:hidden">
        {options.map(opt => (
          <button
            key={opt}
            onClick={() => onChange(opt)}
            className={`px-4 py-2 rounded-lg text-sm font-medium border transition
              ${value === opt 
                ? 'bg-blue-100 border-primary text-primary' 
                : 'bg-white border-gray-300 text-gray-600 hover:bg-gray-50'
              }`}
          >
            {opt}
          </button>
        ))}
      </div>
      {/* Print View Only */}
      <div className="hidden print:block text-black border border-gray-300 rounded p-2 text-sm font-medium">
        {value}
      </div>
    </div>
  );

  if (view === 'LIST') {
    return (
      <div className="animate-fade-in space-y-6">
        <div className="bg-white rounded-xl shadow-md p-6">
          {/* Header */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
            <h2 className="text-2xl font-bold text-primary flex items-center gap-2">
              <span className="bg-blue-100 p-2 rounded-lg"><ClipboardList size={24} /></span> Pelaporan Warden
            </h2>
            <button 
              onClick={initNewReport}
              className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition shadow-sm"
            >
              <Plus size={18} /> Laporan Baharu
            </button>
          </div>

          {/* Search & History Filter */}
          <div className="bg-blue-50/50 p-4 rounded-xl border border-blue-100 mb-6">
             <div className="flex flex-col md:flex-row items-center gap-4">
                <div className="flex items-center gap-2 text-primary font-semibold min-w-[150px]">
                    <History size={20} /> Sejarah Laporan
                </div>
                <div className="relative flex-1 w-full">
                    <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
                    <input 
                      type="text" 
                      placeholder="Cari tarikh, nama warden, atau isu disiplin..." 
                      className="pl-10 pr-4 py-2 w-full border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-white"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
             </div>
             <p className="text-xs text-gray-500 mt-2 text-right">
                Menunjukkan {filteredReports.length} daripada {reports.length} rekod.
             </p>
          </div>

          {/* History Table */}
          <div className="overflow-x-auto border border-gray-200 rounded-lg shadow-sm">
            <table className="w-full text-left bg-white">
              <thead className="bg-gray-50 text-gray-600 text-sm uppercase font-semibold">
                <tr>
                  <th className="p-4 border-b">Tarikh</th>
                  <th className="p-4 border-b">Warden Bertugas</th>
                  <th className="p-4 border-b">Status Asrama</th>
                  <th className="p-4 border-b">Catatan Disiplin</th>
                  <th className="p-4 border-b text-center">Tindakan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredReports.length > 0 ? (
                  filteredReports.map((r) => (
                    <tr key={r.id} className="hover:bg-blue-50/30 transition cursor-pointer group" onClick={() => viewReport(r)}>
                      <td className="p-4 font-medium text-gray-800 flex items-center gap-2">
                         <Calendar size={16} className="text-gray-400 group-hover:text-primary"/>
                         {r.date}
                      </td>
                      <td className="p-4 text-gray-700">
                         <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs font-bold">
                                {r.preparedBy.charAt(0)}
                            </div>
                            {r.preparedBy}
                         </div>
                      </td>
                      <td className="p-4">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${r.cleanliness === 'Bersih' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                          {r.cleanliness === 'Bersih' ? <CheckCircle size={12}/> : <AlertTriangle size={12}/>}
                          {r.cleanliness}
                        </span>
                      </td>
                      <td className="p-4 text-sm text-gray-500 truncate max-w-[200px]">
                        {r.discipline ? (
                            <span className="text-red-600 font-medium">{r.discipline}</span>
                        ) : (
                            <span className="text-gray-400 italic">- Tiada Isu -</span>
                        )}
                      </td>
                      <td className="p-4 text-center">
                        <button className="text-blue-600 hover:text-blue-800 hover:bg-blue-50 px-3 py-1 rounded-md text-sm font-medium transition">
                            Lihat & Edit
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="p-12 text-center text-gray-400 bg-gray-50/50">
                        <FileText size={48} className="mx-auto mb-2 opacity-20" />
                        <p>Tiada rekod laporan ditemui.</p>
                        {searchTerm && <p className="text-xs mt-1">Cuba kata kunci lain.</p>}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  // Determine if we are editing an existing report or creating a new one
  const isEditingExisting = reports.some(r => r.id === currentReport.id);

  // FORM VIEW
  return (
    <div className="animate-fade-in relative">
      
      {/* QR Scanner Modal */}
      {isScanning && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 animate-fade-in">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden relative">
            <div className="bg-primary px-4 py-3 flex justify-between items-center text-white">
              <h3 className="font-bold flex items-center gap-2">
                <QrCode size={18} /> Imbas Kod QR Murid
              </h3>
              <button onClick={stopScanning} className="hover:bg-white/20 p-1 rounded">
                <X size={20} />
              </button>
            </div>
            <div className="p-4 bg-gray-100">
               <div id="reader" className="w-full rounded-lg overflow-hidden border-2 border-gray-300 bg-black"></div>
               <p className="text-center text-xs text-gray-500 mt-2">Halakan kamera pada Kod QR pelajar.</p>
            </div>
          </div>
        </div>
      )}

      {/* Action Bar (Hidden when printing) */}
      <div className="mb-6 flex justify-between items-center print:hidden">
        <button onClick={() => setView('LIST')} className="flex items-center gap-2 text-gray-600 hover:text-primary transition font-medium">
          <ArrowLeft size={20} /> Kembali ke Sejarah Laporan
        </button>
        <div className="flex gap-3">
          <button onClick={handlePrint} className="flex items-center gap-2 bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 transition">
            <Printer size={18} /> Cetak PDF
          </button>
          
          <button 
            onClick={handleSave} 
            className={`flex items-center gap-2 text-white px-6 py-2 rounded-lg transition shadow-md ${
                isEditingExisting 
                ? 'bg-green-600 hover:bg-green-700' 
                : 'bg-primary hover:bg-blue-700'
            }`}
          >
            {isEditingExisting ? (
                <>
                    <Edit2 size={18} /> Kemaskini Laporan
                </>
            ) : (
                <>
                    <Save size={18} /> Simpan Laporan
                </>
            )}
          </button>
        </div>
      </div>

      {/* Report Form Container */}
      <div className="bg-white rounded-xl shadow-lg p-8 max-w-4xl mx-auto print:shadow-none print:p-0 print:max-w-none">
        
        {/* Report Header */}
        <div className="text-center border-b-2 border-primary pb-6 mb-8">
          <h1 className="text-3xl font-bold text-gray-800 uppercase tracking-wider mb-2">Laporan Harian Warden</h1>
          <p className="text-lg text-primary font-medium">Asrama SK Tatau</p>
          <div className="mt-4 inline-flex items-center gap-2 bg-blue-50 px-4 py-2 rounded-full border border-blue-100 print:bg-transparent print:border-none">
            <Calendar size={18} className="text-primary" />
            <span className="font-bold text-gray-700">{currentReport.date}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 print:block">
          
          {/* Left Column */}
          <div className="print:mb-4">
            <SectionHeader icon={CheckCircle} title="Pemantauan Umum" />
            
            <StatusSelector 
              label="Kebersihan & Kekemasan Asrama"
              value={currentReport.cleanliness}
              options={['Bersih', 'Kurang Memuaskan', 'Tidak Bersih']}
              onChange={(val) => setCurrentReport({...currentReport, cleanliness: val})}
            />

            <StatusSelector 
              label="Kepatuhan Menu Makanan"
              value={currentReport.menuCompliance}
              options={['Patuh', 'Tidak Patuh']}
              onChange={(val) => setCurrentReport({...currentReport, menuCompliance: val})}
            />

            <StatusSelector 
              label="Aktiviti Rekreasi"
              value={currentReport.recreation}
              options={['Dijalankan', 'Tidak Dijalankan']}
              onChange={(val) => setCurrentReport({...currentReport, recreation: val})}
            />

            <StatusSelector 
              label="Persediaan Kelas Malam"
              value={currentReport.prepClass}
              options={['Memuaskan', 'Tidak Memuaskan']}
              onChange={(val) => setCurrentReport({...currentReport, prepClass: val})}
            />

            <div className="mb-4">
              <label className="block text-sm font-semibold text-gray-600 mb-1">Waktu Lampu Padam (Light Off)</label>
              <input 
                type="time" 
                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none print:border-none print:p-0 print:text-black"
                value={currentReport.lightOffTime}
                onChange={(e) => setCurrentReport({...currentReport, lightOffTime: e.target.value})}
              />
            </div>

            {/* FOOD REPORT SECTION - MOVED HERE */}
            <div className="mt-8 border-t border-gray-100 pt-6">
                <SectionHeader icon={Utensils} title="Laporan Dewan Makan" />
                
                {/* Sarapan Pagi */}
                <div className="mb-3 border border-gray-200 rounded-lg p-2.5 bg-gray-50/50 print:bg-transparent print:border-black break-inside-avoid">
                     <label className="text-xs font-bold text-gray-500 uppercase block mb-1">Sarapan Pagi</label>
                     <textarea 
                        className="w-full outline-none text-sm bg-transparent resize-none placeholder-gray-400 text-black"
                        rows={2}
                        placeholder="Menu sarapan..."
                        value={currentReport.menuBreakfast || ''}
                        onChange={(e) => setCurrentReport({...currentReport, menuBreakfast: e.target.value})}
                     />
                </div>

                {/* Makan Tengah Hari */}
                <div className="mb-3 border border-gray-200 rounded-lg p-2.5 bg-gray-50/50 print:bg-transparent print:border-black break-inside-avoid">
                     <label className="text-xs font-bold text-gray-500 uppercase block mb-1">Makan Tengah Hari</label>
                     <textarea 
                        className="w-full outline-none text-sm bg-transparent resize-none placeholder-gray-400 text-black"
                        rows={2}
                        placeholder="Menu tengah hari..."
                        value={currentReport.menuLunch || ''}
                        onChange={(e) => setCurrentReport({...currentReport, menuLunch: e.target.value})}
                     />
                </div>

                {/* Makan Malam */}
                <div className="mb-3 border border-gray-200 rounded-lg p-2.5 bg-gray-50/50 print:bg-transparent print:border-black break-inside-avoid">
                     <label className="text-xs font-bold text-gray-500 uppercase block mb-1">Makan Malam</label>
                     <textarea 
                        className="w-full outline-none text-sm bg-transparent resize-none placeholder-gray-400 text-black"
                        rows={2}
                        placeholder="Menu makan malam..."
                        value={currentReport.menuDinner || ''}
                        onChange={(e) => setCurrentReport({...currentReport, menuDinner: e.target.value})}
                     />
                </div>

                {/* Minum Malam */}
                <div className="mb-3 border border-gray-200 rounded-lg p-2.5 bg-gray-50/50 print:bg-transparent print:border-black break-inside-avoid">
                     <label className="text-xs font-bold text-gray-500 uppercase block mb-1">Minum Malam</label>
                     <textarea 
                        className="w-full outline-none text-sm bg-transparent resize-none placeholder-gray-400 text-black"
                        rows={2}
                        placeholder="Menu minum malam..."
                        value={currentReport.menuSupper || ''}
                        onChange={(e) => setCurrentReport({...currentReport, menuSupper: e.target.value})}
                     />
                </div>

                {/* Ulasan Makanan */}
                <div className="mt-4">
                    <label className="block text-sm font-semibold text-gray-600 mb-1">Ulasan Makanan</label>
                    <textarea 
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none h-20 print:border text-sm print:bg-transparent text-black"
                        placeholder="Ulasan mengenai kualiti, kuantiti, atau kebersihan dewan makan..."
                        value={currentReport.foodComment || ''}
                        onChange={(e) => setCurrentReport({...currentReport, foodComment: e.target.value})}
                    />
                </div>
            </div>
          </div>

          {/* Right Column */}
          <div>
            <SectionHeader icon={AlertTriangle} title="Catatan & Isu" />

            <div className="mb-4 break-inside-avoid">
              <div className="flex justify-between items-center mb-1">
                <label className="block text-sm font-semibold text-gray-600">Masalah Disiplin Murid</label>
                <button 
                  onClick={() => startScanning('discipline')}
                  className="text-xs flex items-center gap-1 bg-gray-100 hover:bg-gray-200 text-gray-700 px-2 py-1 rounded print:hidden"
                >
                  <QrCode size={12} /> Scan QR
                </button>
              </div>
              <textarea 
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none h-24 print:border text-sm print:bg-gray-50"
                placeholder="Catatkan nama murid dan jenis kesalahan..."
                value={currentReport.discipline}
                onChange={(e) => setCurrentReport({...currentReport, discipline: e.target.value})}
              />
            </div>

            <div className="mb-4 break-inside-avoid">
              <label className="block text-sm font-semibold text-gray-600 mb-1">Laporan Kerosakan</label>
              <textarea 
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none h-24 print:border text-sm print:bg-gray-50"
                placeholder="Cth: Paip sinki tandas lelaki bocor..."
                value={currentReport.damageReport}
                onChange={(e) => setCurrentReport({...currentReport, damageReport: e.target.value})}
              />
            </div>
          </div>
        </div>

        {/* Full Width Sections */}
        <div className="mt-4 print:mt-2">
            <SectionHeader icon={ClipboardList} title="Kehadiran (Roll Call)" />
            <div className="grid grid-cols-2 gap-4">
                <div className="border border-gray-200 rounded-lg p-3 print:border-black relative">
                    <div className="flex justify-between items-center mb-2">
                        <label className="text-xs font-bold text-gray-500 uppercase block">Pagi (6:00 AM)</label>
                        <button 
                          onClick={() => startScanning('rollCallMorning')}
                          className="text-xs flex items-center gap-1 bg-blue-50 hover:bg-blue-100 text-blue-700 px-2 py-1 rounded print:hidden"
                        >
                          <QrCode size={12} />
                        </button>
                    </div>
                    <textarea 
                        className="w-full outline-none text-sm resize-none print:bg-transparent"
                        rows={3}
                        placeholder="Scan atau tulis kehadiran pagi..."
                        value={currentReport.rollCallMorning}
                        onChange={(e) => setCurrentReport({...currentReport, rollCallMorning: e.target.value})}
                    />
                </div>
                <div className="border border-gray-200 rounded-lg p-3 print:border-black relative">
                    <div className="flex justify-between items-center mb-2">
                        <label className="text-xs font-bold text-gray-500 uppercase block">Malam (9:00 PM)</label>
                        <button 
                          onClick={() => startScanning('rollCallNight')}
                          className="text-xs flex items-center gap-1 bg-blue-50 hover:bg-blue-100 text-blue-700 px-2 py-1 rounded print:hidden"
                        >
                          <QrCode size={12} />
                        </button>
                    </div>
                    <textarea 
                        className="w-full outline-none text-sm resize-none print:bg-transparent"
                        rows={3}
                        placeholder="Scan atau tulis kehadiran malam..."
                        value={currentReport.rollCallNight}
                        onChange={(e) => setCurrentReport({...currentReport, rollCallNight: e.target.value})}
                    />
                </div>
            </div>
        </div>

        <div className="mt-6 mb-8 break-inside-avoid">
            <label className="block text-sm font-bold text-gray-700 uppercase mb-2">Ulasan Keseluruhan Warden</label>
            <textarea 
                className="w-full p-4 border border-blue-200 bg-blue-50/50 rounded-lg focus:ring-2 focus:ring-primary outline-none min-h-[100px] print:border print:bg-white"
                placeholder="Ulasan umum mengenai pemantauan hari ini..."
                value={currentReport.overallComment}
                onChange={(e) => setCurrentReport({...currentReport, overallComment: e.target.value})}
            />
        </div>

        {/* Image Upload Section */}
        <div className="mt-6 mb-8 break-inside-avoid">
            <SectionHeader icon={ImageIcon} title="Lampiran Gambar (Max 3)" />
            
            {/* Upload Area */}
            <div className="print:hidden mb-6">
                {(currentReport.images?.length || 0) < 3 ? (
                    <div 
                        onClick={() => fileInputRef.current?.click()}
                        className="w-full border-2 border-dashed border-gray-300 rounded-xl flex flex-col items-center justify-center p-8 cursor-pointer hover:bg-blue-50 hover:border-primary transition group"
                    >
                        <input 
                            type="file" 
                            ref={fileInputRef} 
                            className="hidden" 
                            accept="image/*" 
                            multiple
                            onChange={handleImageUpload}
                        />
                        <div className="bg-gray-100 p-4 rounded-full mb-3 group-hover:bg-blue-200 transition">
                             <Camera size={28} className="text-gray-500 group-hover:text-primary" />
                        </div>
                        <span className="text-sm font-semibold text-gray-700 group-hover:text-primary">Klik untuk Muat Naik Gambar</span>
                        <span className="text-xs text-gray-400 mt-1">Format disokong: JPG, PNG. Maksimum 3 keping.</span>
                    </div>
                ) : (
                    <div className="bg-amber-50 border border-amber-200 text-amber-800 px-4 py-3 rounded-lg text-sm flex items-center justify-center gap-2">
                        <AlertTriangle size={16} /> 
                        <span className="font-medium">Had maksimum 3 gambar telah dicapai.</span>
                    </div>
                )}
            </div>

            {/* Previews Grid (Displayed Below) */}
            {currentReport.images && currentReport.images.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                    {currentReport.images.map((img, idx) => (
                        <div key={idx} className="relative group rounded-xl overflow-hidden border border-gray-200 shadow-sm bg-gray-50">
                            {/* Image Container with Aspect Ratio */}
                            <div className="aspect-[4/3] w-full relative">
                                <img src={img} alt={`Lampiran ${idx + 1}`} className="w-full h-full object-cover" />
                            </div>
                            
                            {/* Overlay Controls */}
                            <div className="absolute top-2 right-2 print:hidden">
                                <button 
                                    onClick={() => removeImage(idx)}
                                    className="bg-white/90 text-red-500 hover:text-red-600 hover:bg-white p-2 rounded-full shadow-md transition-all duration-200 opacity-0 group-hover:opacity-100 transform translate-y-[-10px] group-hover:translate-y-0"
                                    title="Padam Gambar"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                            
                            {/* Caption/Label */}
                            <div className="bg-white p-3 border-t border-gray-100 flex justify-between items-center">
                                <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Lampiran #{idx + 1}</span>
                                <span className="text-[10px] text-gray-400">Imej Laporan</span>
                            </div>
                        </div>
                    ))}
                </div>
            )}
            
            {/* Fallback text if empty */}
            {(!currentReport.images || currentReport.images.length === 0) && (
                <div className="text-center text-gray-400 text-sm italic py-4 print:hidden">
                    Tiada gambar dilampirkan.
                </div>
            )}
        </div>

        {/* Footer Signature */}
        <div className="mt-12 pt-8 border-t border-gray-200 flex justify-end break-inside-avoid">
            <div className="text-center w-64">
                <p className="mb-16 border-b border-black border-dashed"></p>
                <p className="font-bold text-gray-800">{currentReport.preparedBy}</p>
                <p className="text-sm text-gray-500">Warden Bertugas</p>
            </div>
        </div>

      </div>
    </div>
  );
};

export default WardenReportComponent;