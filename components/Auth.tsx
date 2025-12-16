import React, { useState } from 'react';
import { User, UserRole } from '../types';
import { User as UserIcon, Lock, LogIn, UserPlus, ArrowLeft, ShieldCheck } from 'lucide-react';

interface AuthProps {
  onLogin: (user: User) => void;
  logoUrl?: string | null;
}

const Auth: React.FC<AuthProps> = ({ onLogin, logoUrl }) => {
  const [view, setView] = useState<'LOGIN' | 'REGISTER' | 'RESET'>('LOGIN');
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    name: '',
    role: 'warden' as UserRole,
    confirmPassword: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    // Simulate Login Check
    const storedUsers = JSON.parse(localStorage.getItem('asrama_users') || '[]');
    
    // Default admin for first time use
    if (formData.username === 'admin' && formData.password === 'admin123') {
      onLogin({ username: 'admin', name: 'Administrator', role: 'admin' });
      return;
    }

    const user = storedUsers.find((u: any) => u.username === formData.username && u.password === formData.password);
    
    if (user) {
      onLogin(user);
    } else {
      setError('Nama pengguna atau kata laluan salah.');
    }
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      setError('Kata laluan tidak sepadan.');
      return;
    }
    
    const newUser = {
      username: formData.username,
      password: formData.password,
      name: formData.name,
      role: formData.role
    };

    const storedUsers = JSON.parse(localStorage.getItem('asrama_users') || '[]');
    if (storedUsers.find((u: any) => u.username === formData.username)) {
      setError('Nama pengguna telah wujud.');
      return;
    }

    localStorage.setItem('asrama_users', JSON.stringify([...storedUsers, newUser]));
    setSuccess('Pendaftaran berjaya! Sila log masuk.');
    setTimeout(() => {
      setSuccess('');
      setView('LOGIN');
    }, 1500);
  };

  const handleReset = (e: React.FormEvent) => {
    e.preventDefault();
    setSuccess('Pautan set semula kata laluan telah dihantar ke e-mel pentadbir.');
    setTimeout(() => {
        setView('LOGIN');
        setSuccess('');
    }, 2000);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-secondary p-4">
      <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md animate-fade-in border-t-4 border-primary">
        <div className="text-center mb-8">
          <div className="bg-blue-50 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-4 overflow-hidden border-4 border-blue-50 shadow-sm">
            {logoUrl ? (
                <img src={logoUrl} alt="Logo Sekolah" className="w-full h-full object-contain p-1" />
            ) : (
                <ShieldCheck className="text-primary w-10 h-10" />
            )}
          </div>
          <h1 className="text-2xl font-bold text-primary">Sistem Asrama</h1>
          <p className="text-gray-500 text-sm">SK Tatau</p>
        </div>

        {error && <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm mb-4">{error}</div>}
        {success && <div className="bg-green-50 text-green-600 p-3 rounded-lg text-sm mb-4">{success}</div>}

        {view === 'LOGIN' && (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nama Pengguna</label>
              <div className="relative">
                <UserIcon className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
                <input
                  name="username"
                  type="text"
                  required
                  placeholder="Contoh: admin"
                  className="pl-10 w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                  onChange={handleChange}
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Kata Laluan</label>
              <div className="relative">
                <Lock className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
                <input
                  name="password"
                  type="password"
                  required
                  placeholder="••••••••"
                  className="pl-10 w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                  onChange={handleChange}
                />
              </div>
            </div>
            <div className="flex justify-between items-center text-sm">
              <label className="flex items-center text-gray-600">
                <input type="checkbox" className="mr-2 rounded text-primary" /> Ingat saya
              </label>
              <button type="button" onClick={() => setView('RESET')} className="text-primary hover:underline">Lupa kata laluan?</button>
            </div>
            <button type="submit" className="w-full bg-primary text-white py-2.5 rounded-lg hover:bg-blue-700 transition flex items-center justify-center gap-2 font-medium">
              <LogIn size={18} /> Log Masuk
            </button>
            <div className="text-center mt-4 text-sm text-gray-600">
              Belum ada akaun? <button type="button" onClick={() => setView('REGISTER')} className="text-primary font-medium hover:underline">Daftar sini</button>
            </div>
          </form>
        )}

        {view === 'REGISTER' && (
          <form onSubmit={handleRegister} className="space-y-4">
             <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nama Penuh</label>
              <input
                name="name"
                type="text"
                required
                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none"
                onChange={handleChange}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nama Pengguna</label>
              <input
                name="username"
                type="text"
                required
                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none"
                onChange={handleChange}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Peranan</label>
              <select
                name="role"
                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none"
                onChange={handleChange}
                value={formData.role}
              >
                <option value="warden">Warden</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Kata Laluan</label>
                <input
                  name="password"
                  type="password"
                  required
                  className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none"
                  onChange={handleChange}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Sahkan</label>
                <input
                  name="confirmPassword"
                  type="password"
                  required
                  className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none"
                  onChange={handleChange}
                />
              </div>
            </div>
            <button type="submit" className="w-full bg-primary text-white py-2.5 rounded-lg hover:bg-blue-700 transition flex items-center justify-center gap-2 font-medium">
              <UserPlus size={18} /> Daftar Akaun
            </button>
            <div className="text-center mt-2">
              <button type="button" onClick={() => setView('LOGIN')} className="text-gray-500 text-sm hover:text-primary flex items-center justify-center gap-1 mx-auto">
                <ArrowLeft size={14} /> Kembali ke Log Masuk
              </button>
            </div>
          </form>
        )}

        {view === 'RESET' && (
          <form onSubmit={handleReset} className="space-y-4">
            <p className="text-sm text-gray-600 mb-4">Masukkan nama pengguna anda. Kami akan menghantar pautan untuk menetapkan semula kata laluan.</p>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nama Pengguna</label>
              <input
                name="username"
                type="text"
                required
                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none"
              />
            </div>
            <button type="submit" className="w-full bg-primary text-white py-2.5 rounded-lg hover:bg-blue-700 transition font-medium">
              Hantar Pautan
            </button>
            <div className="text-center mt-2">
              <button type="button" onClick={() => setView('LOGIN')} className="text-gray-500 text-sm hover:text-primary flex items-center justify-center gap-1 mx-auto">
                <ArrowLeft size={14} /> Batal
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default Auth;