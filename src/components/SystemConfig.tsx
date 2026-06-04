import React, { useState, useMemo } from 'react';
import { Category, Campus, Asset, Department, Room } from '../types';
import { 
  Building, 
  Layers, 
  Plus, 
  Edit2, 
  Trash2, 
  Check, 
  X, 
  MapPin, 
  AlertTriangle, 
  Info,
  Laptop,
  Monitor,
  Tv,
  Projector,
  Camera,
  Wifi,
  Smartphone,
  Printer,
  Cpu,
  HardDrive,
  Tablet,
  FolderOpen
} from 'lucide-react';

// Maps dynamic string to Lucide React component
const renderCategoryIcon = (iconName: string, size = 18, className = '') => {
  switch (iconName?.toLowerCase()) {
    case 'laptop':
      return <Laptop size={size} className={className} />;
    case 'monitor':
    case 'pc':
      return <Monitor size={size} className={className} />;
    case 'tv':
    case 'lcd':
      return <Tv size={size} className={className} />;
    case 'projector':
      return <Projector size={size} className={className} />;
    case 'camera':
      return <Camera size={size} className={className} />;
    case 'wifi':
    case 'network':
      return <Wifi size={size} className={className} />;
    case 'smartphone':
      return <Smartphone size={size} className={className} />;
    case 'printer':
      return <Printer size={size} className={className} />;
    case 'cpu':
      return <Cpu size={size} className={className} />;
    case 'harddrive':
      return <HardDrive size={size} className={className} />;
    case 'tablet':
      return <Tablet size={size} className={className} />;
    default:
      return <Layers size={size} className={className} />;
  }
};

const AVAILABLE_ICONS = [
  { name: 'Laptop', label: 'Laptop' },
  { name: 'Monitor', label: 'Màn hình/PC' },
  { name: 'Tv', label: 'Tivi/LCD' },
  { name: 'Projector', label: 'Máy chiếu' },
  { name: 'Camera', label: 'Máy ảnh/Camera' },
  { name: 'Wifi', label: 'Thiết bị mạng' },
  { name: 'Smartphone', label: 'Điện thoại' },
  { name: 'Tablet', label: 'Máy tính bảng' },
  { name: 'Printer', label: 'Máy in/Scan' },
  { name: 'Cpu', label: 'Vi xử lý/Server' },
  { name: 'HardDrive', label: 'Ổ cứng/Lưu trữ' },
  { name: 'Layers', label: 'Khác/Hệ thống' }
];

interface SystemConfigProps {
  categories: Category[];
  campuses: Campus[];
  assets: Asset[];
  departments: Department[];
  rooms: Room[];
  onAddCategory: (cat: Omit<Category, 'id'>) => void;
  onUpdateCategory: (cat: Category) => void;
  onDeleteCategory: (id: string) => void;
  onAddCampus: (cam: Omit<Campus, 'id'>) => void;
  onUpdateCampus: (cam: Campus) => void;
  onDeleteCampus: (id: string) => void;
}

