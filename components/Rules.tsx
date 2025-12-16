import React, { useState } from 'react';
import { Rule } from '../types';
import { Plus, Trash2, Edit2, Save, X, BookOpen, AlertCircle } from 'lucide-react';

interface Props {
  rules: Rule[];
  setRules: (rules: Rule[]) => void;
}

const Rules: React.FC<Props> = ({ rules, setRules }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [newRuleText, setNewRuleText] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');

  const handleAdd = () => {
    if (newRuleText.trim()) {
      const newRule: Rule = {
        id: Date.now().toString(),
        text: newRuleText.trim(),
      };
      setRules([...rules, newRule]);
      setNewRuleText('');
      setIsAdding(false);
    }
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Adakah anda pasti ingin memadam peraturan ini?')) {
      setRules(rules.filter(r => r.id !== id));
    }
  };

  const startEdit = (rule: Rule) => {
    setEditingId(rule.id);
    setEditText(rule.text);
  };

  const saveEdit = (id: string) => {
    if (editText.trim()) {
      setRules(rules.map(r => r.id === id ? { ...r, text: editText.trim() } : r));
      setEditingId(null);
      setEditText('');
    }
  };

  return (
    <div className="animate-fade-in space-y-6">
      <div className="bg-white rounded-xl shadow-md p-6">
        <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
          <h2 className="text-2xl font-bold text-primary flex items-center gap-2">
            <span className="bg-blue-100 p-2 rounded-lg">📜</span> Peraturan Asrama
          </h2>
          <button 
            onClick={() => setIsAdding(true)} 
            className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition shadow-sm"
          >
            <Plus size={18} /> Tambah Peraturan Baharu
          </button>
        </div>

        {/* Add Rule Form */}
        {isAdding && (
          <div className="mb-8 p-6 bg-blue-50 rounded-xl border border-blue-100 animate-fade-in">
             <h3 className="font-bold text-gray-700 mb-4 flex items-center gap-2">
                <AlertCircle size={18} className="text-primary"/> Tambah Peraturan
             </h3>
             <textarea
                className="w-full p-4 border border-blue-200 rounded-lg focus:ring-2 focus:ring-primary outline-none bg-white min-h-[100px]"
                placeholder="Tulis peraturan baharu di sini..."
                value={newRuleText}
                onChange={(e) => setNewRuleText(e.target.value)}
             />
             <div className="flex justify-end gap-3 mt-4">
                <button 
                  onClick={() => setIsAdding(false)} 
                  className="px-4 py-2 text-gray-600 bg-white border border-gray-300 rounded-lg hover:bg-gray-100 font-medium"
                >
                  Batal
                </button>
                <button 
                  onClick={handleAdd} 
                  className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-blue-700 font-medium shadow-md transition"
                >
                  Simpan Peraturan
                </button>
             </div>
          </div>
        )}

        {/* Rules List */}
        <div className="space-y-4">
          {rules.length > 0 ? (
            rules.map((rule, index) => (
              <div 
                key={rule.id} 
                className="flex items-start gap-4 p-4 border border-gray-100 rounded-xl hover:shadow-md transition bg-gray-50/50 group"
              >
                <div className="bg-blue-100 text-primary font-bold w-8 h-8 flex items-center justify-center rounded-full shrink-0 mt-1">
                  {index + 1}
                </div>
                
                <div className="flex-1">
                  {editingId === rule.id ? (
                    <div className="space-y-3">
                        <textarea
                            className="w-full p-3 border border-blue-300 rounded-lg focus:ring-2 focus:ring-primary outline-none bg-white"
                            value={editText}
                            onChange={(e) => setEditText(e.target.value)}
                            rows={3}
                        />
                        <div className="flex gap-2">
                            <button onClick={() => saveEdit(rule.id)} className="flex items-center gap-1 text-sm bg-green-100 text-green-700 px-3 py-1.5 rounded-md hover:bg-green-200 transition">
                                <Save size={16} /> Simpan
                            </button>
                            <button onClick={() => setEditingId(null)} className="flex items-center gap-1 text-sm bg-gray-200 text-gray-700 px-3 py-1.5 rounded-md hover:bg-gray-300 transition">
                                <X size={16} /> Batal
                            </button>
                        </div>
                    </div>
                  ) : (
                    <p className="text-gray-700 text-lg leading-relaxed">{rule.text}</p>
                  )}
                </div>

                <div className="flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                   {editingId !== rule.id && (
                     <>
                        <button onClick={() => startEdit(rule)} className="text-blue-500 hover:bg-blue-100 p-2 rounded-lg transition" title="Edit">
                            <Edit2 size={18} />
                        </button>
                        <button onClick={() => handleDelete(rule.id)} className="text-red-500 hover:bg-red-100 p-2 rounded-lg transition" title="Padam">
                            <Trash2 size={18} />
                        </button>
                     </>
                   )}
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-12 text-gray-400 bg-gray-50 rounded-xl border border-dashed border-gray-200">
               <BookOpen size={48} className="mx-auto mb-3 opacity-20" />
               <p>Belum ada peraturan ditetapkan.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Rules;