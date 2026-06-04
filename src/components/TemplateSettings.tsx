import React, { useState } from 'react';
import { DocumentTemplate } from '../types';
import { 
  FileText, 
  UserCheck, 
  ShieldCheck, 
  HelpCircle, 
  CheckCircle, 
  Save, 
  Info,
  Building
} from 'lucide-react';

interface TemplateSettingsProps {
  templates: DocumentTemplate[];
  onUpdateTemplate: (template: DocumentTemplate) => void;
}

export default function TemplateSettings({ templates, onUpdateTemplate }: TemplateSettingsProps) {
  // Local states for edit templates (Handover & Return)
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [handoverTitle, setHandoverTitle] = useState(templates.find(t => t.type === 'handover')?.title || '');
  const [handoverSchool, setHandoverSchool] = useState(templates.find(t => t.type === 'handover')?.schoolName || '');
  const [handoverRep, setHandoverRep] = useState(templates.find(t => t.type === 'handover')?.representative || '');
  const [handoverRole, setHandoverRole] = useState(templates.find(t => t.type === 'handover')?.representativeRole || '');
  const [handoverTerms, setHandoverTerms] = useState(templates.find(t => t.type === 'handover')?.generalTerms || '');

  const [returnTitle, setReturnTitle] = useState(templates.find(t => t.type === 'return')?.title || '');
  const [returnSchool, setReturnSchool] = useState(templates.find(t => t.type === 'return')?.schoolName || '');
  const [returnRep, setReturnRep] = useState(templates.find(t => t.type === 'return')?.representative || '');
  const [returnRole, setReturnRole] = useState(templates.find(t => t.type === 'return')?.representativeRole || '');
  const [returnTerms, setReturnTerms] = useState(templates.find(t => t.type === 'return')?.generalTerms || '');

  const handleSave = (type: 'handover' | 'return') => {
    const isHandover = type === 'handover';
    const original = templates.find(t => t.type === type);
    if (!original) return;

    onUpdateTemplate({
      id: original.id,
      type,
      title: isHandover ? handoverTitle : returnTitle,
      schoolName: isHandover ? handoverSchool : returnSchool,
      representative: isHandover ? handoverRep : returnRep,
      representativeRole: isHandover ? handoverRole : returnRole,
      generalTerms: isHandover ? handoverTerms : returnTerms,
    });

    setSuccessMsg(`Đã cập nhật cấu hình ${isHandover ? 'Biên bản bàn giao' : 'Biên bản thu hồi'} thành công!`);
    setTimeout(() => {
      setSuccessMsg(null);
    }, 3000);
  };

  return (
    <div className="space-y-6">
      {/* Overview Block */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider font-mono">Cấu hình in ấn</span>
          <h2 className="text-base font-bold text-slate-100 mt-0.5">Biễn Soạn Bản Mẫu Biên Bản Hành Chính</h2>
          <p className="text-xs text-slate-400 mt-1">Cấu hình các nội dung pháp lý, tên đại diện bên giao và các điều khoản sử dụng khi xuất in biên bản.</p>
        </div>
        {successMsg && (
          <div className="bg-emerald-950 border border-emerald-800 text-emerald-400 px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 animate-pulse">
            <CheckCircle size={14} />
            <span>{successMsg}</span>
          </div>
        )}
      </div>

      {/* Grid of templates */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* TEMPLATE 1: HANDOVER */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-3.5">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-800/80">
              <div className="p-2 bg-emerald-500/15 rounded-lg border border-emerald-500/25 text-emerald-400">
                <FileText size={16} />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-100 leading-tight">Mẫu Biên Bản Bàn Giao Thiết Bị</h4>
                <p className="text-[10px] text-slate-500">Mẫu in ấn sử dụng khi cấp phát, lắp đặt trang bị.</p>
              </div>
            </div>

            {/* School System Header Name */}
            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 font-bold uppercase font-mono">Đơn vị chủ quản hành chính</label>
              <input
                type="text"
                value={handoverSchool}
                onChange={(e) => setHandoverSchool(e.target.value)}
                className="w-full bg-slate-950 border border-slate-850 px-3 py-2 rounded-xl text-xs text-white focus:outline-none"
              />
            </div>

            {/* Document Title Header */}
            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 font-bold uppercase font-mono">Tiêu đề biên bản chính</label>
              <input
                type="text"
                value={handoverTitle}
                onChange={(e) => setHandoverTitle(e.target.value)}
                className="w-full bg-slate-950 border border-slate-850 px-3 py-2 rounded-xl text-xs text-white focus:outline-none"
              />
            </div>

            {/* Representative details Sender (Bên giao) */}
            <div className="grid grid-cols-2 gap-3.5">
              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 font-bold uppercase font-mono">Tên đại diện Bên Giao</label>
                <input
                  type="text"
                  value={handoverRep}
                  onChange={(e) => setHandoverRep(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-850 px-3 py-2 rounded-xl text-xs text-white focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 font-bold uppercase font-mono">Chức danh / Vai trò</label>
                <input
                  type="text"
                  value={handoverRole}
                  onChange={(e) => setHandoverRole(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-850 px-3 py-2 rounded-xl text-xs text-white focus:outline-none"
                />
              </div>
            </div>

            {/* General Legal terms */}
            <div className="space-y-1">
              <div className="flex justify-between items-center">
                <label className="text-[10px] text-slate-400 font-bold uppercase font-mono">Các điều khoản ràng buộc chung</label>
                <span className="text-[9px] text-slate-550">Xuất hiện ở cuối biểu mẫu</span>
              </div>
              <textarea
                value={handoverTerms}
                onChange={(e) => setHandoverTerms(e.target.value)}
                rows={5}
                className="w-full bg-slate-950 border border-slate-850 px-3 py-2.5 rounded-xl text-xs text-white focus:outline-none resize-none leading-relaxed"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-slate-800/80 flex justify-end">
            <button
              onClick={() => handleSave('handover')}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors outline-none"
            >
              <Save size={13} />
              <span>Lưu mẫu bàn giao</span>
            </button>
          </div>
        </div>

        {/* TEMPLATE 2: DEALLOCATION / RETURN */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-3.5">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-800/80">
              <div className="p-2 bg-blue-500/15 rounded-lg border border-blue-500/25 text-blue-400">
                <FileText size={16} />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-100 leading-tight">Mẫu Biên Bản Thu Hồi Thiết Bị</h4>
                <p className="text-[10px] text-slate-500">Mẫu in hành chính sử dụng khi thu hồi, hoàn trả máy tính cũ.</p>
              </div>
            </div>

            {/* School System Header Name */}
            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 font-bold uppercase font-mono">Đơn vị chủ quản hành chính</label>
              <input
                type="text"
                value={returnSchool}
                onChange={(e) => setReturnSchool(e.target.value)}
                className="w-full bg-slate-950 border border-slate-850 px-3 py-2 rounded-xl text-xs text-white focus:outline-none"
              />
            </div>

            {/* Document Title Header */}
            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 font-bold uppercase font-mono">Tiêu đề biên bản chính</label>
              <input
                type="text"
                value={returnTitle}
                onChange={(e) => setReturnTitle(e.target.value)}
                className="w-full bg-slate-950 border border-slate-850 px-3 py-2 rounded-xl text-xs text-white focus:outline-none"
              />
            </div>

            {/* Representative details Sender (Bên nhận thu hồi) */}
            <div className="grid grid-cols-2 gap-3.5">
              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 font-bold uppercase font-mono">Tên đại diện thu nhận</label>
                <input
                  type="text"
                  value={returnRep}
                  onChange={(e) => setReturnRep(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-850 px-3 py-2 rounded-xl text-xs text-white focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 font-bold uppercase font-mono">Chức danh / Vai trò</label>
                <input
                  type="text"
                  value={returnRole}
                  onChange={(e) => setReturnRole(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-850 px-3 py-2 rounded-xl text-xs text-white focus:outline-none"
                />
              </div>
            </div>

            {/* General Legal terms */}
            <div className="space-y-1">
              <div className="flex justify-between items-center">
                <label className="text-[10px] text-slate-400 font-bold uppercase font-mono">Chi tiết quy chế, điều kiện nhận thu hồi</label>
                <span className="text-[9px] text-slate-550">Đóng gói, khấu hao, hao hụt kĩ thuật</span>
              </div>
              <textarea
                value={returnTerms}
                onChange={(e) => setReturnTerms(e.target.value)}
                rows={5}
                className="w-full bg-slate-950 border border-slate-850 px-3 py-2.5 rounded-xl text-xs text-white focus:outline-none resize-none leading-relaxed"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-slate-800/80 flex justify-end">
            <button
              onClick={() => handleSave('return')}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all outline-none"
            >
              <Save size={13} />
              <span>Lưu mẫu thu hồi</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
