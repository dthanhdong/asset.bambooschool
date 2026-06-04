import React, { useState } from 'react';
import { TreeDeciduous, Lock, User as UserIcon, AlertCircle, Eye, EyeOff, Sun, Moon } from 'lucide-react';
import { LoginAccount } from '../types';

interface LoginScreenProps {
  onLogin: (account: LoginAccount) => void;
  accounts: LoginAccount[];
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
}

export default function LoginScreen({ onLogin, accounts, theme, onToggleTheme }: LoginScreenProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!username.trim() || !password.trim()) {
      setError('Vui lòng nhập đầy đủ tên tài khoản và mật khẩu.');
      return;
    }

    setIsLoading(true);

    // Simulate small smooth loading delay
    setTimeout(() => {
      const foundMatch = accounts.find(
        (acc) =>
          acc.username.toLowerCase() === username.trim().toLowerCase() &&
          acc.password === password
      );

      setIsLoading(false);

      if (foundMatch) {
        onLogin(foundMatch);
      } else {
        setError('Tên đăng nhập hoặc mật khẩu không đúng. Vui lòng thử lại.');
      }
    }, 400);
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-slate-950 px-4 relative overflow-hidden font-sans">
      {/* Theme Toggle Button for Login Screen */}
      <div className="absolute top-6 right-6 z-20">
        <button
          onClick={onToggleTheme}
          className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-emerald-400 cursor-pointer transition-all shadow-md select-none text-xs font-semibold outline-none"
          title={theme === 'dark' ? "Chuyển sang Giao diện Sáng (Độ tương phản cao)" : "Chuyển sang Giao diện Tối"}
        >
          {theme === 'dark' ? (
            <>
              <Sun size={15} className="text-amber-400 animate-spin-slow" />
              <span>Giao diện Sáng</span>
            </>
          ) : (
            <>
              <Moon size={15} className="text-blue-500" />
              <span>Giao diện Tối</span>
            </>
          )}
        </button>
      </div>

      {/* Dynamic Background Gradients */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-emerald-500/5 blur-[120px]" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full bg-blue-500/5 blur-[120px]" />

      <div className="w-full max-w-md z-10">
        {/* Branding Title */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500 flex items-center justify-center shadow-lg shadow-emerald-500/10 mb-4">
            <TreeDeciduous className="text-emerald-400" size={32} />
          </div>
          <h1 className="text-2xl font-bold text-white tracking-wide">HỆ THỐNG BAMBOO SCHOOL_</h1>
          <p className="text-[11px] text-slate-400 font-mono tracking-wider uppercase mt-1">
            Quản Lý &amp; Kiểm Kê Tài Sản Thiết Bị CNTT
          </p>
        </div>

        {/* Card Panel */}
        <div className="bg-slate-900/80 border border-slate-800/80 rounded-2xl p-6 md:p-8 backdrop-blur-xl shadow-2xl">
          <h2 className="text-lg font-semibold text-white mb-6">Đăng nhập tài khoản</h2>

          {error && (
            <div className="mb-4 flex items-start gap-2.5 bg-red-950/20 border border-red-500/30 rounded-xl p-3.5 text-xs text-red-400">
              <AlertCircle size={16} className="shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                Tên đăng nhập
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                  <UserIcon size={16} />
                </span>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Nhập tài khoản (e.g. admin, user)"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 pl-10 pr-4 text-sm text-slate-100 placeholder:text-slate-600 outline-none focus:border-emerald-500 transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                Mật khẩu đăng nhập
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                  <Lock size={16} />
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Nhập mật khẩu truy cập"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 pl-10 pr-10 text-sm text-slate-100 placeholder:text-slate-600 outline-none focus:border-emerald-500 transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-500 hover:text-slate-300 outline-none"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-emerald-600 hover:bg-emerald-555 text-white font-semibold py-2.5 rounded-xl text-sm transition-all shadow-lg shadow-emerald-950/20 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                  <span>Đang kiểm tra...</span>
                </>
              ) : (
                <span>Đăng Nhập Hệ Thống</span>
              )}
            </button>
          </form>

          {/* Quick Info & Demo credentials table */}
          <div className="mt-8 border-t border-slate-800/80 pt-5">
            <p className="text-[10px] uppercase font-bold tracking-wider text-emerald-400 mb-2.5">
              Tài khoản mẫu để thử nghiệm phần mềm:
            </p>
            <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
              <div className="p-2.5 rounded-lg bg-slate-950/50 border border-slate-800/50">
                <span className="text-emerald-400 block font-bold mb-0.5">QUẢN TRỊ VIÊN:</span>
                <span className="text-slate-400">User: <b>admin</b></span><br />
                <span className="text-slate-400">Pass: <b>admin</b></span>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-950/50 border border-slate-800/50">
                <span className="text-blue-400 block font-bold mb-0.5">NGƯỜI DÙNG:</span>
                <span className="text-slate-400">User: <b>user</b></span><br />
                <span className="text-slate-400">Pass: <b>user</b></span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer info (humble and polished) */}
        <p className="text-center text-[11px] text-slate-600 mt-6 select-none font-mono">
          Bản quyền © 2026 Bamboo School Asset System. All rights reserved.
        </p>
      </div>
    </div>
  );
}
