import React, { useState, useEffect } from 'react';
import { SiskaGroup } from '../types';
import { Users, User, Edit2, Save, Trash2, Plus, Info, FileText } from 'lucide-react';

const OtherInfo: React.FC = () => {
  const [groups, setGroups] = useState<SiskaGroup[]>([]);
  const [editingTeacherId, setEditingTeacherId] = useState<string | null>(null);
  const [tempTeacherName, setTempTeacherName] = useState('');
  const [newStudentName, setNewStudentName] = useState<{ [key: string]: string }>({});

  // Initialize Data
  useEffect(() => {
    const saved = localStorage.getItem('asrama_siska_groups');
    if (saved) {
      setGroups(JSON.parse(saved));
    } else {
      // Default 4 Groups
      const defaults: SiskaGroup[] = [
        { id: '1', groupName: 'Kumpulan 1', teacherName: 'Cikgu Ali', students: [] },
        { id: '2', groupName: 'Kumpulan 2', teacherName: 'Ustazah Siti', students: [] },
        { id: '3', groupName: 'Kumpulan 3', teacherName: 'Cikgu Tan', students: [] },
        { id: '4', groupName: 'Kumpulan 4', teacherName: 'Sir Michael', students: [] },
      ];
      setGroups(defaults);
    }
  }, []);

  // Persist Data
  useEffect(() => {
    if (groups.length > 0) {
      localStorage.setItem('asrama_siska_groups', JSON.stringify(groups));
    }
  }, [groups]);

  // Handlers
  const startEditTeacher = (group: SiskaGroup) => {
    setEditingTeacherId(group.id);
    setTempTeacherName(group.teacherName);
  };

  const saveTeacherName = (id: string) => {
    setGroups(groups.map(g => g.id === id ? { ...g, teacherName: tempTeacherName } : g));
    setEditingTeacherId(null);
  };

  const addStudent = (groupId: string) => {
    const name = newStudentName[groupId];
    if (name && name.trim() !== '') {
      setGroups(groups.map(g => 
        g.id === groupId ? { ...g, students: [...g.students, name.trim()] } : g
      ));
      setNewStudentName({ ...newStudentName, [groupId]: '' });
    }
  };

  const removeStudent = (groupId: string, indexToRemove: number) => {
    if (window.confirm("Padam pelajar ini daripada senarai?")) {
        setGroups(groups.map(g => 
            g.id === groupId ? { ...g, students: g.students.filter((_, idx) => idx !== indexToRemove) } : g
        ));
    }
  };

  return (
    <div className="animate-fade-in space-y-6">
      
      {/* Header */}
      <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-indigo-500">
        <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
          <span className="bg-indigo-100 p-2 rounded-lg text-indigo-600"><Info size={24} /></span> Maklumat Lain
        </h2>
        <p className="text-gray-500 mt-1 ml-1">Senarai Kumpulan SISKA dan maklumat tambahan asrama.</p>
      </div>

      {/* SISKA Section */}
      <div className="bg-indigo-50/50 p-6 rounded-xl border border-indigo-100">
        <div className="flex items-center gap-2 mb-6">
            <Users className="text-indigo-600" size={24} />
            <h3 className="text-xl font-bold text-gray-800 uppercase tracking-wide">Senarai Guru & Murid SISKA</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {groups.map((group) => (
                <div key={group.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex flex-col h-full hover:shadow-md transition">
                    
                    {/* Card Header (Teacher) */}
                    <div className="bg-gray-50 p-4 border-b border-gray-100">
                        <div className="text-xs font-bold text-gray-400 uppercase mb-1">{group.groupName}</div>
                        <div className="flex justify-between items-center">
                            {editingTeacherId === group.id ? (
                                <div className="flex items-center gap-2 w-full">
                                    <input 
                                        className="flex-1 p-1.5 border border-indigo-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                        value={tempTeacherName}
                                        onChange={(e) => setTempTeacherName(e.target.value)}
                                        autoFocus
                                    />
                                    <button onClick={() => saveTeacherName(group.id)} className="bg-green-500 text-white p-1.5 rounded hover:bg-green-600">
                                        <Save size={16} />
                                    </button>
                                </div>
                            ) : (
                                <>
                                    <h4 className="font-bold text-lg text-indigo-700 flex items-center gap-2">
                                        <User size={18} /> {group.teacherName}
                                    </h4>
                                    <button onClick={() => startEditTeacher(group)} className="text-gray-400 hover:text-indigo-500 transition">
                                        <Edit2 size={16} />
                                    </button>
                                </>
                            )}
                        </div>
                    </div>

                    {/* Card Body (Students) */}
                    <div className="p-4 flex-1">
                        {group.students.length > 0 ? (
                            <ul className="space-y-2">
                                {group.students.map((student, idx) => (
                                    <li key={idx} className="flex justify-between items-center bg-gray-50 px-3 py-2 rounded-lg text-sm group">
                                        <span className="text-gray-700 font-medium">{idx + 1}. {student}</span>
                                        <button 
                                            onClick={() => removeStudent(group.id, idx)}
                                            className="text-red-400 hover:text-red-600 opacity-0 group-hover:opacity-100 transition"
                                            title="Padam"
                                        >
                                            <Trash2 size={14} />
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <div className="text-center py-8 text-gray-400 text-sm italic border-2 border-dashed border-gray-100 rounded-lg">
                                <FileText className="mx-auto mb-2 opacity-30" />
                                Belum ada murid.
                            </div>
                        )}
                    </div>

                    {/* Card Footer (Add Student) */}
                    <div className="p-3 bg-gray-50 border-t border-gray-100">
                        <div className="flex gap-2">
                            <input 
                                className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                placeholder="Nama murid..."
                                value={newStudentName[group.id] || ''}
                                onChange={(e) => setNewStudentName({...newStudentName, [group.id]: e.target.value})}
                                onKeyDown={(e) => e.key === 'Enter' && addStudent(group.id)}
                            />
                            <button 
                                onClick={() => addStudent(group.id)}
                                className="bg-indigo-500 hover:bg-indigo-600 text-white p-2 rounded-lg transition shadow-sm"
                            >
                                <Plus size={18} />
                            </button>
                        </div>
                    </div>

                </div>
            ))}
        </div>
      </div>

    </div>
  );
};

export default OtherInfo;