import React, { useState, useMemo } from 'react';
import { Asset, Category, Campus, Department, Room, User } from '../types';
import { 
  Building, 
  Users, 
  MapPin, 
  ChevronRight, 
  ChevronDown, 
  Laptop, 
  FolderPlus,
  Plus,
  X,
  PlusCircle,
  HelpCircle,
  Hash
} from 'lucide-react';
import { formatVND } from '../utils/exporter';

interface LocationTreeProps {
  assets: Asset[];
  categories: Category[];
  campuses: Campus[];
  departments: Department[];
  rooms: Room[];
  users: User[];
  onAddCampus: (campus: Omit<Campus, 'id'>) => void;
  onAddDepartment: (dept: Omit<Department, 'id'>) => void;
  onAddRoom: (room: Omit<Room, 'id'>) => void;
}

export default function LocationTree({
  assets,
  categories,
  campuses,
  departments,
  rooms,
  users,
  onAddCampus,
  onAddDepartment,
  onAddRoom
}: LocationTreeProps) {
  // Navigation states inside the tree
  const [expandedCampuses, setExpandedCampuses] = useState<Record<string, boolean>>({
    'cam-tb': true // Expand first campus by default
  });
  const [selectedNode, setSelectedNode] = useState<{ type: 'campus' | 'department' | 'room' | 'all'; id: string }>({
    type: 'all',
    id: 'all'
  });

  // Modal State for adding new location items
  const [isNewLocOpen, setIsNewLocOpen] = useState(false);
  const [newLocType, setNewLocType] = useState<'campus' | 'dept' | 'room'>('room');
  const [formName, setFormName] = useState('');
  const [formAddress, setFormAddress] = useState(''); // for campus
  const [formCampusId, setFormCampusId] = useState(''); // for dept/room
  const [formDeptId, setFormDeptId] = useState(''); // for room (optional)

  // Toggle Collapse/Expand Campuses
  const toggleCampus = (id: string) => {
    setExpandedCampuses(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  // Stats for counter labels on locations
  const locationStats = useMemo(() => {
    const campusCounts: Record<string, number> = {};
    const deptCounts: Record<string, number> = {};
    const roomCounts: Record<string, number> = {};

    assets.forEach(a => {
      campusCounts[a.campusId] = (campusCounts[a.campusId] || 0) + 1;
      if (a.departmentId) {
        deptCounts[a.departmentId] = (deptCounts[a.departmentId] || 0) + 1;
      }
      if (a.roomId) {
        roomCounts[a.roomId] = (roomCounts[a.roomId] || 0) + 1;
      }
    });

    return { campusCounts, deptCounts, roomCounts };
  }, [assets]);

  // Assets belonging to current selected tree node
  const activeLocationAssets = useMemo(() => {
    const { type, id } = selectedNode;
    if (type === 'all') return assets;
    if (type === 'campus') return assets.filter(a => a.campusId === id);
    if (type === 'department') return assets.filter(a => a.departmentId === id);
    if (type === 'room') return assets.filter(a => a.roomId === id);
    return assets;
  }, [assets, selectedNode]);

  // Handle Location creations
  const handleCreateLocation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) {
      alert('Vui lòng điền tên địa điểm / phòng ban!');
      return;
    }

    if (newLocType === 'campus') {
      onAddCampus({
        name: formName,
        address: formAddress || 'Không rõ địa chỉ'
      });
    } else if (newLocType === 'dept') {
      if (!formCampusId) {
        alert('Vui lòng chọn cơ sở trực thuộc!');
        return;
      }
      onAddDepartment({
        campusId: formCampusId,
        name: formName
      });
    } else if (newLocType === 'room') {
      if (!formCampusId) {
        alert('Vui lòng chọn cơ sở trực thuộc!');
        return;
      }
      onAddRoom({
        campusId: formCampusId,
        departmentId: formDeptId || null,
        name: formName
      });
    }

    // Reset Form
    setFormName('');
    setFormAddress('');
    setFormCampusId('');
    setFormDeptId('');
    setIsNewLocOpen(false);
  };

  // Node Name selectors
  const activeNodeTitle = useMemo(() => {
    const { type, id } = selectedNode;
    if (type === 'all') return 'Tất cả các cơ sở Bamboo School';
    if (type === 'campus') {
      const camp = campuses.find(c => c.id === id);
      return `Cơ sở: ${camp ? camp.name : id}`;
    }
    if (type === 'department') {
      const dept = departments.find(d => d.id === id);
      return `Phòng ban: ${dept ? dept.name : id}`;
    }
    if (type === 'room') {
      const rm = rooms.find(r => r.id === id);
      return `Phòng bãi: ${rm ? rm.name : id}`;
    }
    return 'Lọc vị trí';
  }, [selectedNode, campuses, departments, rooms]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* LEFT COLUMN: DYNAMIC TREE PANEL */}
      <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex justify-between items-center pb-3 border-b border-slate-800">
          <h4 className="text-sm font-bold text-slate-100 tracking-tight flex items-center gap-2">
            <Building size={16} className="text-emerald-400 animate-bounce" />
            <span>Cây Vị Trí & Phòng Ban (LAN)</span>
          </h4>
          <button
            onClick={() => {
              setFormCampusId(campuses[0]?.id || '');
              setIsNewLocOpen(true);
            }}
            className="flex items-center gap-1 px-3 py-1.5 bg-emerald-950/80 hover:bg-emerald-600 border border-emerald-800/40 text-emerald-400 hover:text-white rounded-lg text-xs font-semibold transition-colors outline-none"
          >
            <FolderPlus size={13} />
            <span>Thêm Cơ sở/Phòng</span>
          </button>
        </div>

        {/* Dynamic Interactive Tree Node Roots */}
        <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
          {/* Default node "All locations" */}
          <button
            onClick={() => setSelectedNode({ type: 'all', id: 'all' })}
            className={`w-full flex items-center justify-between text-xs font-semibold px-3.5 py-2.5 rounded-xl transition-all ${
              selectedNode.type === 'all' 
                ? 'bg-gradient-to-r from-emerald-500/20 to-teal-500/10 border border-emerald-500/40 text-emerald-300 shadow-md shadow-emerald-500/5'
                : 'bg-slate-950/60 border border-slate-800/40 text-slate-400 hover:border-slate-800'
            }`}
          >
            <div className="flex items-center gap-2">
              <Building size={14} />
              <span>Hệ thống Bamboo School (Thư mục gốc)</span>
            </div>
            <span className="font-mono bg-slate-900 border border-slate-800 px-1.5 py-0.5 rounded font-bold text-[10px]">
              {assets.length} TS
            </span>
          </button>

          {/* Loop over Campuses */}
          {campuses.map((campus) => {
            const isExpanded = !!expandedCampuses[campus.id];
            const campusAssetsCount = locationStats.campusCounts[campus.id] || 0;
            const isSelected = selectedNode.type === 'campus' && selectedNode.id === campus.id;

            return (
              <div key={campus.id} className="space-y-1">
                {/* Campus Row Node */}
                <div 
                  className={`flex items-center justify-between p-1 rounded-xl transition-all ${
                    isSelected 
                      ? 'bg-slate-800/80 border border-emerald-500/30' 
                      : 'bg-slate-950/30 border border-transparent'
                  }`}
                >
                  <button
                    onClick={() => toggleCampus(campus.id)}
                    className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-500 hover:text-slate-200 outline-none"
                  >
                    {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                  </button>
                  
                  <div
                    onClick={() => setSelectedNode({ type: 'campus', id: campus.id })}
                    className="flex-1 flex items-center justify-between px-2 py-1.5 cursor-pointer text-xs font-bold text-slate-200 hover:text-white"
                  >
                    <div className="flex items-center gap-2">
                      <Building size={14} className="text-slate-400" />
                      <span>{campus.name}</span>
                    </div>
                    <span className="font-mono text-[10px] text-slate-500 bg-slate-900 border border-slate-850 px-1 rounded">
                      {campusAssetsCount}
                    </span>
                  </div>
                </div>

                {/* Sub branches if expanded */}
                {isExpanded && (
                  <div className="pl-6 border-l border-slate-800/80 ml-3.5 space-y-1.5 pt-1 pb-2">
                    {/* Inner departments */}
                    {departments
                      .filter(dept => dept.campusId === campus.id)
                      .map((dept) => {
                        const deptAssetsCount = locationStats.deptCounts[dept.id] || 0;
                        const isDeptSelected = selectedNode.type === 'department' && selectedNode.id === dept.id;

                        return (
                          <div key={dept.id} className="space-y-1">
                            <div
                              onClick={() => setSelectedNode({ type: 'department', id: dept.id })}
                              className={`flex justify-between items-center px-3 py-1.5 rounded-lg cursor-pointer text-xs transition-colors ${
                                isDeptSelected
                                  ? 'bg-emerald-950/40 text-emerald-400 border border-emerald-900/60 font-bold'
                                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-850/40'
                              }`}
                            >
                              <div className="flex items-center gap-1.5">
                                <Users size={12} className="text-slate-500" />
                                <span>{dept.name}</span>
                              </div>
                              <span className="font-mono text-[9px] text-slate-500 bg-slate-900 px-1 rounded border border-slate-850">
                                {deptAssetsCount}
                              </span>
                            </div>

                            {/* Rooms listed under Department (If departmentId matches) */}
                            <div className="pl-4 space-y-1">
                              {rooms
                                .filter(r => r.campusId === campus.id && r.departmentId === dept.id)
                                .map((room) => {
                                  const roomAssetsCount = locationStats.roomCounts[room.id] || 0;
                                  const isRoomSelected = selectedNode.type === 'room' && selectedNode.id === room.id;

                                  return (
                                    <div
                                      key={room.id}
                                      onClick={() => setSelectedNode({ type: 'room', id: room.id })}
                                      className={`flex justify-between items-center px-3 py-1 rounded-lg cursor-pointer text-[11px] transition-colors ${
                                        isRoomSelected
                                          ? 'bg-slate-800 text-emerald-400 font-semibold'
                                          : 'text-slate-550 hover:text-slate-350 hover:bg-slate-850/30'
                                      }`}
                                    >
                                      <div className="flex items-center gap-1">
                                        <MapPin size={11} className="text-slate-650" />
                                        <span>{room.name}</span>
                                      </div>
                                      <span className="font-mono text-[9px] bg-slate-900 px-1 text-slate-600 rounded">
                                        {roomAssetsCount}
                                      </span>
                                    </div>
                                  );
                                })}
                            </div>
                          </div>
                        );
                      })}

                    {/* Rooms with NULL department inside this campus */}
                    {rooms
                      .filter(r => r.campusId === campus.id && !r.departmentId)
                      .map((room) => {
                        const roomAssetsCount = locationStats.roomCounts[room.id] || 0;
                        const isRoomSelected = selectedNode.type === 'room' && selectedNode.id === room.id;

                        return (
                          <div
                            key={room.id}
                            onClick={() => setSelectedNode({ type: 'room', id: room.id })}
                            className={`flex justify-between items-center px-3 py-1.5 rounded-lg cursor-pointer text-xs transition-colors ${
                              isRoomSelected
                                ? 'bg-emerald-950/40 text-emerald-400 border border-emerald-900/60 font-bold'
                                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-850/40'
                            }`}
                          >
                            <div className="flex items-center gap-1.5">
                              <MapPin size={12} className="text-slate-500 animate-pulse" />
                              <span>{room.name} (Chung)</span>
                            </div>
                            <span className="font-mono text-[9px] text-slate-500 bg-slate-900 px-1 rounded border border-slate-850">
                              {roomAssetsCount}
                            </span>
                          </div>
                        );
                      })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* RIGHT COLUMN: FILTERED ASSETS IN CHOSEN TREE NODE */}
      <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
        <div>
          <span className="text-[10px] uppercase font-mono tracking-wider font-bold text-emerald-400">Xem thực tế</span>
          <h3 className="text-base font-bold text-slate-100 flex items-center gap-2 mt-0.5">
            <span>{activeNodeTitle}</span>
            <span className="text-xs bg-slate-800 text-slate-400 px-2.5 py-0.5 border border-slate-750 rounded-full font-mono font-bold">
              {activeLocationAssets.length} tài sản
            </span>
          </h3>
        </div>

        {/* List of assets inside the selected location node */}
        <div className="space-y-2.5 max-h-[460px] overflow-y-auto pr-1">
          {activeLocationAssets.length === 0 ? (
            <div className="text-center py-16 text-slate-500 text-xs font-semibold">
              Hiện chưa có bất kỳ trang thiết bị nào được bàn giao hoặc lắp đặt tại vị trí này.
            </div>
          ) : (
            activeLocationAssets.map((asset) => {
              const manager = users.find(u => u.id === asset.currentUserId);
              return (
                <div key={asset.id} className="bg-slate-950/70 border border-slate-850 hover:border-slate-800 rounded-xl p-3.5 flex justify-between items-center transition-all">
                  <div className="space-y-1">
                    <div className="flex items-baseline gap-2">
                      <h5 className="text-xs font-bold text-slate-200 bg-slate-900 border border-slate-800 px-1.5 py-0.5 rounded font-mono">
                        {asset.code}
                      </h5>
                      <span className="text-slate-100 font-semibold text-sm">{asset.name}</span>
                    </div>
                    <p className="text-[11px] text-slate-400 truncate max-w-[320px]">{asset.configuration}</p>
                    <div className="font-mono text-[10px] text-slate-550 flex items-center gap-2">
                      <span>Nguyên giá: {formatVND(asset.originalPrice)}</span>
                      <span>•</span>
                      <span>Mua: {asset.purchaseDate}</span>
                    </div>
                  </div>

                  <div className="text-right space-y-1.5">
                    <span className={`inline-block px-2 py-0.5 rounded-full text-[9px] font-mono font-bold ${
                      asset.status === 'active' 
                        ? 'bg-emerald-950/70 text-emerald-400 border border-emerald-900/60' 
                        : asset.status === 'stored' 
                        ? 'bg-blue-950/70 text-blue-400 border border-blue-900/60' 
                        : 'bg-red-950/70 text-red-400 border border-red-900/60'
                    }`}>
                      {asset.status === 'active' ? '🟢 SỬ DỤNG' : asset.status === 'stored' ? '🔵 LƯU KHO' : '🔴 CẦN SỬA'}
                    </span>
                    <p className="text-[10px] text-slate-400">
                      {asset.currentUserId ? (
                        <span>QC: <b>{manager ? manager.fullName : asset.currentUserId}</b></span>
                      ) : (
                        <span className="text-slate-500 italic">Thủ kho trực</span>
                      )}
                    </p>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* MODAL: ADD LOCATION (CAMPUS, DEPT, ROOM) */}
      {isNewLocOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl modal-animation text-slate-200">
            <div className="bg-slate-950 p-4 border-b border-slate-850 flex justify-between items-center">
              <h3 className="font-bold text-slate-100 text-sm">Thêm Mới Địa Điểm & Sơ Đồ</h3>
              <button onClick={() => setIsNewLocOpen(false)} className="text-slate-400 hover:text-slate-200 outline-none">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleCreateLocation} className="p-4.5 space-y-4">
              {/* Type Switcher */}
              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Chọn loại cần thêm</label>
                <div className="grid grid-cols-3 gap-1 bg-slate-950 p-1 rounded-lg border border-slate-850">
                  <button
                    type="button"
                    onClick={() => { setNewLocType('room'); setFormName(''); }}
                    className={`py-1 text-[10px] font-bold rounded-md transition-all ${
                      newLocType === 'room' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:bg-slate-850'
                    }`}
                  >
                    Phòng học
                  </button>
                  <button
                    type="button"
                    onClick={() => { setNewLocType('dept'); setFormName(''); }}
                    className={`py-1 text-[10px] font-bold rounded-md transition-all ${
                      newLocType === 'dept' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:bg-slate-850'
                    }`}
                  >
                    Phòng ban
                  </button>
                  <button
                    type="button"
                    onClick={() => { setNewLocType('campus'); setFormName(''); }}
                    className={`py-1 text-[10px] font-bold rounded-md transition-all ${
                      newLocType === 'campus' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:bg-slate-850'
                    }`}
                  >
                    Cơ sở mới
                  </button>
                </div>
              </div>

              {/* Name field */}
              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 font-bold uppercase">
                  {newLocType === 'campus' && 'Tên Cơ sở (Campus Name)'}
                  {newLocType === 'dept' && 'Tên Tổ / Phòng Ban hành chính'}
                  {newLocType === 'room' && 'Tên Phòng học / Phòng chức năng'}
                </label>
                <input
                  type="text"
                  required
                  placeholder={
                    newLocType === 'campus' ? 'Cơ sở 4 - Bình Chánh...' :
                    newLocType === 'dept' ? 'Tổ Ngoại ngữ...' : 'Phòng Tin Học Đa Năng 2...'
                  }
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 text-xs px-3 py-2 rounded-xl text-white focus:outline-none"
                />
              </div>

              {/* Cascade selectors depend on type */}
              {newLocType !== 'campus' && (
                <div className="space-y-3.5 border-t border-slate-850 pt-3">
                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-400 font-bold">Trực thuộc Cơ sở</label>
                    <select
                      value={formCampusId}
                      required
                      onChange={(e) => {
                        setFormCampusId(e.target.value);
                        setFormDeptId('');
                      }}
                      className="w-full bg-slate-950 border border-slate-800 text-xs px-2.5 py-2 rounded-xl text-white focus:outline-none"
                    >
                      <option value="">-- Chọn cơ sở --</option>
                      {campuses.map(c => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>

                  {newLocType === 'room' && (
                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-400 font-bold">Trực thuộc Phòng Ban (Tùy chọn)</label>
                      <select
                        value={formDeptId}
                        onChange={(e) => setFormDeptId(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 text-xs px-2.5 py-2 rounded-xl text-white focus:outline-none"
                      >
                        <option value="">Phòng dùng chung / Độc lập</option>
                        {departments.filter(d => d.campusId === formCampusId).map(d => (
                          <option key={d.id} value={d.id}>{d.name}</option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>
              )}

              {/* Address input if campus */}
              {newLocType === 'campus' && (
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 font-bold uppercase">Địa chỉ cụ thể</label>
                  <input
                    type="text"
                    required
                    placeholder="Số 10, Đường liên ấp, Huyện Bình Chánh, TP.HCM..."
                    value={formAddress}
                    onChange={(e) => setFormAddress(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 text-xs px-3 py-2 rounded-xl text-white focus:outline-none"
                  />
                </div>
              )}

              <div className="pt-4 flex gap-2 justify-end border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsNewLocOpen(false)}
                  className="px-4 py-2 text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl outline-none"
                >
                  Đóng
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl outline-none"
                >
                  Xác nhận thêm
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
