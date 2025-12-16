import React, { useState } from 'react';
import { HealthRecord } from '../types';
import { 
  Plus, Trash2, Edit2, Save, X, Search, 
  FileText, Activity, Stethoscope, Printer 
} from 'lucide-react';

interface Props {
  records: HealthRecord[];
  setRecords: (records: HealthRecord[]) => void;
}

const HealthRecords: React.FC<Props> = ({ records, setRecords }) => {
  const [search, setSearch] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [newRecord, setNewRecord] = useState<Partial<HealthRecord>>({});
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<HealthRecord>>({});

  // Filter Logic
  const filteredRecords = records.filter(r => 
    r.studentName.toLowerCase().includes(search.toLowerCase()) || 
    r.illness.toLowerCase().includes(search.toLowerCase())
  );

  // CRUD Handlers
  const handleAdd = () => {
    if (newRecord.studentName && newRecord.illness) {
      const record: HealthRecord = {
        id: Date.now().toString(),
        studentName: newRecord.studentName,
        illness: newRecord.illness,
        action: newRecord.action || 'Pemantauan Berkala',
      };
      setRecords([...records, record]);
      setNewRecord({});
      setIsAdding(false);
    }
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Padam rekod kesihatan ini?')) {
      setRecords(records.filter(r => r.id !== id));
    }
  };

  const startEdit = (record: HealthRecord) => {
    setEditingId(record.id);
    setEditForm(record);
  };

  const saveEdit = () => {
    if (editingId && editForm.studentName && editForm.illness) {
      setRecords(records.map(r => r.id === editingId ? { ...r, ...editForm } as HealthRecord : r));
      setEditingId(null);
      setEditForm({});
    }
  };

  const handlePrint = () => {
    // Store original title
    const originalTitle = document.title;
    // Generate date string (YYYY-MM-DD)
    const dateStr = new Date().toISOString().split('T')[0];
    
    // Set document title temporarily to influence PDF filename
    document.title = `Laporan_Kesihatan_Asrama_${dateStr}`;
    
    window.print();
    
    // Restore original title after a short delay
    setTimeout(() => {
      document.title = originalTitle;
    }, 1000);
  };

  return (
    <div className="animate-fade-in space-y-6">
      {/* Header Card */}
      <div className="bg-white rounded-xl shadow-md p-6 print:shadow-none print:border-none">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-6 print:hidden">
          <h2 className="text-2xl font-bold text-primary flex items-center gap-2">
            <span className="bg-blue-100 p-2 rounded-lg">🏥</span> Maklumat Kesihatan Murid
          </h2>
          
          <div className="flex gap-2 w-full md:w-auto">
            <div className="relative flex-1 md:w-64">
              <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
              <input 
                type="text" 
                placeholder="Cari nama atau penyakit..." 
                className="pl-10 pr-4 py-2 w-full border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <button 
              onClick={handlePrint}
              className="flex items-center gap-2 bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 transition"
            >
              <Printer size={18} /> <span className="hidden sm:inline">Eksport PDF</span>
            </button>
            <button 
              onClick={() => setIsAdding(true)} 
              className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
            >
              <Plus size={18} /> <span className="hidden sm:inline">Tambah</span>
            </button>
          </div>
        </div>

        {/* Print Only Header */}
        <div className="hidden print:block mb-8 text-center border-b pb-4">
            <h1 className="text-2xl font-bold text-black mb-1">LAPORAN KESIHATAN ASRAMA SK TATAU</h1>
            <p className="text-gray-600 text-sm">Tarikh Cetakan: {new Date().toLocaleDateString('ms-MY')}</p>
        </div>

        {/* Add Form */}
        {isAdding && (
          <div className="mb-6 p-5 bg-red-50 rounded-xl border border-red-100 animate-fade-in print:hidden">
            <h3 className="font-semibold mb-4 text-red-600 flex items-center gap-2">
              <Activity size={18} /> Rekod Kesihatan Baharu
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-500 uppercase">Nama Murid</label>
                  <input 
                    className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-400 outline-none bg-black text-white placeholder-gray-400"
                    value={newRecord.studentName || ''}
                    onChange={e => setNewRecord({...newRecord, studentName: e.target.value})}
                    placeholder="Nama penuh murid"
                  />
              </div>
              <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-500 uppercase">Penyakit / Alahan</label>
                  <input 
                    className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-400 outline-none bg-black text-white placeholder-gray-400"
                    value={newRecord.illness || ''}
                    onChange={e => setNewRecord({...newRecord, illness: e.target.value})}
                    placeholder="Cth: Asma, Alahan Kacang"
                  />
              </div>
              <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-500 uppercase">Tindakan Susulan</label>
                  <input 
                    className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-400 outline-none bg-black text-white placeholder-gray-400"
                    value={newRecord.action || ''}
                    onChange={e => setNewRecord({...newRecord, action: e.target.value})}
                    placeholder="Cth: Simpan Inhaler di pejabat"
                  />
              </div>
            </div>
            <div className="flex gap-3 mt-4 justify-end">
                <button onClick={() => setIsAdding(false)} className="px-4 py-2 text-gray-600 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 font-medium">Batal</button>
                <button onClick={handleAdd} className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 font-medium shadow-sm">Simpan Data</button>
            </div>
          </div>
        )}

        {/* Table */}
        <div className="overflow-x-auto rounded-lg border border-gray-200 print:border-black">
          <table className="w-full text-left border-collapse bg-white print:text-sm">
            <thead>
              <tr className="bg-gray-50 text-gray-600 text-sm uppercase tracking-wider border-b border-gray-200 print:bg-gray-200 print:text-black">
                <th className="p-4 font-semibold w-16 text-center">#</th>
                <th className="p-4 font-semibold w-1/4">Nama Murid</th>
                <th className="p-4 font-semibold w-1/4">Penyakit / Alahan</th>
                <th className="p-4 font-semibold">Tindakan Susulan</th>
                <th className="p-4 font-semibold text-center w-24 print:hidden">Aksi</th>
              </tr>
            </thead>
            <tbody className="text-gray-700">
              {filteredRecords.length > 0 ? (
                filteredRecords.map((record, index) => (
                  <tr key={record.id} className="border-b border-gray-100 hover:bg-gray-50 transition last:border-0 print:border-gray-300">
                    <td className="p-4 text-center text-gray-500 font-medium">{index + 1}</td>
                    
                    {/* Name */}
                    <td className="p-4">
                      {editingId === record.id ? (
                        <input 
                          className="w-full p-2 border border-blue-300 rounded focus:ring-2 focus:ring-primary outline-none bg-black text-white"
                          value={editForm.studentName}
                          onChange={e => setEditForm({...editForm, studentName: e.target.value})}
                        />
                      ) : (
                        <span className="font-medium text-gray-800">{record.studentName}</span>
                      )}
                    </td>

                    {/* Illness */}
                    <td className="p-4">
                      {editingId === record.id ? (
                        <input 
                          className="w-full p-2 border border-blue-300 rounded focus:ring-2 focus:ring-primary outline-none bg-black text-white"
                          value={editForm.illness}
                          onChange={e => setEditForm({...editForm, illness: e.target.value})}
                        />
                      ) : (
                        <div className="flex items-center gap-2 text-red-600 bg-red-50 w-fit px-3 py-1 rounded-full text-sm font-medium print:bg-transparent print:p-0 print:text-black">
                          <Activity size={14} className="print:hidden" />
                          <span>{record.illness}</span>
                        </div>
                      )}
                    </td>

                    {/* Action */}
                    <td className="p-4">
                      {editingId === record.id ? (
                        <input 
                          className="w-full p-2 border border-blue-300 rounded focus:ring-2 focus:ring-primary outline-none bg-black text-white"
                          value={editForm.action}
                          onChange={e => setEditForm({...editForm, action: e.target.value})}
                        />
                      ) : (
                         <div className="flex items-start gap-2 text-gray-600">
                            <Stethoscope size={16} className="mt-0.5 text-blue-400 shrink-0 print:hidden" />
                            <span>{record.action}</span>
                         </div>
                      )}
                    </td>

                    {/* Actions Buttons */}
                    <td className="p-4 print:hidden">
                      <div className="flex justify-center items-center gap-2">
                        {editingId === record.id ? (
                          <>
                            <button onClick={saveEdit} className="text-green-600 bg-green-100 p-2 rounded-lg hover:bg-green-200 transition">
                              <Save size={18} />
                            </button>
                            <button onClick={() => setEditingId(null)} className="text-gray-500 bg-gray-100 p-2 rounded-lg hover:bg-gray-200 transition">
                              <X size={18} />
                            </button>
                          </>
                        ) : (
                          <>
                            <button onClick={() => startEdit(record)} className="text-blue-600 hover:text-blue-800 hover:bg-blue-100 p-2 rounded-lg transition">
                              <Edit2 size={18} />
                            </button>
                            <button onClick={() => handleDelete(record.id)} className="text-red-500 hover:text-red-700 hover:bg-red-100 p-2 rounded-lg transition">
                              <Trash2 size={18} />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="p-12 text-center text-gray-400">
                     <div className="flex flex-col items-center justify-center">
                        <FileText size={32} className="mb-2 opacity-20" />
                        <p>Tiada rekod kesihatan dijumpai.</p>
                     </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default HealthRecords;