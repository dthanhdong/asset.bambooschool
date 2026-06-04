import React, { useState, useMemo } from 'react';
import { User, Campus, Department, Asset } from '../types';
import { 
  Users, 
  UserPlus, 
  Trash2, 
  Search, 
  Edit2, 
  Plus, 
  X, 
  Check, 
  MapPin, 
  Building,
  Mail,
  Phone,
  Briefcase,
  AlertTriangle
} from 'lucide-react';

interface UserManagerProps {
  users: User[];
  campuses: Campus[];
  departments: Department[];
  assets: Asset[];
  onAddUser: (user: Omit<User, 'id'>) => void;
  onUpdateUser: (user: User) => void;
  onDeleteUser: (id: string) => void;
}

export default function UserManager({
  users,
  campuses,
  departments,
  assets,
  onAddUser,
  onUpdateUser,
  onDeleteUser
}: UserManagerProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCampusId, setSelectedCampusId] = useState('');
  const [selectedDeptId, setSelectedDeptId] = useState('');

  // Modals state
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [userToDelete, setUserToDelete] = useState<User | null>(null);

  // Form Field States
  const [formCode, setFormCode] = useState('');
  const [formFullName, setFormFullName] = useState('');
  const [formRole, setFormRole] = useState('');
  const [formCampusId, setFormCampusId] = useState('');
  const [formDepartmentId, setFormDepartmentId] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formPhone, setFormPhone] = useState('');

  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  // Helper selectors
  const campusMap = useMemo(() => {
    const map = new Map<string, string>();
    campuses.forEach(c => map.set(c.id, c.name));
    return map;
  }, [campuses]);

  const deptMap = useMemo(() => {
    const map = new Map<string, { name: string; campusId: string }>();
    departments.forEach(d => map.set(d.id, { name: d.name, campusId: d.campusId }));
    return map;
  }, [departments]);

  // Count assets in charge
  const userAssetCounts = useMemo(() => {
    const counts = new Map<string, number>();
    assets.forEach(a => {
      // Find matches. Remember currentUserId can hold fullName (string) as well as ID
      if (a.currentUserId) {
        counts.set(a.currentUserId, (counts.get(a.currentUserId) || 0) + (a.isQuantityBased ? (a.quantity || 1) : 1));
        // Additionally try to find by fullName matches because of free-form entry
        const matchedUser = users.find(u => u.fullName === a.currentUserId || u.id === a.currentUserId);
        if (matchedUser && matchedUser.id !== a.currentUserId) {
          counts.set(matchedUser.id, (counts.get(matchedUser.id) || 0) + (a.isQuantityBased ? (a.quantity || 1) : 1));
        }
      }
    });
    return counts;
  }, [assets, users]);

  // Filter department selection in forms
  const formFilteredDepts = useMemo(() => {
    if (!formCampusId) return [];
    return departments.filter(d => d.campusId === formCampusId);
  }, [departments, formCampusId]);

  // Filter department selection in main toolbar
  const toolbarFilteredDepts = useMemo(() => {
    if (!selectedCampusId) return departments;
    return departments.filter(d => d.campusId === selectedCampusId);
  }, [departments, selectedCampusId]);

  // Filter main users list
  const filteredUsers = useMemo(() => {
    return users.filter(user => {
      const matchSearch = 
        user.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.phone.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.role.toLowerCase().includes(searchTerm.toLowerCase());

      const deptDetails = deptMap.get(user.departmentId);
      const matchCampus = !selectedCampusId || (deptDetails && deptDetails.campusId === selectedCampusId);
      const matchDept = !selectedDeptId || user.departmentId === selectedDeptId;

      return matchSearch && matchCampus && matchDept;
    });
  }, [users, searchTerm, selectedCampusId, selectedDeptId, deptMap]);

  // Generate modern personnel code
  const openAdd = () => {
    const nextNum = Math.floor(100 + Math.random() * 900);
    setFormCode(`BAM-${nextNum}`);
    setFormFullName('');
    setFormRole('');
    setFormCampusId(campuses[0]?.id || '');
    setFormDepartmentId(departments.find(d => d.campusId === (campuses[0]?.id || ''))?.id || '');
    setFormEmail('');
    setFormPhone('');
    setShowAddModal(true);
  };

  const openEdit = (user: User) => {
    setEditingUser(user);
    setFormCode(user.code);
    setFormFullName(user.fullName);
    setFormRole(user.role);
    
    const deptInfo = deptMap.get(user.departmentId);
    setFormCampusId(deptInfo?.campusId || campuses[0]?.id || '');
    setFormDepartmentId(user.departmentId);
    setFormEmail(user.email);
    setFormPhone(user.phone);
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formFullName.trim() || !formRole.trim() || !formDepartmentId) {
      alert('Vui lòng điền đầy đủ các thông tin bắt buộc.');
      return;
    }

    onAddUser({
      code: formCode.trim(),
      fullName: formFullName.trim(),
      role: formRole.trim(),
      departmentId: formDepartmentId,
      email: formEmail.trim(),
      phone: formPhone.trim()
    });

    showToast(`Đã thêm thành viên "${formFullName}" vào chương trình.`);
    setShowAddModal(false);
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    if (!formFullName.trim() || !formRole.trim() || !formDepartmentId) {
      alert('Vui lòng điền đầy đủ các thông tin bắt buộc.');
      return;
    }

    onUpdateUser({
      id: editingUser.id,
      code: formCode.trim(),
      fullName: formFullName.trim(),
      role: formRole.trim(),
      departmentId: formDepartmentId,
      email: formEmail.trim(),
      phone: formPhone.trim()
    });

    showToast(`Đã cập nhật thông tin cán bộ "${formFullName}".`);
    setEditingUser(null);
  };

  const handleDeleteClick = (user: User) => {
    setUserToDelete(user);
  };

  return (
    <div className="space-y-6">
      {/* Dynamic Toast status */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-55 bg-slate-900 border-l-4 border-emerald-500 text-slate-100 px-4 py-3.5 rounded-xl shadow-xl flex items-center gap-3 animate-slide-in">
          <Check size={18} className="text-emerald-400" />
          <span className="text-xs font-semibold">{toast}</span>
        </div>
      )}

      {/* Header and Add Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-100 tracking-tight flex items-center gap-2.5 font-sans">
            <Users className="text-emerald-500" size={24} />
            Người Phụ Trách & Cán Bộ
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Quản lý thông tin liên hệ, chức vụ và phòng ban của cán bộ/ giáo viên sở hữu tài sản Bamboo School.
          </p>
        </div>
        <button
          onClick={openAdd}
          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all shadow-md shadow-emerald-600/10 active:scale-98 cursor-pointer outline-none shrink-0"
        >
          <UserPlus size={16} />
          <span>Thêm Người Phụ Trách</span>
        </button>
      </div>

      {/* Filters Toolbar */}
      <div className="bg-slate-900/60 border border-slate-800 p-4 rounded-2xl flex flex-col lg:flex-row gap-4">
        {/* Search */}
        <div className="flex-1 relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
          <input
            type="text"
            placeholder="Tìm theo tên, mã cán bộ, email, số điện thoại, chức vụ..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-950 border border-slate-850 pl-10 pr-4 py-2.5 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/25 transition-all"
          />
        </div>

        {/* Campus dropdown filter */}
        <div className="w-full lg:w-48">
          <select
            value={selectedCampusId}
            onChange={(e) => {
              setSelectedCampusId(e.target.value);
              setSelectedDeptId('');
            }}
            className="w-full bg-slate-950 border border-slate-850 px-3 py-2.5 rounded-xl text-xs text-slate-300 focus:outline-none focus:border-emerald-500 cursor-pointer"
          >
            <option value="">-- Tất cả cơ sở --</option>
            {campuses.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>

        {/* Department dropdown filter */}
        <div className="w-full lg:w-48">
          <select
            value={selectedDeptId}
            onChange={(e) => setSelectedDeptId(e.target.value)}
            className="w-full bg-slate-950 border border-slate-850 px-3 py-2.5 rounded-xl text-xs text-slate-300 focus:outline-none focus:border-emerald-500 cursor-pointer"
          >
            <option value="">-- Tất cả tổ/phòng ban --</option>
            {toolbarFilteredDepts.map(d => (
              <option key={d.id} value={d.id}>
                {d.name} {!selectedCampusId && `(${campusMap.get(d.campusId)})`}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Users Desktop Table Cards Grid depending on screen size */}
      <div className="overflow-x-auto bg-slate-900/40 border border-slate-800/80 rounded-2xl">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-800 text-slate-400 font-bold text-[11px] uppercase tracking-wider bg-slate-900/60 font-sans">
              <th className="py-3 px-4">Mã CB</th>
              <th className="py-3 px-4">Họ và Tên</th>
              <th className="py-3 px-4">Chức Vụ</th>
              <th className="py-3 px-4">Đơn Vị & Địa Điểm</th>
              <th className="py-3 px-4">Liên Hệ</th>
              <th className="py-3 px-4 text-center">Nắm Giữ</th>
              <th className="py-3 px-4 text-right">Thao Tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {filteredUsers.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-12 text-center text-slate-500 text-xs">
                  Không tìm thấy cán bộ nào khớp với tiêu chuẩn tìm kiếm.
                </td>
              </tr>
            ) : (
              filteredUsers.map((user) => {
                const assetCount = userAssetCounts.get(user.id) || userAssetCounts.get(user.fullName) || 0;
                const deptInfo = deptMap.get(user.departmentId);
                const deptName = deptInfo?.name || 'N/A';
                const campusName = deptInfo ? campusMap.get(deptInfo.campusId) : 'N/A';

                return (
                  <tr key={user.id} className="hover:bg-slate-800/40 text-xs text-slate-300 transition-colors">
                    {/* Code */}
                    <td className="py-4 px-4 font-mono font-bold text-emerald-400">
                      {user.code}
                    </td>

                    {/* Full Name */}
                    <td className="py-4 px-4">
                      <div className="font-bold text-slate-100 text-sm">{user.fullName}</div>
                    </td>

                    {/* Role */}
                    <td className="py-4 px-4 text-slate-200">
                      <div className="flex items-center gap-1.5">
                        <Briefcase size={13} className="text-slate-500" />
                        <span>{user.role}</span>
                      </div>
                    </td>

                    {/* Department / Campus */}
                    <td className="py-4 px-4">
                      <div className="font-medium text-slate-200">{deptName}</div>
                      <div className="text-[10px] text-slate-500 flex items-center gap-1 mt-0.5">
                        <MapPin size={10} />
                        <span>{campusName}</span>
                      </div>
                    </td>

                    {/* Contact details */}
                    <td className="py-4 px-4 space-y-1">
                      {user.email && (
                        <div className="flex items-center gap-1.5 text-slate-400 text-[11px] font-mono">
                          <Mail size={12} className="text-slate-500" />
                          <span>{user.email}</span>
                        </div>
                      )}
                      {user.phone && (
                        <div className="flex items-center gap-1.5 text-slate-400 text-[11px] font-mono">
                          <Phone size={12} className="text-slate-500" />
                          <span>{user.phone}</span>
                        </div>
                      )}
                    </td>

                    {/* Assets Count */}
                    <td className="py-4 px-4 text-center">
                      <span className={`inline-block px-2.5 py-1 rounded-full text-[11px] font-bold ${
                        assetCount > 0 
                          ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' 
                          : 'bg-slate-950 text-slate-500 border border-slate-900'
                      }`}>
                        {assetCount} <span className="font-normal text-[9px] ml-0.5">thiết bị</span>
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="py-4 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => openEdit(user)}
                          className="p-1.5 bg-slate-950 hover:bg-slate-800 border border-slate-850 hover:text-emerald-400 text-slate-400 rounded-lg transition-colors cursor-pointer outline-none"
                          title="Sửa thông tin cán bộ"
                        >
                          <Edit2 size={13} />
                        </button>
                        <button
                          onClick={() => handleDeleteClick(user)}
                          className="p-1.5 bg-slate-950 hover:bg-slate-800 border border-slate-850 hover:text-red-400 text-slate-400 rounded-lg transition-colors cursor-pointer outline-none"
                          title="Xóa cán bộ"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Add & Edit Modal */}
      {(showAddModal || editingUser) && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl shadow-xl overflow-hidden animate-scale-up">
            <div className="px-6 py-4 border-b border-slate-800 flex justify-between items-center bg-slate-950/40">
              <h3 className="font-bold text-slate-100 text-sm font-sans flex items-center gap-2">
                <Users className="text-emerald-500" size={18} />
                {showAddModal ? 'Thêm Người Phụ Trách Mới' : 'Cập Nhật Thông Tin Cán Bộ'}
              </h3>
              <button
                onClick={() => {
                  setShowAddModal(false);
                  setEditingUser(null);
                }}
                className="text-slate-400 hover:text-slate-100 p-1 rounded-lg hover:bg-slate-800/60 transition-colors"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={showAddModal ? handleAddSubmit : handleEditSubmit} className="p-6 space-y-4">
              {/* Row 1: Code and Name */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs text-slate-400 font-bold">Mã Cán Bộ/Nhân Viên</label>
                  <input
                    type="text"
                    required
                    value={formCode}
                    onChange={(e) => setFormCode(e.target.value)}
                    placeholder="Ví dụ: BAM-001"
                    className="w-full bg-slate-950 border border-slate-850 px-3 py-2 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500 font-mono"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs text-slate-400 font-bold">Họ và Tên <span className="text-rose-500">*</span></label>
                  <input
                    type="text"
                    required
                    value={formFullName}
                    onChange={(e) => setFormFullName(e.target.value)}
                    placeholder="Nhập họ và tên..."
                    className="w-full bg-slate-950 border border-slate-850 px-3 py-2 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              {/* Row 2: Role */}
              <div className="space-y-1.5">
                <label className="text-xs text-slate-400 font-bold">Chức vụ / Chức danh phòng ban <span className="text-rose-500">*</span></label>
                <input
                  type="text"
                  required
                  value={formRole}
                  onChange={(e) => setFormRole(e.target.value)}
                  placeholder="Ví dụ: Giáo viên Tin học, Trưởng phòng..."
                  className="w-full bg-slate-950 border border-slate-850 px-3 py-2 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              {/* Row 3: Campus & Department selection */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs text-slate-400 font-bold">Thuộc Cơ Sở</label>
                  <select
                    value={formCampusId}
                    onChange={(e) => {
                      const cId = e.target.value;
                      setFormCampusId(cId);
                      // Update department automatically
                      const firstDept = departments.find(d => d.campusId === cId);
                      setFormDepartmentId(firstDept?.id || '');
                    }}
                    className="w-full bg-slate-950 border border-slate-850 px-3 py-2 rounded-xl text-xs text-slate-300 focus:outline-none focus:border-emerald-500 cursor-pointer"
                  >
                    {campuses.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs text-slate-400 font-bold">Phòng ban / Tổ chuyên môn</label>
                  <select
                    value={formDepartmentId}
                    onChange={(e) => setFormDepartmentId(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-850 px-3 py-2 rounded-xl text-xs text-slate-300 focus:outline-none focus:border-emerald-500 cursor-pointer"
                    required
                  >
                    <option value="">-- Chọn tổ/phòng ban --</option>
                    {formFilteredDepts.map(d => (
                      <option key={d.id} value={d.id}>{d.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Row 4: Email & Phone */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs text-slate-400 font-bold">Email</label>
                  <input
                    type="email"
                    value={formEmail}
                    onChange={(e) => setFormEmail(e.target.value)}
                    placeholder="example@bambooschool.edu.vn"
                    className="w-full bg-slate-950 border border-slate-850 px-3 py-2 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500 font-mono"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs text-slate-400 font-bold">Số điện thoại</label>
                  <input
                    type="text"
                    value={formPhone}
                    onChange={(e) => setFormPhone(e.target.value)}
                    placeholder="Ví dụ: 0912..."
                    className="w-full bg-slate-950 border border-slate-850 px-3 py-2 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500 font-mono"
                  />
                </div>
              </div>

              {/* Submit panel */}
              <div className="border-t border-slate-800 pt-4 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddModal(false);
                    setEditingUser(null);
                  }}
                  className="px-4 py-2 hover:bg-slate-800 text-slate-300 rounded-xl text-xs font-semibold transition"
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold transition-all shadow-md active:scale-98 cursor-pointer"
                >
                  Chấp nhận
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Custom Delete Confirmation & Warning Modal */}
      {userToDelete && (() => {
        const assetCount = userAssetCounts.get(userToDelete.id) || userAssetCounts.get(userToDelete.fullName) || 0;
        const cannotDelete = assetCount > 0;
        
        return (
          <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
            <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-xl overflow-hidden animate-scale-up">
              <div className="px-6 py-4 border-b border-slate-800 flex justify-between items-center bg-slate-950/40">
                <h3 className="font-bold text-slate-100 text-sm font-sans flex items-center gap-2">
                  <AlertTriangle className={cannotDelete ? "text-amber-500" : "text-rose-500"} size={18} />
                  {cannotDelete ? 'Không Thể Xóa Cán Bộ' : 'Yêu Cầu Xác Nhận Xóa'}
                </h3>
                <button
                  onClick={() => setUserToDelete(null)}
                  className="text-slate-400 hover:text-slate-100 p-1 rounded-lg hover:bg-slate-800/60 transition-colors"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="p-6 space-y-4">
                {cannotDelete ? (
                  <div className="space-y-3">
                    <p className="text-xs text-slate-300 leading-relaxed font-semibold">
                      Không thể xóa cán bộ <span className="text-amber-400">"{userToDelete.fullName}"</span> vì họ đang chịu trách nhiệm quản lý <span className="text-amber-400">{assetCount}</span> tài sản/thiết bị của trường.
                    </p>
                    <div className="bg-slate-950/60 border border-slate-850 p-3.5 rounded-xl text-[11px] text-slate-400 space-y-2">
                      <span className="font-bold text-slate-300 block mb-1 uppercase tracking-wider">Lưu ý nghiệp vụ:</span>
                      <p className="leading-relaxed">
                        Nhằm đảm bảo dữ liệu bàn giao minh bạch và không bị thất thoát, hệ thống yêu cầu bạn phải:
                      </p>
                      <ul className="list-disc list-inside space-y-1 ml-1 text-slate-300/90 font-medium">
                        <li>Thu hồi toàn bộ tài sản về kho bãi</li>
                        <li>Hoặc bàn giao chuyển giao sang cán bộ khác</li>
                      </ul>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Bạn có chắc chắn muốn xóa cán bộ <span className="text-rose-400 font-bold">"{userToDelete.fullName}"</span> ({userToDelete.code}) khỏi hệ thống? Hành động này sẽ loại bỏ thông tin nhân sự và không thể hoàn tác.
                  </p>
                )}

                {/* Buttons panel */}
                <div className="border-t border-slate-800 pt-4 flex justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => setUserToDelete(null)}
                    className="px-4 py-2 hover:bg-slate-800 text-slate-300 rounded-xl text-xs font-semibold transition cursor-pointer"
                  >
                    {cannotDelete ? 'Đóng' : 'Hủy bỏ'}
                  </button>
                  {!cannotDelete && (
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteUser(userToDelete.id);
                        showToast(`Đã xóa cán bộ "${userToDelete.fullName}" thành công.`);
                        setUserToDelete(null);
                      }}
                      className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-semibold transition-all shadow-md active:scale-98 cursor-pointer"
                    >
                      Xác nhận xóa
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
