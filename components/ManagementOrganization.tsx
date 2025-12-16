import React, { useState, useEffect, useRef } from 'react';
import { ManagementProfile } from '../types';
import { Camera, Edit2, Save, User, Upload } from 'lucide-react';

const DEFAULT_PROFILE: Partial<ManagementProfile> = {
  name: "Nama Staf",
  imageUrl: null
};

// Define the static structure keys
const ORG_STRUCTURE = {
  gb: { title: "Guru Besar" },
  pkhem: { title: "PK HEM" },
  wardens: Array(6).fill(null).map((_, i) => ({ id: `warden_${i+1}`, title: `Warden ${i+1}` })),
  penyelia: { title: "Penyelia Asrama" },
  ppm: { title: "PPM Asrama" },
  siska: Array(4).fill(null).map((_, i) => ({ id: `siska_${i+1}`, title: `Guru SISKA ${i+1}` })),
};

const ManagementOrganization: React.FC = () => {
  const [data, setData] = useState<Record<string, ManagementProfile>>({});
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadTargetId, setUploadTargetId] = useState<string | null>(null);

  // Load initial data
  useEffect(() => {
    const saved = localStorage.getItem('asrama_org_chart');
    if (saved) {
      try {
        setData(JSON.parse(saved));
      } catch (e) {
        console.error("Error parsing org chart", e);
      }
    }
  }, []);

  // Save data
  useEffect(() => {
    if (Object.keys(data).length > 0) {
      localStorage.setItem('asrama_org_chart', JSON.stringify(data));
    }
  }, [data]);

  // Helper to safely get profile data
  const getProfile = (id: string, defaultTitle: string) => {
    return data[id] || { id, roleTitle: defaultTitle, name: "Nama Staf", imageUrl: null };
  };

  // Handlers
  const handleEdit = (id: string, currentName: string) => {
    setEditingId(id);
    setEditName(currentName);
  };

  const handleSaveName = (id: string, roleTitle: string) => {
    setData(prev => ({
      ...prev,
      [id]: {
        ...(prev[id] || { id, imageUrl: null }),
        roleTitle,
        name: editName
      }
    }));
    setEditingId(null);
  };

  const triggerUpload = (id: string) => {
    setUploadTargetId(id);
    fileInputRef.current?.click();
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0] && uploadTargetId) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        
        const existing = data[uploadTargetId] || { 
            id: uploadTargetId, 
            name: "Nama Staf", 
            roleTitle: "Staf" 
        };
        
        setData(prev => ({
          ...prev,
          [uploadTargetId]: {
            ...existing,
            imageUrl: base64
          }
        }));
        setUploadTargetId(null);
      };
      reader.readAsDataURL(file);
    }
  };

  // Reusable Node Component
  const OrgNode = ({ id, title, isMain = false }: { id: string, title: string, isMain?: boolean }) => {
    const profile = getProfile(id, title);
    const isEditing = editingId === id;

    return (
      <div className={`flex flex-col items-center bg-white rounded-xl shadow-md border-t-4 border-primary p-4 w-48 transition hover:shadow-lg hover:-translate-y-1 relative group
        ${isMain ? 'w-64 scale-105 z-10' : ''}
      `}>
        {/* Image Area */}
        <div className="relative w-24 h-24 mb-3">
          <div className="w-full h-full rounded-full overflow-hidden border-4 border-blue-50 bg-gray-100 flex items-center justify-center">
             {profile.imageUrl ? (
               <img src={profile.imageUrl} alt={profile.name} className="w-full h-full object-cover" />
             ) : (
               <User size={40} className="text-gray-300" />
             )}
          </div>
          <button 
            onClick={() => triggerUpload(id)}
            className="absolute bottom-0 right-0 bg-primary text-white p-1.5 rounded-full shadow-md hover:bg-blue-700 transition opacity-0 group-hover:opacity-100"
            title="Muat Naik Gambar"
          >
            <Camera size={14} />
          </button>
        </div>

        {/* Info Area */}
        <div className="text-center w-full">
            <div className="text-xs font-bold text-primary uppercase tracking-wide mb-1 bg-blue-50 inline-block px-2 py-0.5 rounded">
                {title}
            </div>
            
            {isEditing ? (
                <div className="flex flex-col gap-2 mt-1">
                    <input 
                        className="text-sm text-center border border-blue-300 rounded p-1 w-full focus:ring-2 focus:ring-primary outline-none"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        autoFocus
                    />
                    <button 
                        onClick={() => handleSaveName(id, title)}
                        className="bg-green-500 text-white text-xs py-1 rounded hover:bg-green-600 flex items-center justify-center gap-1"
                    >
                        <Save size={12} /> Simpan
                    </button>
                </div>
            ) : (
                <div className="relative group/text">
                    <h3 className="font-bold text-gray-800 text-sm md:text-base leading-tight">
                        {profile.name}
                    </h3>
                    <button 
                        onClick={() => handleEdit(id, profile.name)}
                        className="absolute -right-6 top-0 text-gray-400 hover:text-primary opacity-0 group-hover/text:opacity-100 transition"
                    >
                        <Edit2 size={14} />
                    </button>
                </div>
            )}
        </div>
      </div>
    );
  };

  const Connector = ({ height = "h-8" }: { height?: string }) => (
    <div className={`w-0.5 ${height} bg-gray-300 mx-auto`}></div>
  );

  return (
    <div className="animate-fade-in pb-12">
       {/* Hidden File Input */}
       <input 
         type="file" 
         ref={fileInputRef} 
         className="hidden" 
         accept="image/*" 
         onChange={handleImageUpload}
       />

       <div className="bg-white rounded-xl shadow-sm p-6 mb-8 border border-blue-100">
          <h2 className="text-2xl font-bold text-primary text-center uppercase tracking-wider">Carta Organisasi Pengurusan Asrama</h2>
          <p className="text-center text-gray-500 text-sm mt-1">SK Tatau</p>
       </div>

       {/* Main Scroll Container */}
       <div className="overflow-x-auto w-full pb-8">
          
          {/* Inner Chart Container - Min Width set to prevent overlapping */}
          <div className="flex flex-col items-center min-w-[1300px] p-4">
              
              {/* Level 1: Guru Besar */}
              <OrgNode id="gb" title="Guru Besar" isMain />
              <Connector height="h-12" />

              {/* Level 2: PK HEM */}
              <OrgNode id="pkhem" title="PK HEM" isMain />
              <Connector height="h-12" />

              {/* Connectors splitting to groups */}
              <div className="relative w-[85%] flex justify-between px-12">
                <div className="border-t-2 border-l-2 border-r-2 border-gray-300 rounded-t-xl absolute top-0 left-20 right-20 h-8 -z-10"></div>
              </div>

              {/* Level 3: Groups Container */}
              <div className="flex justify-center gap-12 w-full mt-8 items-start">
                
                {/* Group 1: Warden (6) */}
                <div className="flex flex-col items-center flex-shrink-0">
                    <div className="bg-blue-600 text-white px-4 py-1.5 rounded-full font-bold text-sm shadow-md mb-6 z-10">
                        WARDEN ASRAMA
                    </div>
                    <div className="grid grid-cols-2 gap-x-8 gap-y-8">
                        {ORG_STRUCTURE.wardens.map(w => (
                            <React.Fragment key={w.id}>
                                <OrgNode id={w.id} title={w.title} />
                            </React.Fragment>
                        ))}
                    </div>
                </div>

                {/* Group 2: Admin Support (Penyelia & PPM) */}
                <div className="flex flex-col items-center flex-shrink-0 mx-8">
                    <div className="bg-blue-600 text-white px-4 py-1.5 rounded-full font-bold text-sm shadow-md mb-6 z-10">
                        PENTADBIRAN ASRAMA
                    </div>
                    <div className="flex flex-col gap-8">
                        <OrgNode id="penyelia" title="Penyelia Asrama" />
                        <Connector />
                        <OrgNode id="ppm" title="PPM Asrama" />
                    </div>
                </div>

                {/* Group 3: Guru SISKA (4) */}
                <div className="flex flex-col items-center flex-shrink-0">
                    <div className="bg-blue-600 text-white px-4 py-1.5 rounded-full font-bold text-sm shadow-md mb-6 z-10">
                        GURU SISKA
                    </div>
                    <div className="grid grid-cols-2 gap-x-8 gap-y-8">
                        {ORG_STRUCTURE.siska.map(s => (
                            <React.Fragment key={s.id}>
                                <OrgNode id={s.id} title={s.title} />
                            </React.Fragment>
                        ))}
                    </div>
                </div>

              </div>
          </div>

       </div>
    </div>
  );
};

export default ManagementOrganization;