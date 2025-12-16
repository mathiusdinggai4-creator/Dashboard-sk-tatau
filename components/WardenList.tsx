import React, { useState, useMemo, useEffect } from 'react';
import { Warden, UserRole } from '../types';
import { 
  Plus, Trash2, Edit2, Save, X, Phone, FileText, 
  Search, ArrowUpDown, ArrowUp, ArrowDown, Cloud, Clock, Printer 
} from 'lucide-react';

interface Props {
  wardens: Warden[];
  setWardens: (wardens: Warden[]) => void;
  userRole: UserRole;
}

type SortKey = 'name' | 'phone';
type SortDirection = 'asc' | 'desc';

const WardenList: React.FC<Props> = ({ wardens, setWardens, userRole }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [newWarden, setNewWarden] = useState<Partial<Warden>>({});
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<Warden>>({});
  const [lastAutoSave, setLastAutoSave] = useState<Date | null>(null);
  
  // Sorting & Search State
  const [search, setSearch] = useState('');
  const [sortConfig, setSortConfig] = useState<{ key: SortKey; direction: SortDirection }>({
    key: 'name',
    direction: 'asc',
  });

  const canEdit = userRole === 'admin';

  // --- AUTOSAVE LOGIC ---

  // 1. Restore Draft on Mount
  useEffect(() => {
    const savedDraft = localStorage.getItem('asrama_warden_draft');
    if (savedDraft) {
      try {
        const { isAdding: savedIsAdding, newWarden: savedNew, editingId: savedId, editForm: savedForm } = JSON.parse(savedDraft);
        
        // Only prompt if there is actual data to restore
        if ((savedIsAdding && (savedNew.name || savedNew.phone)) || (savedId && savedForm)) {
           if (window.confirm("Terdapat sesi menyunting warden yang tidak disimpan (Autosave). Adakah anda ingin memulihkannya?")) {
              setIsAdding(savedIsAdding);
              setNewWarden(savedNew || {});
              setEditingId(savedId);
              setEditForm(savedForm || {});
              setLastAutoSave(new Date());
           } else {
              localStorage.removeItem('asrama_warden_draft');
           }
        }
      } catch (e) {
        console.error("Error parsing autosave draft", e);
      }
    }
  }, []);

  // 2. Autosave Interval (Every 30 Seconds)
  useEffect(() => {
    const interval = setInterval(() => {
      // Only save if user is actively adding or editing
      if (isAdding || editingId) {
        const draftData = {
          isAdding,
          newWarden,
          editingId,
          editForm,
          timestamp: new Date().getTime()
        };
        localStorage.setItem('asrama_warden_draft', JSON.stringify(draftData));
        setLastAutoSave(new Date());
      }
    }, 30000); // 30000ms = 30 seconds

    return () => clearInterval(interval);
  }, [isAdding, newWarden, editingId, editForm]);

  // Helper to clear draft after successful save or cancel
  const clearDraft = () => {
    localStorage.removeItem('asrama_warden_draft');
    setLastAutoSave(null);
  };

  // --- END AUTOSAVE LOGIC ---

  // Sort Handler
  const handleSort = (key: SortKey) => {
    let direction: SortDirection = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  // Process Data (Search + Sort)
  const processedWardens = useMemo(() => {
    let data = [...wardens];

    // 1. Filter
    if (search) {
      const lowerSearch = search.toLowerCase();
      data = data.filter(w => 
        w.name.toLowerCase().includes(lowerSearch) || 
        w.phone.includes(lowerSearch) ||
        w.notes?.toLowerCase().includes(lowerSearch)
      );
    }

    // 2. Sort
    data.sort((a, b) => {
      const aValue = a[sortConfig.key].toLowerCase();
      const bValue = b[sortConfig.key].toLowerCase();
      
      if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });

    return data;
  }, [wardens, search, sortConfig]);

  // CRUD Handlers
  const handleAdd = () => {
    if (newWarden.name && newWarden.phone) {
      const warden: Warden = {
        id: Date.now().toString(),
        name: newWarden.name!,
        phone: newWarden.phone!,
        notes: newWarden.notes || '',
      };
      setWardens([...wardens, warden]);
      setNewWarden({});
      setIsAdding(false);
      clearDraft(); // Clear autosave on success
    }
  };

  const handleCancelAdd = () => {
    setIsAdding(false);
    setNewWarden({});
    clearDraft();
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Adakah anda pasti ingin memadam warden ini?')) {
      setWardens(wardens.filter(w => w.id !== id));
      // If we were editing the deleted item, clear state
      if (editingId === id) {
        setEditingId(null);
        setEditForm({});
        clearDraft();
      }
    }
  };

  const startEdit = (warden: Warden) => {
    setEditingId(warden.id);
    setEditForm(warden);
    // Note: We don't clear draft here, we let the interval pick it up
  };

  const saveEdit = () => {
    if (editingId && editForm.name && editForm.phone) {
      setWardens(wardens.map(w => w.id === editingId ? { ...w, ...editForm } as Warden : w));
      setEditingId(null);
      setEditForm({});
      clearDraft(); // Clear autosave on success
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditForm({});
    clearDraft();
  };

  // Print Handler
  const handlePrint = () => {
    const originalTitle = document.title;
    const dateStr = new Date().toISOString().split('T')[0];
    // Change title temporarily to filename for PDF saving
    document.title = `Senarai_Warden_SK_Tatau_${dateStr}`;
    window.print();
    // Restore title
    setTimeout(() => {
      document.title = originalTitle;
    }, 1000);
  };

  // Helper for Sort Icon
  const getSortIcon = (key: SortKey) => {
    if (sortConfig.key !== key) return <ArrowUpDown size={14} className="text-gray-400" />;
    return sortConfig.direction === 'asc' 
      ? <ArrowUp size={14} className="text-primary" /> 
      : <ArrowDown size={14} className="text-primary" />;
  };

  return (
    <div className="bg-white rounded-xl shadow-md p-6 animate-fade-in print:p-0 print:shadow-none print:border-none">
      
      {/* Print Only Header (Visible only when printing) */}
      <div className="hidden print:block mb-6 text-center border-b-2 border-black pb-4">
          <h1 className="text-3xl font-bold text-black uppercase mb-1 tracking-wide">ASRAMA SK TATAU</h1>
          <h2 className="text-xl font-semibold text-black mb-2">SENARAI WARDEN ASRAMA</h2>
          <p className="text-gray-600 text-sm italic">Dijana pada: {new Date().toLocaleDateString('ms-MY', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
      </div>

      {/* Screen Header Section (Hidden when printing) */}
      <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4 print:hidden">
        <h2 className="text-2xl font-bold text-primary flex items-center gap-2">
          <span className="bg-blue-100 p-2 rounded-lg">👮</span> Senarai Warden
        </h2>
        
        <div className="flex gap-2 w-full md:w-auto items-center">
          
          {/* Autosave Indicator */}
          {lastAutoSave && (isAdding || editingId) && (
             <div className="hidden lg:flex items-center gap-1 text-xs text-green-600 bg-green-50 px-2 py-1 rounded-md mr-2 animate-pulse">
                <Cloud size={12} />
                <span>Disimpan auto: {lastAutoSave.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
             </div>
          )}

          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
            <input 
              type="text" 
              placeholder="Cari nama atau no. telefon..." 
              className="pl-10 pr-4 py-2 w-full border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {/* Export PDF Button */}
          <button 
            onClick={handlePrint}
            className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition shadow-sm whitespace-nowrap"
            title="Cetak atau Simpan sebagai PDF"
          >
            <Printer size={18} /> <span className="hidden sm:inline">Eksport PDF</span>
          </button>

          {canEdit && (
            <button 
              onClick={() => setIsAdding(true)} 
              className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition shadow-sm whitespace-nowrap"
            >
              <Plus size={18} /> <span className="hidden sm:inline">Tambah</span>
            </button>
          )}
        </div>
      </div>

      {/* Add Form (Hidden when printing) */}
      {isAdding && (
        <div className="mb-6 p-5 bg-blue-50 rounded-xl border border-blue-100 animate-fade-in shadow-inner relative print:hidden">
          <div className="flex justify-between items-start mb-4">
              <h3 className="font-semibold text-primary flex items-center gap-2">
                <Plus size={18} /> Tambah Warden Baharu
              </h3>
              {lastAutoSave && (
                <span className="text-[10px] text-gray-400 flex items-center gap-1">
                    <Clock size={10} /> Auto-save aktif (30s)
                </span>
              )}
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-500 uppercase">Nama Penuh</label>
                <input 
                className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none bg-black text-white placeholder-gray-400"
                value={newWarden.name || ''}
                onChange={e => setNewWarden({...newWarden, name: e.target.value})}
                placeholder="Cth: Cikgu Ali"
                />
            </div>
            <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-500 uppercase">No. Telefon</label>
                <input 
                className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none bg-black text-white placeholder-gray-400"
                value={newWarden.phone || ''}
                onChange={e => setNewWarden({...newWarden, phone: e.target.value})}
                placeholder="Cth: 012-3456789"
                />
            </div>
            <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-500 uppercase">Nota / Jawatan</label>
                <input 
                className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none bg-black text-white placeholder-gray-400"
                value={newWarden.notes || ''}
                onChange={e => setNewWarden({...newWarden, notes: e.target.value})}
                placeholder="Cth: Ketua Warden"
                />
            </div>
          </div>
          <div className="flex gap-3 mt-4 justify-end">
              <button onClick={handleCancelAdd} className="px-4 py-2 text-gray-600 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 font-medium">Batal</button>
              <button onClick={handleAdd} className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-blue-700 font-medium shadow-sm">Simpan Maklumat</button>
          </div>
        </div>
      )}

      {/* Table Section */}
      <div className="overflow-x-auto rounded-lg border border-gray-200 print:border-black print:overflow-visible">
        <table className="w-full text-left border-collapse bg-white print:text-sm print:w-full">
          <thead>
            <tr className="bg-gray-50 text-gray-600 text-sm uppercase tracking-wider border-b border-gray-200 print:bg-transparent print:text-black print:border-black">
              <th className="p-4 font-semibold w-12 text-center border-r border-gray-100 print:border-black">#</th>
              <th 
                className="p-4 font-semibold cursor-pointer hover:bg-gray-100 transition group select-none border-r border-gray-100 print:border-black"
                onClick={() => handleSort('name')}
              >
                <div className="flex items-center gap-2">
                  Nama Warden {getSortIcon('name')}
                </div>
              </th>
              <th 
                className="p-4 font-semibold cursor-pointer hover:bg-gray-100 transition group select-none w-1/4 border-r border-gray-100 print:border-black"
                onClick={() => handleSort('phone')}
              >
                <div className="flex items-center gap-2">
                  No. Telefon {getSortIcon('phone')}
                </div>
              </th>
              <th className="p-4 font-semibold w-1/3 print:border-black">Nota / Catatan</th>
              {canEdit && <th className="p-4 font-semibold text-center w-24 print:hidden">Tindakan</th>}
            </tr>
          </thead>
          <tbody className="text-gray-700">
            {processedWardens.length > 0 ? (
              processedWardens.map((warden, index) => (
                <tr key={warden.id} className="border-b border-gray-100 hover:bg-blue-50/30 transition last:border-0 print:border-black print:hover:bg-transparent">
                  <td className="p-4 text-center text-gray-500 font-medium print:text-black border-r border-gray-100 print:border-black">{index + 1}</td>
                  
                  {/* Name Column */}
                  <td className="p-4 border-r border-gray-100 print:border-black">
                    {editingId === warden.id ? (
                      <input 
                        className="w-full p-2 border border-blue-300 rounded focus:ring-2 focus:ring-primary outline-none bg-black text-white"
                        value={editForm.name}
                        onChange={e => setEditForm({...editForm, name: e.target.value})}
                        autoFocus
                      />
                    ) : (
                      <span className="font-medium text-gray-800 print:text-black">{warden.name}</span>
                    )}
                  </td>

                  {/* Phone Column */}
                  <td className="p-4 border-r border-gray-100 print:border-black">
                    {editingId === warden.id ? (
                      <input 
                        className="w-full p-2 border border-blue-300 rounded focus:ring-2 focus:ring-primary outline-none bg-black text-white"
                        value={editForm.phone}
                        onChange={e => setEditForm({...editForm, phone: e.target.value})}
                      />
                    ) : (
                      <div className="flex items-center gap-2 text-primary bg-blue-50 w-fit px-3 py-1 rounded-full text-sm print:bg-transparent print:p-0 print:text-black print:font-medium">
                        <Phone size={14} className="print:hidden"/>
                        <span>{warden.phone}</span>
                      </div>
                    )}
                  </td>

                  {/* Notes Column */}
                  <td className="p-4 print:border-black">
                    {editingId === warden.id ? (
                      <input 
                        className="w-full p-2 border border-blue-300 rounded focus:ring-2 focus:ring-primary outline-none bg-black text-white"
                        value={editForm.notes}
                        onChange={e => setEditForm({...editForm, notes: e.target.value})}
                      />
                    ) : (
                      warden.notes ? (
                        <div className="flex items-start gap-2 text-gray-600 text-sm print:text-black">
                           <FileText size={16} className="mt-0.5 text-gray-400 shrink-0 print:hidden" />
                           <span>{warden.notes}</span>
                        </div>
                      ) : (
                        <span className="text-gray-400 text-sm italic print:text-gray-500">- Tiada catatan -</span>
                      )
                    )}
                  </td>

                  {/* Actions Column (Hidden on Print) */}
                  {canEdit && (
                    <td className="p-4 print:hidden">
                      <div className="flex justify-center items-center gap-2">
                        {editingId === warden.id ? (
                          <>
                            <button onClick={saveEdit} className="text-green-600 bg-green-100 p-2 rounded-lg hover:bg-green-200 transition" title="Simpan">
                              <Save size={18} />
                            </button>
                            <button onClick={cancelEdit} className="text-gray-500 bg-gray-100 p-2 rounded-lg hover:bg-gray-200 transition" title="Batal">
                              <X size={18} />
                            </button>
                          </>
                        ) : (
                          <>
                            <button onClick={() => startEdit(warden)} className="text-blue-600 hover:text-blue-800 hover:bg-blue-100 p-2 rounded-lg transition" title="Edit">
                              <Edit2 size={18} />
                            </button>
                            <button onClick={() => handleDelete(warden.id)} className="text-red-500 hover:text-red-700 hover:bg-red-100 p-2 rounded-lg transition" title="Padam">
                              <Trash2 size={18} />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={canEdit ? 5 : 4} className="p-12 text-center border-t border-gray-100">
                  <div className="flex flex-col items-center justify-center text-gray-400">
                    <div className="bg-gray-100 p-4 rounded-full mb-3 print:hidden">
                        <Search size={24} />
                    </div>
                    <p className="font-medium">Tiada warden dijumpai.</p>
                    <p className="text-sm mt-1 print:hidden">Cuba cari kata kunci lain atau tambah warden baharu.</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      
      <div className="mt-4 flex justify-between items-center text-xs text-gray-400 print:hidden">
         <div>
            {lastAutoSave && (
               <span className="lg:hidden flex items-center gap-1 text-green-600">
                  <Cloud size={10} /> Disimpan auto: {lastAutoSave.toLocaleTimeString()}
               </span>
            )}
         </div>
         <div>Jumlah Rekod: {processedWardens.length}</div>
      </div>
    </div>
  );
};

export default WardenList;