import React, { useMemo } from 'react';
import { Student } from '../types';
import { 
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid 
} from 'recharts';
import { Users, User, UserCheck, BarChart3, PieChart as PieChartIcon } from 'lucide-react';

interface Props {
  students: Student[];
}

const Demographics: React.FC<Props> = ({ students }) => {
  // Data Processing
  const genderData = useMemo(() => {
    const total = students.length;
    const males = students.filter(s => s.gender === 'Lelaki').length;
    const females = students.filter(s => s.gender === 'Perempuan').length;

    return [
      { name: 'Lelaki', value: males, percentage: total > 0 ? ((males / total) * 100).toFixed(1) : 0 },
      { name: 'Perempuan', value: females, percentage: total > 0 ? ((females / total) * 100).toFixed(1) : 0 },
    ];
  }, [students]);

  // Class Data Processing
  const classData = useMemo(() => {
    const classCounts: Record<string, number> = {};
    students.forEach(s => {
      // Normalize class name (trim whitespace, handle empty)
      const className = s.class ? s.class.trim() : 'Tidak Diketahui';
      classCounts[className] = (classCounts[className] || 0) + 1;
    });

    return Object.keys(classCounts)
      .sort() // Sort alphabetically
      .map(className => ({
        name: className,
        count: classCounts[className]
      }));
  }, [students]);

  // Race Data Processing for Donut Chart
  const raceData = useMemo(() => {
    const raceCounts: Record<string, number> = {};
    students.forEach(s => {
      const race = s.race || 'Lain-lain';
      raceCounts[race] = (raceCounts[race] || 0) + 1;
    });

    return Object.keys(raceCounts)
      .map(race => ({
        name: race,
        value: raceCounts[race],
      }))
      .sort((a, b) => b.value - a.value);
  }, [students]);

  // Colors: Primary Blue for Boys, Lighter Blue/Cyan for Girls to keep "Blue Theme"
  const COLORS = ['#1E88E5', '#64B5F6'];
  
  // Shades of Blue for Race Chart
  const RACE_COLORS = ['#1565C0', '#1E88E5', '#42A5F5', '#90CAF9', '#BBDEFB'];

  // Custom Tooltip for Pie Chart
  const PieTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-gray-100 shadow-lg rounded-lg text-sm">
          <p className="font-semibold text-gray-700">{payload[0].name}</p>
          <p className="text-primary">{`Jumlah: ${payload[0].value} Orang`}</p>
          <p className="text-gray-500 text-xs">{`${payload[0].payload.percentage}%`}</p>
        </div>
      );
    }
    return null;
  };

  // Custom Tooltip for Donut Chart (Race)
  const RaceTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const total = students.length;
      const percent = total > 0 ? ((payload[0].value / total) * 100).toFixed(1) : 0;
      return (
        <div className="bg-white p-3 border border-blue-100 shadow-lg rounded-lg text-sm">
          <p className="font-semibold text-primary border-b border-gray-100 pb-1 mb-1">{payload[0].name}</p>
          <p className="text-gray-700 font-medium">{`Bilangan: ${payload[0].value} Murid`}</p>
          <p className="text-gray-500 text-xs">{`${percent}%`}</p>
        </div>
      );
    }
    return null;
  };

  // Custom Tooltip for Bar Chart
  const BarTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-blue-100 shadow-lg rounded-lg text-sm">
          <p className="font-semibold text-primary border-b border-gray-100 pb-1 mb-1">{label}</p>
          <p className="text-gray-700 font-medium">{`Bilangan: ${payload[0].value} Murid`}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="animate-fade-in space-y-8">
      
      {/* Section 1: Top Summary Cards */}
      <div>
        <h2 className="text-2xl font-bold text-primary flex items-center gap-2 mb-6">
          <span className="bg-blue-100 p-2 rounded-lg">📊</span> Demografi Murid
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Prominent Total Card */}
            <div className="bg-primary rounded-xl shadow-lg p-6 text-white relative overflow-hidden transform transition hover:-translate-y-1">
                <div className="flex justify-between items-start z-10 relative">
                    <div>
                        <p className="text-blue-100 font-medium mb-1">Jumlah Keseluruhan</p>
                        <h3 className="text-5xl font-bold mt-2">{students.length}</h3>
                        <p className="text-sm text-blue-100 mt-2 opacity-90">Murid Berdaftar</p>
                    </div>
                    <div className="bg-white/20 p-3 rounded-lg backdrop-blur-sm">
                        <Users size={32} className="text-white" />
                    </div>
                </div>
                {/* Decorative Elements */}
                <div className="absolute -bottom-8 -right-8 w-32 h-32 bg-white/10 rounded-full"></div>
                <div className="absolute top-8 left-1/2 w-16 h-16 bg-white/5 rounded-full"></div>
            </div>

            {/* Male Card */}
            <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-blue-500 flex flex-col justify-center relative overflow-hidden">
                <div className="flex justify-between items-center mb-4">
                     <div className="bg-blue-50 p-2 rounded-lg text-blue-600">
                        <User size={24} />
                    </div>
                    <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Murid Lelaki</span>
                </div>
                <div className="flex items-baseline gap-2">
                    <h3 className="text-3xl font-bold text-gray-800">{genderData.find(d => d.name === 'Lelaki')?.value || 0}</h3>
                    <span className="text-sm text-gray-500 font-medium">{genderData.find(d => d.name === 'Lelaki')?.percentage}%</span>
                </div>
                <div className="w-full bg-gray-100 h-1.5 rounded-full mt-3 overflow-hidden">
                    <div className="bg-blue-500 h-full rounded-full" style={{ width: `${genderData.find(d => d.name === 'Lelaki')?.percentage}%` }}></div>
                </div>
            </div>

             {/* Female Card */}
            <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-pink-400 flex flex-col justify-center relative overflow-hidden">
                <div className="flex justify-between items-center mb-4">
                     <div className="bg-pink-50 p-2 rounded-lg text-pink-500">
                        <UserCheck size={24} />
                    </div>
                    <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Murid Perempuan</span>
                </div>
                <div className="flex items-baseline gap-2">
                    <h3 className="text-3xl font-bold text-gray-800">{genderData.find(d => d.name === 'Perempuan')?.value || 0}</h3>
                    <span className="text-sm text-gray-500 font-medium">{genderData.find(d => d.name === 'Perempuan')?.percentage}%</span>
                </div>
                <div className="w-full bg-gray-100 h-1.5 rounded-full mt-3 overflow-hidden">
                    <div className="bg-pink-400 h-full rounded-full" style={{ width: `${genderData.find(d => d.name === 'Perempuan')?.percentage}%` }}></div>
                </div>
            </div>
        </div>
      </div>

      {/* Section 2: Charts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Gender Pie Chart */}
        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100 flex flex-col">
            <h3 className="text-lg font-bold text-gray-700 mb-6 flex items-center gap-2">
                <span className="bg-blue-50 p-1.5 rounded-md text-primary"><PieChartIcon size={20}/></span> 
                Peratusan Jantina
            </h3>
            <div className="flex-1 min-h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={genderData}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={100}
                            paddingAngle={5}
                            dataKey="value"
                            stroke="none"
                        >
                            {genderData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>
                        <Tooltip content={<PieTooltip />} />
                        <Legend verticalAlign="bottom" height={36} iconType="circle" />
                    </PieChart>
                </ResponsiveContainer>
            </div>
        </div>

        {/* Race Donut Chart */}
        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100 flex flex-col">
             <h3 className="text-lg font-bold text-gray-700 mb-6 flex items-center gap-2">
                <span className="bg-blue-50 p-1.5 rounded-md text-primary"><PieChartIcon size={20}/></span> 
                Pecahan Mengikut Bangsa
            </h3>
            <div className="flex-1 min-h-[300px]">
                 {raceData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={raceData}
                                cx="50%"
                                cy="50%"
                                innerRadius={60}
                                outerRadius={100}
                                paddingAngle={2}
                                dataKey="value"
                            >
                                {raceData.map((entry, index) => (
                                    <Cell 
                                      key={`cell-${index}`} 
                                      fill={RACE_COLORS[index % RACE_COLORS.length]} 
                                      stroke="#FFFFFF" 
                                      strokeWidth={2}
                                    />
                                ))}
                            </Pie>
                            <Tooltip content={<RaceTooltip />} />
                            <Legend verticalAlign="bottom" height={36} iconType="circle" />
                        </PieChart>
                    </ResponsiveContainer>
                ) : (
                     <div className="flex items-center justify-center h-full text-gray-400 italic">
                        Tiada data bangsa.
                    </div>
                )}
            </div>
        </div>
      </div>

       {/* Section 3: Bar Chart */}
       <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
            <h3 className="text-lg font-bold text-gray-700 mb-6 flex items-center gap-2">
                <span className="bg-blue-50 p-1.5 rounded-md text-primary"><BarChart3 size={20}/></span> 
                Bilangan Murid Mengikut Kelas
            </h3>
            <div className="w-full h-[350px]">
                {classData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={classData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E0E0E0" />
                            <XAxis 
                                dataKey="name" 
                                axisLine={false} 
                                tickLine={false} 
                                tick={{ fill: '#6B7280', fontSize: 12 }} 
                                dy={10}
                            />
                            <YAxis 
                                axisLine={false} 
                                tickLine={false} 
                                tick={{ fill: '#6B7280', fontSize: 12 }} 
                                allowDecimals={false}
                            />
                            <Tooltip cursor={{ fill: '#F5F9FF' }} content={<BarTooltip />} />
                            <Bar 
                                dataKey="count" 
                                fill="#1E88E5" 
                                radius={[4, 4, 0, 0]} 
                                barSize={50}
                                animationDuration={1500}
                                name="Bilangan Murid"
                            />
                        </BarChart>
                    </ResponsiveContainer>
                ) : (
                    <div className="flex items-center justify-center h-full text-gray-400 italic">
                        Tiada data kelas.
                    </div>
                )}
            </div>
        </div>

    </div>
  );
};

export default Demographics;