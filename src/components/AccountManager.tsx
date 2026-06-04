import React, { useState } from 'react';
import { 
  Users, 
  UserPlus, 
  Trash2, 
  ShieldCheck, 
  User, 
  Key, 
  Search, 
  ShieldAlert, 
  AlertCircle,
  Eye,
  EyeOff,
  Plus,
  X,
  Check
} from 'lucide-react';
import { LoginAccount } from '../types';

interface AccountManagerProps {
  accounts: LoginAccount[];
  currentAccount: LoginAccount | null;
  onAddAccount: (acc: Omit<LoginAccount, 'id' | 'createdAt'>) => boolean;
  onDeleteAccount: (id: string) => void;
  onUpdateAccount: (updated: LoginAccount) => void;
}

export default function AccountManager({ 
  accounts, 
  currentAccount, 
  onAddAccount, 
  onDeleteAccount,
  onUpdateAccount 
}: AccountManagerProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  
  // Form states
  const [username, setUsername] = useState('');
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'admin' | 'user'>('user');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Edit states
  const [editingAccountId, setEditingAccountId] = useState<string | null>(null);
  const [editPassword, setEditPassword] = useState('');
  const [showEditPasswords, setShowEditPasswords] = useState<{ [key: string]: boolean }>({});

  const filteredAccounts = accounts.filter(acc => 
    acc.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
    acc.fullName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const toggleShowPassword = (id: string) => {
    setShowEditPasswords(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!username.trim() || !fullName.trim() || !password.trim()) {
      setErrorMsg('Vui lòng điền đầy đủ tất cả các trường.');
      return;
    }

    if (username.trim().length < 3) {
      setErrorMsg('Tên đăng nhập phải có ít nhất 3 ký tự.');
      return;
    }

    if (password.trim().length < 4) {
      setErrorMsg('Mật khẩu phải chứa ít nhất 4 ký tự.');
      return;
    }

    const successful = onAddAccount({
      username: username.trim(),
      fullName: fullName.trim(),
      role: role,
      password: password.trim()
    });

    if (successful) {
      setSuccessMsg('Tạo tài khoản đăng nhập mới thành công!');
      setUsername('');
      setFullName('');
      setPassword('');
      setRole('user');
      setTimeout(() => {
        setShowAddModal(false);
        setSuccessMsg(null);
      }, 1000);
    } else {
      setErrorMsg('Tên đăng nhập đã tồn tại trong hệ thống. Vui lòng chọn tên khác.');
    }
  };

  const handleUpdatePasswordSubmit = (acc: LoginAccount) => {
    if (!editPassword.trim()) return;
    if (editPassword.trim().length < 4) {
      alert('Mật khẩu mới phải từ 4 ký tự trở lên.');
      return;
    }

    onUpdateAccount({
      ...acc,
      password: editPassword.trim()
    });
    setEditingAccountId(null);
    setEditPassword('');
    alert('Đã cập nhật mật khẩu mới thành công!');
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <div className="flex items-center gap-2 text-emerald-400 font-mono text-xs tracking-widest uppercase mb-1">
            <ShieldCheck size={14} />
            <span>Hành chính mật thiết bị</span>
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Quản Lý Tài Khoản Đăng Nhập</h1>
          <p className="text-slate-400 text-xs mt-0.5">
            Tạo lập, sửa quyền và khóa các tài khoản được phép sử dụng phần mềm Bamboo School. 
          </p>
        </div>

        <button
          onClick={() => {
            setErrorMsg(null);
            setSuccessMsg(null);
            setShowAddModal(true);
          }}
          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer outline-none shadow-lg shadow-emerald-950/15"
        >
          <UserPlus size={14} />
          <span>Thêm tài khoản mới</span>
        </button>
      </div>

      {/* Main Panel and List */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 md:p-6 shadow-xl">
        {/* Search controls */}
        <div className="flex flex-col sm:flex-row gap-3 items-center justify-between mb-6">
          <div className="relative w-full sm:max-w-xs">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
              <Search size={15} />
            </span>
            <input
              type="text"
              placeholder="Tìm theo tên đăng nhập hoặc họ tên..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-9 text-xs text-slate-100 placeholder:text-slate-600 outline-none focus:border-emerald-500 transition-colors"
            />
          </div>

          <div className="flex items-center gap-1.5 text-xs text-slate-400 font-mono">
            <Users size={14} className="text-slate-500" />
            <span>Tổng số: <b className="text-slate-200">{filteredAccounts.length}</b> tài khoản</span>
          </div>
        </div>

        {/* Accounts Table Grid */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-[11px] font-mono uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">Tài khoản (ID)</th>
                <th className="py-3 px-4">Họ và tên</th>
                <th className="py-3 px-4">Vai trò phần mềm</th>
                <th className="py-3 px-4">Mật khẩu lưu trữ</th>
                <th className="py-3 px-4">Ngày khởi tạo</th>
                <th className="py-3 px-4 text-right">Tương tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-xs">
              {filteredAccounts.map((acc) => {
                const isCurrentUser = currentAccount?.id === acc.id;
                const isAdmin = acc.role === 'admin';
                const showPass = showEditPasswords[acc.id] || false;

                return (
                  <tr key={acc.id} className="hover:bg-slate-850/30 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${isAdmin ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-slate-800 text-slate-400 border border-slate-700/50'}`}>
                          <User size={14} />
                        </div>
                        <div>
                          <span className="font-semibold text-slate-100">{acc.username}</span>
                          {isCurrentUser && (
                            <span className="ml-1.5 text-[10px] bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-1.5 py-0.5 rounded font-mono uppercase font-bold text-[9px]">
                              Cá nhân
                            </span>
                          )}
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-slate-300 font-medium">
                      {acc.fullName}
                    </td>

                    <td className="py-3.5 px-4 font-mono">
                      {isAdmin ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-400 bg-emerald-950/20 border border-emerald-500/20 px-2.5 py-1 rounded-lg">
                          <ShieldCheck size={11} />
                          <span>Admin (Quản trị)</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-400 bg-blue-950/20 border border-blue-500/20 px-2.5 py-1 rounded-lg">
                          <User size={11} />
                          <span>User (Người dùng)</span>
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-4">
                      {editingAccountId === acc.id ? (
                        <div className="flex items-center gap-1.5">
                          <input
                            type="text"
                            value={editPassword}
                            onChange={(e) => setEditPassword(e.target.value)}
                            placeholder="Mật khẩu mới..."
                            className="bg-slate-950 border border-slate-800 rounded-lg px-2 py-1 text-xs w-28 text-slate-100 outline-none focus:border-emerald-500"
                          />
                          <button
                            onClick={() => handleUpdatePasswordSubmit(acc)}
                            className="p-1 px-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-[11px] cursor-pointer"
                            title="Xác nhận lưu mật khẩu mới"
                          >
                            <Check size={11} />
                          </button>
                          <button
                            onClick={() => setEditingAccountId(null)}
                            className="p-1 px-1.5 bg-slate-800 hover:bg-slate-700 text-slate-400 rounded text-[11px] cursor-pointer"
                          >
                            <X size={11} />
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-slate-400">
                            {showPass ? acc.password : '••••••••'}
                          </span>
                          <button
                            onClick={() => toggleShowPassword(acc.id)}
                            className="text-slate-600 hover:text-slate-300 outline-none transition-colors"
                            title="Hiển thị mật khẩu"
                          >
                            {showPass ? <EyeOff size={12} /> : <Eye size={12} />}
                          </button>
                          <button
                            onClick={() => {
                              setEditingAccountId(acc.id);
                              setEditPassword(acc.password);
                            }}
                            className="text-[10px] text-slate-500 hover:text-emerald-400 underline font-semibold font-sans ml-1"
                          >
                            Đổi mật khẩu
                          </button>
                        </div>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-slate-500 font-mono text-[11px]">
                      {acc.createdAt}
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      {isCurrentUser ? (
                        <span className="text-[10px] text-slate-500 italic">Đang hoạt động</span>
                      ) : (
                        <button
                          onClick={() => {
                            if (window.confirm(`Bạn có chắc chắn muốn xóa tài khoản "${acc.username}" không? Hành động này không thể hoàn tác.`)) {
                              onDeleteAccount(acc.id);
                            }
                          }}
                          className="p-2 text-slate-600 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-all cursor-pointer inline-flex items-center"
                          title="Xóa tài khoản này ra khỏi hệ thống"
                        >
                          <Trash2 size={13} />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}

              {filteredAccounts.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-500 italic">
                    Không tìm thấy tài khoản nào khớp với bộ lọc tìm kiếm.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modern Pop-up Modal to Add Account */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md shadow-2xl p-6 relative">
            <button
              onClick={() => setShowAddModal(false)}
              className="absolute top-4 right-4 p-1 rounded-xl text-slate-500 hover:text-slate-300 hover:bg-slate-800 transition-colors"
            >
              <X size={18} />
            </button>

            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                <UserPlus size={16} />
              </div>
              <h2 className="text-base font-semibold text-white">Thêm Tài Khoản Đăng Nhập Mới</h2>
            </div>

            {errorMsg && (
              <div className="mb-4 flex items-start gap-2 bg-red-950/20 border border-red-500/30 rounded-xl p-3 text-xs text-red-400">
                <AlertCircle size={14} className="shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            {successMsg && (
              <div className="mb-4 flex items-center gap-2 bg-emerald-950/20 border border-emerald-500/30 rounded-xl p-3 text-xs text-emerald-400">
                <Check size={14} className="shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            <form onSubmit={handleCreate} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                  Tên đăng nhập (Viết liền, không dấu)
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/\s/g, ''))}
                  placeholder="e.g. đôngđt, vynt"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 px-3 text-xs text-slate-100 outline-none focus:border-emerald-500 transition-colors"
                />
              </div>

              <div>
                <label className="block font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                  Họ và tên người sử dụng
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Đỗ Thanh Đông"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 px-3 text-xs text-slate-100 outline-none focus:border-emerald-500 transition-colors"
                />
              </div>

              <div>
                <label className="block font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                  Mật khẩu khởi tạo
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Mật khẩu dài ít nhất 4 ký tự"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 px-3 text-xs text-slate-100 outline-none focus:border-emerald-500 transition-colors"
                />
              </div>

              <div>
                <label className="block font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                  Phân quyền vai trò sử dụng
                </label>
                <div className="grid grid-cols-2 gap-3.5 mt-1">
                  <label className={`flex items-center gap-2.5 p-3 rounded-xl border border-slate-800 cursor-pointer hover:bg-slate-850 transition-all ${role === 'user' ? 'border-emerald-500/40 bg-slate-950' : 'bg-slate-950/20'}`}>
                    <input
                      type="radio"
                      name="role"
                      checked={role === 'user'}
                      onChange={() => setRole('user')}
                      className="accent-emerald-500"
                    />
                    <div>
                      <span className="font-bold text-slate-100 block">User</span>
                      <span className="text-[10px] text-slate-400">Xem và sửa đổi thiết bị</span>
                    </div>
                  </label>

                  <label className={`flex items-center gap-2.5 p-3 rounded-xl border border-slate-800 cursor-pointer hover:bg-slate-850 transition-all ${role === 'admin' ? 'border-emerald-500/40 bg-slate-950' : 'bg-slate-950/20'}`}>
                    <input
                      type="radio"
                      name="role"
                      checked={role === 'admin'}
                      onChange={() => setRole('admin')}
                      className="accent-emerald-500"
                    />
                    <div>
                      <span className="font-bold text-emerald-400 block">Admin</span>
                      <span className="text-[10px] text-slate-400">Toàn quyền bao gồm Tài khoản</span>
                    </div>
                  </label>
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 bg-slate-850 hover:bg-slate-800 text-slate-300 font-semibold py-2.5 rounded-xl cursor-pointer text-center"
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2.5 rounded-xl cursor-pointer text-center shadow-lg shadow-emerald-900/10"
                >
                  Thêm mới
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
