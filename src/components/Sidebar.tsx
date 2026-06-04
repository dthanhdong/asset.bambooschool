import React from 'react';
import { 
  LayoutDashboard, 
  Package, 
  Network, 
  ArrowLeftRight, 
  FileText, 
  TreeDeciduous,
  Menu,
  X,
  Settings,
  ShieldCheck,
  LogOut,
  User,
  Sun,
  Moon,
  Database
} from 'lucide-react';
import { LoginAccount } from '../types';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  currentAccount: LoginAccount | null;
  onLogout: () => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
}

export default function Sidebar({ activeTab, setActiveTab, currentAccount, onLogout, theme, onToggleTheme }: SidebarProps) {
  const [isOpen, setIsOpen] = React.useState(false);

  const menuItems = [
    { id: 'dashboard', label: 'Bảng Điều Khiển', icon: LayoutDashboard },
    { id: 'assets', label: 'Danh Mục Tài Sản', icon: Package },
    { id: 'locations', label: 'Vị Trí & Phòng Ban', icon: Network },
    { id: 'users', label: 'Người Phụ Trách', icon: User },
    { id: 'transfers', label: 'Lịch Sử & In Phiếu', icon: ArrowLeftRight },
    { id: 'templates', label: 'Mẫu Biên Bản', icon: FileText },
    { id: 'system-config', label: 'Cấu Hình Danh Mục', icon: Settings },
  ];

  // Only Admin can see Account management & Database admin tabs
  if (currentAccount?.role === 'admin') {
    menuItems.push({ id: 'accounts', label: 'Quản Lý Tài Khoản', icon: ShieldCheck });
    menuItems.push({ id: 'database', label: 'Sao Lưu & Phục Hồi', icon: Database });
  }

  return (
    <>
      {/* Mobile Toggle Button */}
      <div className="lg:hidden fixed top-4 left-4 z-50">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="p-2.5 bg-emerald-600 outline-none text-white rounded-lg shadow-md hover:bg-emerald-700 transition-colors"
          id="btn-mobile-menu"
        >
          {isOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Main Sidebar Panel */}
      <aside
        id="sidebar-container"
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-slate-900 border-r border-slate-800 flex flex-col justify-between transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:h-screen ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col flex-1 py-6 px-4">
          {/* Logo / Header Brand */}
          <div className="flex items-center gap-3 px-2 mb-8">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500 flex items-center justify-center animate-pulse">
              <TreeDeciduous className="text-emerald-400" size={24} />
            </div>
            <div>
              <h1 className="text-white font-bold leading-tight tracking-wide font-sans text-lg">
                Bamboo School
              </h1>
              <span className="text-[10px] text-emerald-400 font-mono tracking-wider uppercase block">
                Asset Management
              </span>
            </div>
          </div>

          {/* Navigation Items */}
          <nav className="space-y-1.5 flex-1">
            {menuItems.map((item) => {
              const IconComponent = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  id={`nav-item-${item.id}`}
                  onClick={() => {
                    setActiveTab(item.id);
                    setIsOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group font-medium text-sm text-left ${
                    isActive
                      ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/15'
                      : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'
                  }`}
                >
                  <IconComponent
                    size={18}
                    className={`transition-colors duration-200 ${
                      isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-100'
                    }`}
                  />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* User Profile Info & Logout */}
          {currentAccount && (
            <div className="mt-4 px-2 pt-4 border-t border-slate-800/85">
              <div className="flex items-center justify-between gap-2 p-2 bg-slate-950/40 border border-slate-800/60 rounded-xl">
                <div className="flex items-center gap-2 truncate">
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
                    <User size={14} />
                  </div>
                  <div className="truncate text-left">
                    <p className="text-xs font-semibold text-slate-200 truncate">{currentAccount.fullName}</p>
                    <p className="text-[10px] text-slate-500 font-mono">
                      {currentAccount.role === 'admin' ? 'Quản trị viên' : 'Người dùng'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={onToggleTheme}
                    className="p-1.5 rounded-lg text-slate-500 hover:text-emerald-400 hover:bg-slate-800/60 cursor-pointer transition-all outline-none"
                    title={theme === 'dark' ? "Chuyển sang Giao diện Sáng (Độ tương phản cao)" : "Chuyển sang Giao diện Tối"}
                  >
                    {theme === 'dark' ? <Sun size={14} className="text-amber-500" /> : <Moon size={14} className="text-blue-500" />}
                  </button>
                  <button
                    onClick={onLogout}
                    className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10 cursor-pointer transition-all outline-none"
                    title="Đăng xuất khỏi hệ thống"
                  >
                    <LogOut size={14} />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Infrastructure Disclaimer & Software Integrity (Clean/Aesthetic - No Telemetry or Noise) */}
          <div className="border-t border-slate-800/80 pt-4 px-2 mt-4">
            <div className="bg-slate-800/40 border border-slate-800 rounded-xl p-3">
              <p className="text-[10px] text-emerald-400 font-bold mb-1 tracking-wider uppercase">
                Trụ sở chính
              </p>
              <p className="text-[11px] text-slate-400 leading-relaxed font-sans">
                Hệ thống Trường TH, THCS và THPT Tre Việt
              </p>
              <div className="mt-2.5 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                <span className="text-[10px] text-slate-500 font-mono">
                  Hệ thống bảo mật mạng nội bộ
                </span>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Underlay Backdrop for Mobile */}
      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          className="lg:hidden fixed inset-0 bg-black/60 z-30 transition-opacity backdrop-blur-xs"
        />
      )}
    </>
  );
}
