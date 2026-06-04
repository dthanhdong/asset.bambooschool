import React, { useState, useRef } from 'react';
import { 
  Database, 
  Download, 
  Upload, 
  AlertTriangle, 
  CheckCircle2, 
  FileJson, 
  Layers, 
  RefreshCw, 
  Trash2,
  Calendar,
  Check,
  X,
  FileSpreadsheet
} from 'lucide-react';
import { 
  Asset, 
  Category, 
  Campus, 
  Department, 
  Room, 
  User, 
  TransferLog, 
  DocumentTemplate, 
  LoginAccount 
} from '../types';

interface DatabaseBackupProps {
  assets: Asset[];
  categories: Category[];
  campuses: Campus[];
  departments: Department[];
  rooms: Room[];
  users: User[];
  transferLogs: TransferLog[];
  templates: DocumentTemplate[];
  accounts: LoginAccount[];
  currentAccount: LoginAccount | null;
  onRestore: (data: {
    assets?: Asset[];
    categories?: Category[];
    campuses?: Campus[];
    departments?: Department[];
    rooms?: Room[];
    users?: User[];
    transferLogs?: TransferLog[];
    templates?: DocumentTemplate[];
    accounts?: LoginAccount[];
  }, mode: 'overwrite' | 'merge') => void;
  onResetDatabase: () => void;
}

interface BackupPayload {
  version: string;
  timestamp: string;
  author: string;
  assets: Asset[];
  categories: Category[];
  campuses: Campus[];
  departments: Department[];
  rooms: Room[];
  users: User[];
  transferLogs: TransferLog[];
  templates: DocumentTemplate[];
  accounts: LoginAccount[];
}