export default function SystemConfig({
  categories,
  campuses,
  assets,
  departments,
  rooms,
  onAddCategory,
  onUpdateCategory,
  onDeleteCategory,
  onAddCampus,
  onUpdateCampus,
  onDeleteCampus
}: SystemConfigProps) {
  // Local notification state
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

  // Category management UI state
  const [newCatName, setNewCatName] = useState('');
  const [newCatIcon, setNewCatIcon] = useState('Laptop');
  const [newCatIsQuantityBased, setNewCatIsQuantityBased] = useState(false);
  
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [editCatName, setEditCatName] = useState('');
  const [editCatIcon, setEditCatIcon] = useState('Laptop');
  const [editCatIsQuantityBased, setEditCatIsQuantityBased] = useState(false);

  // Campus management UI state
  const [newCamName, setNewCamName] = useState('');
  const [newCamAddress, setNewCamAddress] = useState('');

  const [editingCamId, setEditingCamId] = useState<string | null>(null);
  const [editCamName, setEditCamName] = useState('');
  const [editCamAddress, setEditCamAddress] = useState('');

  // Safeguard diagnostics counts
  const categoryAssetCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    assets.forEach(a => {
      counts[a.categoryId] = (counts[a.categoryId] || 0) + 1;
    });
    return counts;
  }, [assets]);

  const campusAssetCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    assets.forEach(a => {
      counts[a.campusId] = (counts[a.campusId] || 0) + 1;
    });
    return counts;
  }, [assets]);

  const campusStructureCounts = useMemo(() => {
    const deptCounts: Record<string, number> = {};
    const roomCounts: Record<string, number> = {};
    
    departments.forEach(d => {
      deptCounts[d.campusId] = (deptCounts[d.campusId] || 0) + 1;
    });
    rooms.forEach(r => {
      roomCounts[r.campusId] = (roomCounts[r.campusId] || 0) + 1;
    });

    return { deptCounts, roomCounts };
  }, [departments, rooms]);

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  // --- Category Handlers ---
  const handleCreateCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) {
      showToast('Tên nhóm tài sản không được để trống!', 'error');
      return;
    }
    
    onAddCategory({
      name: newCatName.trim(),
      iconName: newCatIcon,
      isQuantityBased: newCatIsQuantityBased
    });

    showToast(`Đã thêm nhóm tài sản "${newCatName}" thành công!`);
    setNewCatName('');
    setNewCatIcon('Laptop');
    setNewCatIsQuantityBased(false);
  };

  const startEditCategory = (cat: Category) => {
    setEditingCatId(cat.id);
    setEditCatName(cat.name);
    setEditCatIcon(cat.iconName);
    setEditCatIsQuantityBased(cat.isQuantityBased || false);
  };

  const handleSaveEditCategory = (id: string) => {
    if (!editCatName.trim()) {
      showToast('Tên nhóm không được để trống!', 'error');
      return;
    }

    onUpdateCategory({
      id,
      name: editCatName.trim(),
      iconName: editCatIcon,
      isQuantityBased: editCatIsQuantityBased
    });

    showToast('Cập nhật nhóm tài sản thành công!');
    setEditingCatId(null);
  };

  const handleDeleteCategoryRequest = (id: string, name: string) => {
    const count = categoryAssetCounts[id] || 0;
    if (count > 0) {
      showToast(`Không thể xóa! Có ${count} thiết bị đang thuộc nhóm tài sản "${name}"`, 'error');
      return;
    }

    if (window.confirm(`Bạn có chắc chắn muốn xóa nhóm tài sản "${name}" không?`)) {
      onDeleteCategory(id);
      showToast(`Đã xóa nhóm tài sản "${name}"!`);
    }
  };

  // --- Campus Handlers ---
  const handleCreateCampus = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCamName.trim()) {
      showToast('Tên cơ sở không được để trống!', 'error');
      return;
    }
    if (!newCamAddress.trim()) {
      showToast('Địa chỉ cơ sở không được để trống!', 'error');
      return;
    }

    onAddCampus({
      name: newCamName.trim(),
      address: newCamAddress.trim()
    });

    showToast(`Đã thêm cơ sở "${newCamName}" thành công!`);
    setNewCamName('');
    setNewCamAddress('');
  };

  const startEditCampus = (cam: Campus) => {
    setEditingCamId(cam.id);
    setEditCamName(cam.name);
    setEditCamAddress(cam.address);
  };

  const handleSaveEditCampus = (id: string) => {
    if (!editCamName.trim()) {
      showToast('Tên cơ sở không được hoặc để trống!', 'error');
      return;
    }
    if (!editCamAddress.trim()) {
      showToast('Địa chỉ cơ sở không được để trống!', 'error');
      return;
    }

    onUpdateCampus({
      id,
      name: editCamName.trim(),
      address: editCamAddress.trim()
    });

    showToast('Cập nhật thông tin cơ sở thành công!');
    setEditingCamId(null);
  };

  const handleDeleteCampusRequest = (id: string, name: string) => {
    const assetCount = campusAssetCounts[id] || 0;
    const deptCount = campusStructureCounts.deptCounts[id] || 0;
    const roomCount = campusStructureCounts.roomCounts[id] || 0;

    if (assetCount > 0) {
      showToast(`Không thể xóa! Cơ sở đang chịu trách nhiệm quản lý ${assetCount} tài sản`, 'error');
      return;
    }

    if (deptCount > 0 || roomCount > 0) {
      if (!window.confirm(`Cơ sở "${name}" đang chứa ${deptCount} phòng ban và ${roomCount} phòng học. Việc xóa cơ sở sẽ dọn dẹp các mục thuộc về nó. Tiếp tục xóa?`)) {
        return;
      }
    } else {
      if (!window.confirm(`Bạn có đồng ý xóa cơ sở trường học "${name}" không?`)) {
        return;
      }
    }

    onDeleteCampus(id);
    showToast(`Đã xóa cơ sở "${name}" khỏi cơ sở dữ liệu!`);
  };

  return (
    <div className="space-y-6">
      {/* Page header and status */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider font-mono">Cấu hình tham số</span>
          <h2 className="text-base font-bold text-slate-100 mt-0.5">Quản Lý Nhóm Tài Sản &amp; Cơ Sở Trường Học</h2>
          <p className="text-xs text-slate-400 mt-1">Cài đặt phân nhóm trang thiết bị CNTT đầu vào và quản trị danh mục chi nhánh Bamboo School toàn cục.</p>
        </div>
        {toast && (
          <div className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 animate-pulse ${
            toast.type === 'error' 
              ? 'bg-rose-950 border border-rose-900 text-rose-400' 
              : 'bg-emerald-950 border border-emerald-900 text-emerald-400'
          }`}>
            <Info size={14} />
            <span>{toast.msg}</span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN: CATEGORIES (NHÓM TÀI SẢN) - 5 Cols */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Create category panel */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              <Layers size={16} className="text-emerald-400" />
              <span>Thêm Nhóm Tài Sản Mới</span>
            </h3>

            <form onSubmit={handleCreateCategory} className="space-y-3.5">
              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 font-bold uppercase font-mono">Tên nhóm tài sản</label>
                <input
                  type="text"
                  placeholder="Ví dụ: Máy chơi game, Tủ tài liệu..."
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-850 px-3 py-2 rounded-xl text-xs text-white placeholder-slate-600 focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] text-slate-400 font-bold uppercase font-mono">Biểu tượng thể hiện</label>
                <div className="grid grid-cols-4 gap-2">
                  {AVAILABLE_ICONS.map((ico) => (
                    <button
                      type="button"
                      key={ico.name}
                      onClick={() => setNewCatIcon(ico.name)}
                      className={`py-2 rounded-lg border text-xs flex flex-col items-center justify-center gap-1 transition-all ${
                        newCatIcon === ico.name
                          ? 'bg-emerald-600 border-emerald-500 text-white'
                          : 'bg-slate-950 border-slate-850/80 text-slate-450 hover:bg-slate-900 hover:text-slate-100'
                      }`}
                      title={ico.label}
                    >
                      {renderCategoryIcon(ico.name, 15)}
                      <span className="text-[8px] tracking-tight">{ico.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1 pb-1">
                <input
                  type="checkbox"
                  id="newCatIsQuantityBased"
                  checked={newCatIsQuantityBased}
                  onChange={(e) => setNewCatIsQuantityBased(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-800 bg-slate-950 text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                />
                <label htmlFor="newCatIsQuantityBased" className="text-[11px] text-slate-300 font-medium select-none cursor-pointer">
                  Quản lý gộp theo số lượng (Chuột, bàn phím, v.v...)
                </label>
              </div>

              <button
                type="submit"
                className="w-full py-2 bg-emerald-600 hover:bg-emerald-750 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all outline-none cursor-pointer"
              >
                <Plus size={14} />
                <span>Thêm nhóm tài sản</span>
              </button>
            </form>
          </div>

          {/* Categories List View */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-slate-800/80">
              <h3 className="text-sm font-bold text-slate-200">Danh Mục Nhóm Hiện Có ({categories.length})</h3>
              <span className="text-[10px] font-mono text-slate-500">Bamboo Asset Groups</span>
            </div>

            <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
              {categories.map((cat) => {
                const isEditing = editingCatId === cat.id;
                const count = categoryAssetCounts[cat.id] || 0;

                return (
                  <div 
                    key={cat.id} 
                    className={`bg-slate-950/80 border rounded-xl p-3 flex items-center justify-between transition-all ${
                      isEditing ? 'border-emerald-500/50 bg-slate-950' : 'border-slate-850/60'
                    }`}
                  >
                    {isEditing ? (
                      /* Editing Form View */
                      <div className="flex-1 space-y-2.5 mr-2">
                        <input
                          type="text"
                          value={editCatName}
                          onChange={(e) => setEditCatName(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-800 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-white focus:outline-none"
                        />
                        <div className="flex flex-wrap gap-1.5 p-1 bg-slate-900 border border-slate-850 rounded-lg">
                          {AVAILABLE_ICONS.map((ico) => (
                            <button
                              type="button"
                              key={ico.name}
                              onClick={() => setEditCatIcon(ico.name)}
                              className={`p-1.5 rounded-md text-[10px] flex items-center justify-center ${
                                editCatIcon === ico.name
                                  ? 'bg-emerald-600 text-white'
                                  : 'text-slate-400 hover:text-white'
                              }`}
                              title={ico.label}
                            >
                              {renderCategoryIcon(ico.name, 12)}
                            </button>
                          ))}
                        </div>
                        <div className="flex items-center gap-2 py-0.5">
                          <input
                            type="checkbox"
                            id="editCatIsQuantityBased"
                            checked={editCatIsQuantityBased}
                            onChange={(e) => setEditCatIsQuantityBased(e.target.checked)}
                            className="w-3.5 h-3.5 rounded border-slate-800 bg-slate-950 text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                          />
                          <label htmlFor="editCatIsQuantityBased" className="text-[10px] text-slate-300 font-medium select-none cursor-pointer">
                            Quản lý gộp theo số lượng
                          </label>
                        </div>
                        <div className="flex justify-end gap-1.5">
                          <button
                            onClick={() => setEditingCatId(null)}
                            className="px-2 py-1 bg-slate-800 hover:bg-slate-750 rounded-lg text-[10px] font-medium text-slate-300"
                          >
                            Hủy
                          </button>
                          <button
                            onClick={() => handleSaveEditCategory(cat.id)}
                            className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 rounded-lg text-[10px] font-bold text-white flex items-center gap-1"
                          >
                            <Check size={10} />
                            <span>Lưu</span>
                          </button>
                        </div>
                      </div>
                    ) : (
                      /* Display Row View */
                      <>
                        <div className="flex items-center gap-2.5">
                          <div className="p-2 bg-emerald-500/10 rounded-lg border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
                            {renderCategoryIcon(cat.iconName, 15)}
                          </div>
                          <div>
                            <p className="text-xs font-bold text-slate-100">{cat.name}</p>
                            <div className="flex flex-col gap-0.5 mt-0.5">
                              <span className="text-[9px] font-mono text-slate-500">{count} thiết bị sở hữu</span>
                              {cat.isQuantityBased && (
                                <span className="self-start text-[8px] font-bold px-1.5 py-0.5 bg-emerald-950/85 border border-emerald-900/40 text-emerald-400 rounded mt-0.5">
                                  Bộ phụ kiện gộp (Số lượng)
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => startEditCategory(cat)}
                            className="p-1.5 hover:bg-slate-850 rounded-lg text-slate-400 hover:text-white transition-colors"
                            title="Sửa nhóm"
                          >
                            <Edit2 size={12} />
                          </button>
                          <button
                            onClick={() => handleDeleteCategoryRequest(cat.id, cat.name)}
                            className="p-1.5 hover:bg-rose-950 rounded-lg text-slate-400 hover:text-rose-400 transition-colors"
                            title="Xóa nhóm"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
              
              {categories.length === 0 && (
                <div className="text-center py-6 text-slate-500 text-xs italic flex flex-col items-center justify-center gap-1.5 bg-slate-950/20 border border-dashed border-slate-850 rounded-2xl">
                  <FolderOpen size={20} className="text-slate-650" />
                  <span>Chưa có nhóm tài sản nào được cấu hình.</span>
                </div>
              )}
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN: CAMPUSES (CƠ SỞ TRƯỜNG HỌC) - 7 Cols */}
        <div className="lg:col-span-7 space-y-6">

          {/* Create campus panel */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              <Building size={16} className="text-blue-400" />
              <span>Thêm Cơ Sở Bamboo School Mới</span>
            </h3>

            <form onSubmit={handleCreateCampus} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 font-bold uppercase font-mono">Tên cơ sở chi nhánh</label>
                <input
                  type="text"
                  placeholder="Ví dụ: Cơ sở 4 - Bình Tân..."
                  value={newCamName}
                  onChange={(e) => setNewCamName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-850 px-3 py-2 rounded-xl text-xs text-white placeholder-slate-600 focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 font-bold uppercase font-mono">Địa chỉ chính thức</label>
                <input
                  type="text"
                  placeholder="Nhập địa chỉ chi nhánh cụ thể..."
                  value={newCamAddress}
                  onChange={(e) => setNewCamAddress(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-850 px-3 py-2 rounded-xl text-xs text-white placeholder-slate-600 focus:outline-none"
                />
              </div>

              <div className="md:col-span-2 pt-1 flex justify-end">
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all outline-none cursor-pointer"
                >
                  <Plus size={14} />
                  <span>Thêm cơ sở mới</span>
                </button>
              </div>
            </form>
          </div>

          {/* Campus List Panel */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-slate-800/80">
              <h3 className="text-sm font-bold text-slate-200">Danh Sách Cơ Sở Giáo Dục ({campuses.length})</h3>
              <span className="text-[10px] font-mono text-slate-500">School Campuses</span>
            </div>

            <div className="space-y-3.5 max-h-[440px] overflow-y-auto pr-1">
              {campuses.map((cam) => {
                const isEditing = editingCamId === cam.id;
                const assetCount = campusAssetCounts[cam.id] || 0;
                const deptCount = campusStructureCounts.deptCounts[cam.id] || 0;
                const roomCount = campusStructureCounts.roomCounts[cam.id] || 0;

                return (
                  <div 
                    key={cam.id}
                    className={`bg-slate-950/80 border rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 transition-all ${
                      isEditing ? 'border-blue-500/50 bg-slate-950' : 'border-slate-850/60'
                    }`}
                  >
                    {isEditing ? (
                      /* Editing form view */
                      <div className="flex-1 flex flex-col gap-2">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                          <div className="space-y-1">
                            <label className="text-[9px] text-slate-450 uppercase font-mono">Tên cơ sở</label>
                            <input
                              type="text"
                              value={editCamName}
                              onChange={(e) => setEditCamName(e.target.value)}
                              className="w-full bg-slate-900 border border-slate-800 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-white focus:outline-none"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[9px] text-slate-450 uppercase font-mono">Địa chỉ</label>
                            <input
                              type="text"
                              value={editCamAddress}
                              onChange={(e) => setEditCamAddress(e.target.value)}
                              className="w-full bg-slate-900 border border-slate-800 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-white focus:outline-none"
                            />
                          </div>
                        </div>
                        <div className="flex justify-end gap-1.5 mt-1.5">
                          <button
                            onClick={() => setEditingCamId(null)}
                            className="px-2.5 py-1 bg-slate-800 hover:bg-slate-750 rounded-lg text-[10px] font-medium text-slate-300"
                          >
                            Hủy bỏ
                          </button>
                          <button
                            onClick={() => handleSaveEditCampus(cam.id)}
                            className="px-3 py-1 bg-blue-600 hover:bg-blue-700 rounded-lg text-[10px] font-bold text-white flex items-center gap-1"
                          >
                            <Check size={10} />
                            <span>Lưu thay đổi</span>
                          </button>
                        </div>
                      </div>
                    ) : (
                      /* Normal Row view */
                      <>
                        <div className="flex items-start gap-3">
                          <div className="p-2.5 bg-blue-500/10 rounded-xl border border-blue-500/20 text-blue-400 mt-0.5 flex items-center justify-center">
                            <Building size={16} />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h4 className="text-xs font-extrabold text-slate-100">{cam.name}</h4>
                              <span className="text-[8px] font-mono bg-blue-950 border border-blue-900/50 text-blue-400 px-1.5 py-0.5 rounded-full uppercase">
                                Active ID: {cam.id}
                              </span>
                            </div>
                            
                            <p className="text-[11px] text-slate-400 flex items-center gap-1 mt-1 leading-relaxed">
                              <MapPin size={10} className="text-slate-500 shrink-0" />
                              <span>{cam.address}</span>
                            </p>
                            
                            {/* Department / Room metadata tags */}
                            <div className="flex flex-wrap gap-2 mt-2">
                              <span className="text-[9px] px-2 py-0.5 bg-slate-900 border border-slate-850 rounded-md text-slate-400 font-mono">
                                Phòng ban: <strong>{deptCount}</strong>
                              </span>
                              <span className="text-[9px] px-2 py-0.5 bg-slate-900 border border-slate-850 rounded-md text-slate-400 font-mono">
                                Phòng học/Lab: <strong>{roomCount}</strong>
                              </span>
                              <span className="text-[9px] px-2 py-0.5 bg-blue-950 border border-blue-900/40 rounded-md text-blue-400 font-mono">
                                Tổng thiết bị: <strong>{assetCount}</strong>
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 md:self-start md:mt-0.5 border-t md:border-none border-slate-800 pt-2 md:pt-0">
                          <button
                            onClick={() => startEditCampus(cam)}
                            className="p-1.5 hover:bg-slate-850 rounded-lg text-slate-400 hover:text-white transition-colors"
                            title="Sửa cơ sở"
                          >
                            <Edit2 size={13} />
                          </button>
                          <button
                            onClick={() => handleDeleteCampusRequest(cam.id, cam.name)}
                            className="p-1.5 hover:bg-rose-950 rounded-lg text-slate-400 hover:text-rose-400 transition-colors"
                            title="Xóa cơ sở"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                );
              })}

              {campuses.length === 0 && (
                <div className="text-center py-8 text-slate-500 text-xs italic flex flex-col items-center justify-center gap-1.5 bg-slate-950/20 border border-dashed border-slate-850 rounded-2xl">
                  <Building size={24} className="text-slate-650" />
                  <span>Chưa có cơ sở giáo dục nào được cung cấp.</span>
                </div>
              )}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
