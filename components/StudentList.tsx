import React, { useState } from 'react';
import { Student } from '../types';
import { Plus, Trash2, Download, Search, Edit2, Save, X, Filter } from 'lucide-react';

interface Props {
  students: Student[];
  setStudents: (students: Student[]) => void;
}

const StudentList: React.FC<Props> = ({ students, setStudents }) => {
  const [search, setSearch] = useState('');
  const [raceFilter, setRaceFilter] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [newStudent, setNewStudent] = useState<Partial<Student>>({});
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<Student>>({});

  const filteredStudents = students.filter(s => {
    const matchesSearch = s.name.toLowerCase().includes(search.toLowerCase()) || 
                          s.class.toLowerCase().includes(search.toLowerCase());
    const matchesRace = raceFilter === '' || s.race === raceFilter;
    return matchesSearch && matchesRace;
  });

  const handleAddStudent = () => {
    if (newStudent.name && newStudent.class) {
      const student: Student = {
        id: Date.now().toString(),
        name: newStudent.name,
        gender: (newStudent.gender as 'Lelaki' | 'Perempuan') || 'Lelaki',
        class: newStudent.class,
        race: (newStudent.race as any) || 'Dayak',
      };
      setStudents([...students, student]);
      setNewStudent({});
      setIsAdding(false);
    }
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Adakah anda pasti ingin memadam murid ini?')) {
      setStudents(students.filter(s => s.id !== id));
    }
  };

  const startEdit = (student: Student) => {
    setEditingId(student.id);
    setEditForm(student);
  };

  const saveEdit = () => {
    if (editingId && editForm.name && editForm.class) {
      setStudents(students.map(s => s.id === editingId ? { ...s, ...editForm } as Student : s));
      setEditingId(null);
      setEditForm({});
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditForm({});
  };

  const exportData = () => {
    // Basic CSV export simulation
    const headers = ["Bil,Nama,Jantina,Kelas,Bangsa"];
    const rows = students.map((s, i) => `${i+1},${s.name},${s.gender},${s.class},${s.race}`);
    const csvContent = "data:text/csv;charset=utf-8," + [headers, ...rows].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    
    // Generate filename with current date (YYYY-MM-DD)
    const dateStr = new Date().toISOString().split('T')[0];
    link.setAttribute("download", `senarai_murid_${dateStr}.csv`);
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="bg-white rounded-xl shadow-md p-6 animate-fade-in">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-6 gap-4">
        <h2 className="text-2xl font-bold text-primary flex items-center gap-2">
          <span className="bg-blue-100 p-2 rounded-lg">🧒</span> Senarai Murid
        </h2>
        <div className="flex flex-wrap gap-2 w-full lg:w-auto">
          
          {/* Race Filter */}
          <div className="relative flex-1 md:flex-none min-w-[160px]">
            <Filter className="absolute left-3 top-2.5 h-5 w-5 text-gray-400 pointer-events-none" />
            <select
              className="pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary appearance-none bg-white w-full cursor-pointer text-gray-700"
              value={raceFilter}
              onChange={(e) => setRaceFilter(e.target.value)}
            >
              <option value="">Semua Bangsa</option>
              <option value="Melayu">Melayu</option>
              <option value="Cina">Cina</option>
              <option value="India">India</option>
              <option value="Dayak">Dayak</option>
              <option value="Lain-lain">Lain-lain</option>
            </select>
          </div>

          {/* Search Input */}
          <div className="relative flex-1 md:flex-none min-w-[200px]">
            <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
            <input 
              type="text" 
              placeholder="Cari murid..." 
              className="pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary w-full"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          
          <div className="flex gap-2 w-full md:w-auto">
            <button onClick={exportData} className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition">
                <Download size={18} /> <span className="md:hidden lg:inline">Eksport</span>
            </button>
            <button onClick={() => setIsAdding(true)} className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-primary text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition">
                <Plus size={18} /> <span className="md:hidden lg:inline">Tambah</span>
            </button>
          </div>
        </div>
      </div>

      {isAdding && (
        <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-100 animate-fade-in">
          <h3 className="font-semibold mb-3 text-primary">Tambah Murid Baharu</h3>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <input 
              placeholder="Nama Penuh" 
              className="p-2 border rounded"
              value={newStudent.name || ''}
              onChange={e => setNewStudent({...newStudent, name: e.target.value})}
            />
            <select 
              className="p-2 border rounded"
              value={newStudent.gender || ''}
              onChange={e => setNewStudent({...newStudent, gender: e.target.value as any})}
            >
              <option value="">Pilih Jantina</option>
              <option value="Lelaki">Lelaki</option>
              <option value="Perempuan">Perempuan</option>
            </select>
            <input 
              placeholder="Kelas (Contoh: 6 Arif)" 
              className="p-2 border rounded"
              value={newStudent.class || ''}
              onChange={e => setNewStudent({...newStudent, class: e.target.value})}
            />
            <select 
              className="p-2 border rounded"
              value={newStudent.race || ''}
              onChange={e => setNewStudent({...newStudent, race: e.target.value as any})}
            >
               <option value="">Pilih Bangsa</option>
               <option value="Melayu">Melayu</option>
               <option value="Cina">Cina</option>
               <option value="India">India</option>
               <option value="Dayak">Dayak</option>
               <option value="Lain-lain">Lain-lain</option>
            </select>
            <div className="flex gap-2">
                <button onClick={handleAddStudent} className="bg-primary text-white p-2 rounded hover:bg-blue-700 flex-1">Simpan</button>
                <button onClick={() => setIsAdding(false)} className="bg-gray-200 text-gray-700 p-2 rounded hover:bg-gray-300">Batal</button>
            </div>
          </div>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
            <thead>
            <tr className="bg-gray-50 text-gray-600 border-b">
                <th className="p-3">#</th>
                <th className="p-3">Nama</th>
                <th className="p-3">Jantina</th>
                <th className="p-3">Kelas</th>
                <th className="p-3">Bangsa</th>
                <th className="p-3 text-center">Tindakan</th>
            </tr>
            </thead>
            <tbody>
            {filteredStudents.length > 0 ? (
                filteredStudents.map((student, index) => (
                <tr key={student.id} className="border-b hover:bg-gray-50">
                    <td className="p-3">{index + 1}</td>
                    <td className="p-3">
                    {editingId === student.id ? (
                        <input 
                        className="p-1 border rounded w-full"
                        value={editForm.name || ''}
                        onChange={e => setEditForm({...editForm, name: e.target.value})}
                        />
                    ) : student.name}
                    </td>
                    <td className="p-3">
                    {editingId === student.id ? (
                        <select 
                        className="p-1 border rounded w-full"
                        value={editForm.gender || ''}
                        onChange={e => setEditForm({...editForm, gender: e.target.value as any})}
                        >
                            <option value="Lelaki">Lelaki</option>
                            <option value="Perempuan">Perempuan</option>
                        </select>
                    ) : (
                        <span className={`px-2 py-1 rounded-full text-xs ${student.gender === 'Lelaki' ? 'bg-blue-100 text-blue-700' : 'bg-pink-100 text-pink-700'}`}>
                        {student.gender}
                        </span>
                    )}
                    </td>
                    <td className="p-3">
                    {editingId === student.id ? (
                        <input 
                            className="p-1 border rounded w-full"
                            value={editForm.class || ''}
                            onChange={e => setEditForm({...editForm, class: e.target.value})}
                        />
                    ) : student.class}
                    </td>
                    <td className="p-3">
                    {editingId === student.id ? (
                        <select 
                            className="p-1 border rounded w-full"
                            value={editForm.race || ''}
                            onChange={e => setEditForm({...editForm, race: e.target.value as any})}
                        >
                            <option value="Melayu">Melayu</option>
                            <option value="Cina">Cina</option>
                            <option value="India">India</option>
                            <option value="Dayak">Dayak</option>
                            <option value="Lain-lain">Lain-lain</option>
                        </select>
                    ) : student.race}
                    </td>
                    <td className="p-3 flex justify-center gap-2">
                    {editingId === student.id ? (
                        <>
                        <button onClick={saveEdit} className="text-green-500 hover:text-green-700 p-1"><Save size={18} /></button>
                        <button onClick={cancelEdit} className="text-gray-500 hover:text-gray-700 p-1"><X size={18} /></button>
                        </>
                    ) : (
                        <>
                        <button onClick={() => startEdit(student)} className="text-blue-500 hover:text-blue-700 p-1"><Edit2 size={18} /></button>
                        <button onClick={() => handleDelete(student.id)} className="text-red-500 hover:text-red-700 p-1"><Trash2 size={18} /></button>
                        </>
                    )}
                    </td>
                </tr>
                ))
            ) : (
                <tr>
                <td colSpan={6} className="p-8 text-center text-gray-500">Tiada rekod dijumpai.</td>
                </tr>
            )}
            </tbody>
        </table>
      </div>
    </div>
  );
};

export default StudentList;