export default function DatabaseBackup({
  assets,
  categories,
  campuses,
  departments,
  rooms,
  users,
  transferLogs,
  templates,
  accounts,
  currentAccount,
  onRestore,
  onResetDatabase
}: DatabaseBackupProps) {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [parsedData, setParsedData] = useState<BackupPayload | null>(null);
  const [parseError, setParseError] = useState<string | null>(null);
  const [restoreMode, setRestoreMode] = useState<'overwrite' | 'merge'>('overwrite');
  const [isProcessing, setIsProcessing] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error', text: string } | null>(null);
  const [showConfirmReset, setShowConfirmReset] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Export current DB to JSON
  const handleExport = () => {
    try {
      const now = new Date();
      const timestampString = now.toLocaleString('vi-VN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      }).replace(/\//g, '-');

      const backupObject: BackupPayload = {
        version: "3.2",
        timestamp: timestampString,
        author: currentAccount?.fullName || "Admin",
        assets,
        categories,
        campuses,
        departments,
        rooms,
        users,
        transferLogs,
        templates,
        accounts
      };

      const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
        JSON.stringify(backupObject, null, 2)
      )}`;
      
      const downloadAnchor = document.createElement('a');
      const sanitizedDate = now.toISOString().slice(0, 10);
      downloadAnchor.setAttribute('href', jsonString);
      downloadAnchor.setAttribute('download', `BambooSchool_Asset_Backup_${sanitizedDate}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();

      setStatusMsg({
        type: 'success',
        text: 'Đã sao lưu cấu trúc & dữ liệu hệ thống thành công!'
      });
      setTimeout(() => setStatusMsg(null), 4000);
    } catch (e: any) {
      setStatusMsg({
        type: 'error',
        text: `Lỗi xuất tập tin: ${e.message}`
      });
    }
  };

  // Drag and drop events
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const validateAndParseJSON = (file: File) => {
    setSelectedFile(file);
    setParseError(null);
    setParsedData(null);
    setStatusMsg(null);

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target?.result as string;
        const parsed = JSON.parse(text);

        // Simple structure validation to verify it's a Bamboo backup
        const hasRequiredKeys = 
          Array.isArray(parsed.assets) || 
          Array.isArray(parsed.campuses) || 
          Array.isArray(parsed.categories) ||
          Array.isArray(parsed.accounts);

        if (!hasRequiredKeys) {
          throw new Error("định dạng không hợp lệ hoặc thiếu thông tin cấu trúc dữ liệu Bamboo School.");
        }

        setParsedData(parsed);
      } catch (err: any) {
        setParseError(`Tập tin JSON lỗi hoặc không khớp định dạng: ${err.message}`);
        setSelectedFile(null);
      }
    };
    reader.readAsText(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.type !== 'application/json' && !file.name.endsWith('.json')) {
        setParseError("Chỉ chấp nhận tập tin sao lưu dạng cấu trúc JSON (.json).");
        return;
      }
      validateAndParseJSON(file);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      validateAndParseJSON(e.target.files[0]);
    }
  };

  const triggerFileSelect = () => {
    fileInputRef.current?.click();
  };

  const clearSelectedFile = () => {
    setSelectedFile(null);
    setParsedData(null);
    setParseError(null);
  };

  const handleRestoreSubmit = () => {
    if (!parsedData) return;

    setIsProcessing(true);
    setTimeout(() => {
      try {
        onRestore({
          assets: parsedData.assets,
          categories: parsedData.categories,
          campuses: parsedData.campuses,
          departments: parsedData.departments,
          rooms: parsedData.rooms,
          users: parsedData.users,
          transferLogs: parsedData.transferLogs,
          templates: parsedData.templates,
          accounts: parsedData.accounts
        }, restoreMode);

        setStatusMsg({
          type: 'success',
          text: restoreMode === 'overwrite' 
            ? 'Khôi phục (ghi đè) dữ liệu thành công! Toàn bộ cơ sở dữ liệu đã đồng bộ.'
            : 'Đồng hợp gộp dữ liệu thành công! Đã bổ sung các thiết bị & danh mục mới.'
        });

        clearSelectedFile();
      } catch (err: any) {
        setStatusMsg({
          type: 'error',
          text: `Đã xảy ra lỗi khi nạp dữ liệu: ${err.message}`
        });
      } finally {
        setIsProcessing(false);
      }
    }, 800);
  };

  const handleResetConfirm = () => {
    onResetDatabase();
    setShowConfirmReset(false);
    setStatusMsg({
      type: 'success',
      text: 'Đã xoá trắng toàn bộ cơ sở dữ liệu thành công! Tất cả tài sản, danh mục và người phụ trách đã được dọn dẹp sạch sẽ.'
    });
    setTimeout(() => setStatusMsg(null), 4000);
  };

  return (
    <div className="space-y-6 font-sans text-slate-100">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <div className="flex items-center gap-2 text-emerald-400 font-mono text-xs tracking-widest uppercase mb-1">
            <Database size={14} />
            <span>QUẢN TRỊ VIÊN HỆ THỐNG</span>
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Sao Lưu &amp; Phục Hồi Dữ Liệu</h1>
          <p className="text-slate-400 text-xs mt-0.5">
            Xuất toàn bộ cơ sở dữ liệu thiết bị, nhật ký bàn giao hoặc nạp tệp khôi phục khi chuyển giao cơ sở trường học.
          </p>
        </div>
      </div>

      {/* Global Status Message */}
      {statusMsg && (
        <div className={`p-4 rounded-xl flex items-start gap-3 border transition-all ${
          statusMsg.type === 'success' 
            ? 'bg-emerald-950/20 border-emerald-500/30 text-emerald-400' 
            : 'bg-red-950/20 border-red-500/30 text-red-500'
        }`}>
          <CheckCircle2 size={18} className="shrink-0 mt-0.5" />
          <div>
            <p className="text-xs font-semibold leading-normal">{statusMsg.text}</p>
          </div>
        </div>
      )}

      {/* Cards Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Side: Backup (Export) Section */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          <div className="bg-slate-905 bg-slate-900 border border-slate-800 rounded-2xl p-5 md:p-6 shadow-xl flex flex-col justify-between h-full">
            <div>
              <div className="flex items-center gap-2.5 mb-4">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                  <Download size={18} />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-white">Xuất tập tin Sao lưu (.json)</h2>
                  <p className="text-[11px] text-slate-400">Tải dữ liệu tức thời và lưu trữ ngoại tuyến</p>
                </div>
              </div>

              <div className="space-y-4 my-5 bg-slate-950/60 rounded-xl p-4 border border-slate-800/80">
                <h3 className="text-[11px] tracking-wide font-semibold text-slate-400 font-mono uppercase">
                  Thống kê bản sao lưu hiện tại:
                </h3>
                
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="p-2.5 bg-slate-900/50 border border-slate-800/40 rounded-lg">
                    <span className="text-slate-500 block text-[10px] uppercase font-bold">Thiết bị CNTT</span>
                    <span className="text-sm font-extrabold text-slate-200">{assets.length}</span>
                  </div>
                  <div className="p-2.5 bg-slate-900/50 border border-slate-800/40 rounded-lg">
                    <span className="text-slate-500 block text-[10px] uppercase font-bold">Biên bản chuyển</span>
                    <span className="text-sm font-extrabold text-slate-200">{transferLogs.length}</span>
                  </div>
                  <div className="p-2.5 bg-slate-900/50 border border-slate-800/40 rounded-lg">
                    <span className="text-slate-500 block text-[10px] uppercase font-bold">Cấp cơ sở (Campus)</span>
                    <span className="text-sm font-extrabold text-slate-200">{campuses.length}</span>
                  </div>
                  <div className="p-2.5 bg-slate-900/50 border border-slate-800/40 rounded-lg">
                    <span className="text-slate-500 block text-[10px] uppercase font-bold">Phòng ban / Lớp</span>
                    <span className="text-sm font-extrabold text-slate-200">{rooms.length}</span>
                  </div>
                  <div className="p-2.5 bg-slate-900/50 border border-slate-800/40 rounded-lg col-span-2">
                    <span className="text-slate-500 block text-[10px] uppercase font-bold">Tài khoản đăng nhập</span>
                    <span className="text-sm font-extrabold text-emerald-400 flex items-center gap-1">
                      {accounts.length}
                      <span className="text-[10px] font-normal text-slate-500">(Bao gồm admin &amp; user)</span>
                    </span>
                  </div>
                </div>
              </div>

              <div className="text-[11px] text-slate-500 leading-relaxed space-y-1 mt-4">
                <p>💡 <b>Khuyên dùng:</b> Nên thực hiện sao lưu định kỳ tối thiểu mỗi tháng một lần, hoặc trước khi cài đặt lại thiết bị mạng, di chuyển văn phòng.</p>
                <p>📁 Bản sao lưu được đóng gói dưới định dạng JSON an toàn, tương thích tuyệt đối với mọi trình duyệt.</p>
              </div>
            </div>

            <button
              onClick={handleExport}
              className="mt-6 w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all shadow-lg shadow-emerald-950/20 flex items-center justify-center gap-2 cursor-pointer outline-none"
            >
              <Download size={14} />
              <span>Tải Xuống Bản Sao Lưu Dữ Liệu</span>
            </button>
          </div>
        </div>

        {/* Right Side: Restore (Import) / Reset Section */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 md:p-6 shadow-xl">
            <div className="flex items-center justify-between col-span-2 mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
                  <Upload size={18} />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-white">Nạp tệp khôi phục (.json)</h2>
                  <p className="text-[11px] text-slate-400">Đồng bộ lại tài sản bằng tệp đã lưu trước đó</p>
                </div>
              </div>
            </div>

            {/* Drag & Drop Zone */}
            {!parsedData ? (
              <div
                onDragEnter={handleDrag}
                onDragOver={handleDrag}
                onDragLeave={handleDrag}
                onDrop={handleDrop}
                onClick={triggerFileSelect}
                className={`border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-all ${
                  dragActive 
                    ? 'border-emerald-500 bg-emerald-950/10' 
                    : 'border-slate-800 bg-slate-950/40 hover:bg-slate-850/20 hover:border-slate-700'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json"
                  onChange={handleFileSelect}
                  className="hidden"
                />

                <FileJson className="text-slate-600 mb-3" size={36} />
                <p className="text-xs font-semibold text-slate-300">
                  Kéo thả tập tin .json sao lưu vào đây
                </p>
                <p className="text-[11px] text-slate-500 mt-1 font-mono">
                  hoặc bấm để duyệt tệp từ máy tính
                </p>
                <div className="mt-4 px-3 py-1 bg-slate-900 border border-slate-800 rounded-lg text-[10px] text-slate-500 tracking-wide uppercase font-bold">
                  Bản sao lưu Bamboo School
                </div>
                {parseError && (
                  <div className="mt-4 text-xs text-red-500 font-medium">
                    ⚠️ {parseError}
                  </div>
                )}
              </div>
            ) : (
              /* If data is uploaded & parsed -> Show Preview of file contents */
              <div className="space-y-4">
                <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-4">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2.5 mb-3">
                    <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                      <Check size={14} className="text-emerald-400" />
                      <span>Đọc tệp tin thành công:</span>
                      <span className="font-mono text-emerald-400 font-bold bg-emerald-950/30 border border-emerald-500/20 px-2 py-0.5 rounded text-[10px]">
                        {selectedFile?.name}
                      </span>
                    </span>
                    <button
                      onClick={clearSelectedFile}
                      className="text-[10px] text-slate-500 hover:text-slate-300 flex items-center gap-0.5 font-mono cursor-pointer uppercase font-bold"
                    >
                      <X size={10} />
                      Hủy bỏ
                    </button>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-xs mb-3 font-mono">
                    <div className="p-2 rounded-lg bg-slate-905 bg-slate-900 border border-slate-805 border-slate-800/50">
                      <span className="text-slate-500 block text-[9px] uppercase font-bold">Tài sản (Tệp)</span>
                      <span className="text-slate-200 font-bold">{parsedData.assets?.length || 0} mục</span>
                    </div>
                    <div className="p-2 rounded-lg bg-slate-905 bg-slate-900 border border-slate-850 border-slate-800/50">
                      <span className="text-slate-500 block text-[9px] uppercase font-bold">Cơ sở trường</span>
                      <span className="text-slate-200 font-bold">{parsedData.campuses?.length || 0} mục</span>
                    </div>
                    <div className="p-2 rounded-lg bg-slate-905 bg-slate-900 border border-slate-850 border-slate-800/50">
                      <span className="text-slate-500 block text-[9px] uppercase font-bold">Trưởng phòng</span>
                      <span className="text-slate-200 font-bold">{parsedData.users?.length || 0} mục</span>
                    </div>
                    <div className="p-2 rounded-lg bg-slate-905 bg-slate-900 border border-slate-850 border-slate-800/50">
                      <span className="text-slate-500 block text-[9px] uppercase font-bold">Nhật ký bàn giao</span>
                      <span className="text-slate-200 font-bold">{parsedData.transferLogs?.length || 0} mục</span>
                    </div>
                    <div className="p-2 rounded-lg bg-slate-905 bg-slate-900 border border-slate-850 border-slate-800/50">
                      <span className="text-slate-500 block text-[9px] uppercase font-bold">Mẫu biên bản</span>
                      <span className="text-slate-200 font-bold">{parsedData.templates?.length || 0} mục</span>
                    </div>
                    <div className="p-2 rounded-lg bg-slate-905 bg-slate-900 border border-slate-850 border-slate-800/50">
                      <span className="text-slate-500 block text-[9px] uppercase font-bold">Người tạo tệp</span>
                      <span className="text-emerald-400 font-bold truncate block" title={parsedData.author}>
                        {parsedData.author || 'Không rõ'}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 text-[10px] text-slate-500 mt-2">
                    <Calendar size={12} />
                    <span>Thời điểm đóng gói: <b>{parsedData.timestamp || 'N/A'}</b></span>
                  </div>
                </div>

                {/* Restoring Mode Select */}
                <div className="space-y-2">
                  <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wide">
                    Phương Thức Nạp Phục Hồi:
                  </label>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <label className={`flex items-start gap-2.5 p-3 rounded-xl border cursor-pointer transition-all ${
                      restoreMode === 'overwrite' 
                        ? 'border-red-500/40 bg-red-950/5' 
                        : 'border-slate-800 bg-slate-950/20 hover:bg-slate-850/20'
                    }`}>
                      <input
                        type="radio"
                        name="restoreMode"
                        checked={restoreMode === 'overwrite'}
                        onChange={() => setRestoreMode('overwrite')}
                        className="accent-red-500 mt-0.5"
                      />
                      <div className="text-xs">
                        <span className={`font-bold block ${restoreMode === 'overwrite' ? 'text-red-400' : 'text-slate-200'}`}>
                          Ghi Đè Hoàn Toàn (Overwrite)
                        </span>
                        <span className="text-[10px] text-slate-500 leading-normal block mt-0.5">
                          Xóa toàn bộ dữ liệu hiện tại trước, nạp chính xác trạng thái trong tệp. Phù hợp khôi phục thảm họa, chuyển vùng.
                        </span>
                      </div>
                    </label>

                    <label className={`flex items-start gap-2.5 p-3 rounded-xl border cursor-pointer transition-all ${
                      restoreMode === 'merge' 
                        ? 'border-emerald-500/40 bg-emerald-950/5' 
                        : 'border-slate-800 bg-slate-950/20 hover:bg-slate-850/20'
                    }`}>
                      <input
                        type="radio"
                        name="restoreMode"
                        checked={restoreMode === 'merge'}
                        onChange={() => setRestoreMode('merge')}
                        className="accent-emerald-500 mt-0.5"
                      />
                      <div className="text-xs">
                        <span className={`font-bold block ${restoreMode === 'merge' ? 'text-emerald-400' : 'text-slate-200'}`}>
                          Gộp Thông Minh (Smart Merge)
                        </span>
                        <span className="text-[10px] text-slate-500 leading-normal block mt-0.5">
                          Không xóa dữ liệu hiện có. Chỉ thêm những thiết bị và nhật ký mới từ tệp, cập nhật nếu trùng khớp khoá ID.
                        </span>
                      </div>
                    </label>
                  </div>
                </div>

                {/* Warning Card */}
                <div className={`p-3.5 rounded-xl border flex items-start gap-2.5 text-[11px] leading-relaxed ${
                  restoreMode === 'overwrite'
                    ? 'bg-red-950/20 border-red-500/30 text-slate-300'
                    : 'bg-emerald-950/15 border-emerald-500/25 text-slate-300'
                }`}>
                  <AlertTriangle className={restoreMode === 'overwrite' ? 'text-red-500 shrink-0 mt-0.5' : 'text-emerald-500 shrink-0 mt-0.5'} size={15} />
                  <div>
                    {restoreMode === 'overwrite' ? (
                      <p>
                        <b className="text-red-400">CẢNH BÁO NGUY HIỂM:</b> Bạn đang chọn chế độ ghi đè. Hành động này sẽ
                        <b> xóa và thay thế hoàn toàn</b> tất cả các thiết bị, phòng ban, biên bản và các tài khoản người dùng hiển thị hiện thời trên hệ thống. Không thể hoàn tác sau khi thực hiện.
                      </p>
                    ) : (
                      <p>
                        <b>Lưu ý chế độ Gộp:</b> Hệ thống sẽ duyệt qua các mục. Mọi thiết bị hoặc phòng ban có cùng mã nhận diện ID trùng lắp sẽ được cập nhập sửa đổi từ tệp bản sao; các mã ID mới lạ sẽ được nạp tiếp nối mà không ảnh hưởng dữ liệu đang có.
                      </p>
                    )}
                  </div>
                </div>

                {/* Action Submit Area */}
                <div className="flex gap-3">
                  <button
                    onClick={clearSelectedFile}
                    className="flex-1 bg-slate-850 hover:bg-slate-800 text-slate-300 font-semibold py-2.5 rounded-xl cursor-pointer text-xs"
                    disabled={isProcessing}
                  >
                    Hủy bỏ
                  </button>
                  <button
                    onClick={() => {
                      const confirmText = restoreMode === 'overwrite'
                        ? 'CẢNH BÁO: Thao tác này sẽ xóa sạch dữ liệu hiện thời để thay thế bằng tệp khôi phục.\nBạn có thật sự muốn tiến hành ĐẦY ĐỦ không?'
                        : 'Bạn có chắc chắn muốn tiến hành Gộp thông minh dữ liệu hiện tại từ tập tin này không?';
                      if (window.confirm(confirmText)) {
                        handleRestoreSubmit();
                      }
                    }}
                    className={`flex-[2] text-white font-semibold py-2.5 rounded-xl cursor-pointer text-xs flex items-center justify-center gap-1.5 ${
                      restoreMode === 'overwrite' 
                        ? 'bg-red-600 hover:bg-red-700' 
                        : 'bg-emerald-600 hover:bg-emerald-700'
                    }`}
                    disabled={isProcessing}
                  >
                    {isProcessing ? (
                      <>
                        <div className="w-3.5 h-3.5 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                        <span>Đang khôi phục...</span>
                      </>
                    ) : (
                      <>
                        <RefreshCw size={12} />
                        <span>Khởi Chạy Tiến Trình Phục Hồi</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Reset Factory Database block */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 md:p-6 shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="space-y-1">
                <h3 className="text-xs font-bold text-red-400 uppercase tracking-wider flex items-center gap-1.5">
                  <AlertTriangle size={14} className="text-red-500" />
                  Xoá Trắng Cơ Sở Dữ Liệu (Database Wipe)
                </h3>
                <p className="text-[11px] text-slate-400 leading-normal max-w-md">
                  Dọn sạch hoàn toàn các bản ghi tài sản, phòng ban, cơ sở và người phụ trách hiện tại để thiết lập lại dữ liệu mới từ đầu. Hệ thống sẽ giữ lại một tài khoản Quản trị mẫu (admin/admin) để duy trì khả năng truy cập.
                </p>
              </div>

              {!showConfirmReset ? (
                <button
                  onClick={() => setShowConfirmReset(true)}
                  className="px-4 py-2.5 bg-red-950/30 hover:bg-red-950/80 border border-red-500/20 text-red-400 hover:text-white text-xs font-semibold rounded-xl cursor-pointer transition-colors whitespace-nowrap"
                >
                  Thiết Lập Lại
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setShowConfirmReset(false)}
                    className="p-2 px-3 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white rounded-lg text-[10px] uppercase font-bold tracking-wide"
                  >
                    Không Xóa
                  </button>
                  <button
                    onClick={handleResetConfirm}
                    className="p-2 px-3 bg-red-600 hover:bg-red-700 text-white rounded-lg text-[10px] uppercase font-bold tracking-wide flex items-center gap-1"
                  >
                    <Trash2 size={11} />
                    Xác Nhận Xoá Hết
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
