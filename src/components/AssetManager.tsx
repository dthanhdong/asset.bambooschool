import React, { useState, useMemo } from 'react';
import { Asset, Category, Campus, Department, Room, User, AssetStatus, TransferActionType } from '../types';
import { 
  Search, 
  Plus, 
  Edit2, 
  Trash2, 
  FileSpreadsheet, 
  UserCheck, 
  CornerDownRight, 
  ArrowLeftRight, 
  Info, 
  Filter, 
  X,
  PlusCircle,
  HelpCircle,
  CheckCircle,
  AlertTriangle,
  History,
  Tag,
  Wrench,
  Upload,
  Download
} from 'lucide-react';
import { formatVND, exportAssetsToExcel } from '../utils/exporter';

interface AssetManagerProps {
  assets: Asset[];
  categories: Category[];
  campuses: Campus[];
  departments: Department[];
  rooms: Room[];
  users: User[];
  onAddAsset: (asset: Omit<Asset, 'id'>) => void;
  onUpdateAsset: (asset: Asset) => void;
  onDeleteAsset: (id: string) => void;
  onLogTransfer: (
    assetId: string, 
    actionType: TransferActionType, 
    toUserId: string | null, 
    toLoc: { campusId: string; departmentId: string; roomId: string }, 
    reason: string,
    transferQuantity?: number
  ) => void;
  allLogs: any[];
  onBulkImport: (
    newAssets: Asset[],
    newCats: Category[],
    newCams: Campus[],
    newDepts: Department[],
    newRms: Room[],
    newUsrs: User[]
  ) => void;
}

function parseCSVLine(line: string, delimiter: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;
  
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++; // skip next quote
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === delimiter && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current.trim());
  return result;
}

function parseCSV(text: string): string[][] {
  const lines = text.split(/\r?\n/).filter(line => line.trim() !== '');
  if (lines.length === 0) return [];
  
  const firstLine = lines[0];
  const commaCount = (firstLine.match(/,/g) || []).length;
  const semiCount = (firstLine.match(/;/g) || []).length;
  const delimiter = semiCount > commaCount ? ';' : ',';
  
  return lines.map(line => parseCSVLine(line, delimiter));
}

export default function AssetManager({
  assets,
  categories,
  campuses,
  departments,
  rooms,
  users,
  onAddAsset,
  onUpdateAsset,
  onDeleteAsset,
  onLogTransfer,
  allLogs,
  onBulkImport
}: AssetManagerProps) {
  // Filter and Search States
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedCampus, setSelectedCampus] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [sortField, setSortField] = useState<'name' | 'code' | 'purchaseDate' | 'originalPrice'>('purchaseDate');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  // Modal Control States
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingAsset, setEditingAsset] = useState<Asset | null>(null);
  const [actionAsset, setActionAsset] = useState<{ asset: Asset; type: 'handover' | 'return' | 'relocate' } | null>(null);
  const [detailAsset, setDetailAsset] = useState<Asset | null>(null);

  // CSV Import States
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [importFile, setImportFile] = useState<File | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [importSuccess, setImportSuccess] = useState<string | null>(null);
  const [importPreview, setImportPreview] = useState<{
    assetsToCreate: Array<Partial<Asset> & {
      categoryName?: string;
      campusName?: string;
      departmentName?: string;
      roomName?: string;
      userName?: string;
      isDuplicate?: boolean;
    }>;
    createdCategoriesCount: number;
    createdCampusesCount: number;
    createdDepartmentsCount: number;
    createdRoomsCount: number;
    createdUsersCount: number;
    duplicateCodesCount: number;
    parsedRows: string[][];
    rawImportData: {
      newAssets: Asset[];
      newCats: Category[];
      newCams: Campus[];
      newDepts: Department[];
      newRooms: Room[];
      newUsrs: User[];
    };
  } | null>(null);

  const handleDownloadTemplate = () => {
    const headers = [
      'Mã thiết bị S/N (Không trùng lặp)',
      'Tên thiết bị',
      'Nhóm tài sản',
      'Cấu hình chi tiết',
      'Nguyên giá (VND)',
      'Ngày mua sắm (YYYY-MM-DD)',
      'Cơ sở',
      'Bộ phận phòng ban',
      'Phòng bãi',
      'Tình trạng (Trong kho | Đang sử dụng | Đang sửa | Đã hỏng)',
      'Người quản lý (Họ tên hoặc bỏ trống)',
      'Quản lý theo số lượng (Có | Không)',
      'Số lượng (Nếu có)'
    ].join(',');

    const rows = [
      [
        'TS-TB-8001',
        'Máy tính iMac 24inch M3',
        'Máy tính để bàn',
        'Apple M3 CPU 8-core, GPU 10-core, RAM 16GB, SSD 512GB',
        '45900000',
        '2026-06-04',
        'Cơ sở Nguyễn Du',
        'Tổ Công nghệ thông tin',
        'Phòng Máy 1',
        'Trong kho',
        'Nguyễn Văn A',
        'Không',
        '1'
      ].join(','),
      [
        'TS-TB-8002',
        'Bộ Micro không dây Shure',
        'Thiết bị âm thanh',
        'UHF Dual Channel Wireless, 2 micro cầm tay',
        '12500000',
        '2026-05-12',
        'Cơ sở Nguyễn Du',
        'Tổ Giám thị',
        'Phòng Hội trường',
        'Đang sử dụng',
        'Trần Thị B',
        'Không',
        '1'
      ].join(','),
      [
        'TS-TB-8003',
        'Bàn học sinh đơn gỗ thông',
        'Bàn ghế học sinh',
        'Chất liệu gỗ thông tự nhiên, chân sắt sơn tĩnh điện',
        '450000',
        '2026-01-10',
        'Cơ sở Bình Thạnh',
        'Tổ Quản trị thiết bị',
        'Lớp 10A1',
        'Đang sử dụng',
        '',
        'Có',
        '45'
      ].join(',')
    ].join('\n');

    const csvContent = '\uFEFF' + headers + '\n' + rows;
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'bamboo_school_import_template.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCSVUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportFile(file);
    setImportError(null);
    setImportPreview(null);

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        if (!text) {
          setImportError('File trống hoặc không đọc được!');
          return;
        }

        const rows = parseCSV(text);
        if (rows.length < 2) {
          setImportError('Dữ liệu không đủ dòng (bao gồm tiêu đề và ít nhất 1 dòng dữ liệu).');
          return;
        }

        const dataRows = rows.slice(1);
        
        const currentCats = [...categories];
        const currentCams = [...campuses];
        const currentDepts = [...departments];
        const currentRooms = [...rooms];
        const currentUsrs = [...users];

        const newCats: Category[] = [];
        const newCams: Campus[] = [];
        const newDepts: Department[] = [];
        const newRooms: Room[] = [];
        const newUsrs: User[] = [];
        const newAssets: Asset[] = [];

        const assetsToCreatePreview: any[] = [];
        let duplicateCodesCount = 0;

        for (let i = 0; i < dataRows.length; i++) {
          const row = dataRows[i];
          if (row.length === 0 || (row.length === 1 && !row[0])) continue;

          const rawCode = row[0] || '';
          const rawName = row[1] || '';
          if (!rawCode.trim() || !rawName.trim()) {
            continue;
          }

          const isDuplicate = assets.some(a => a.code.toLowerCase() === rawCode.trim().toLowerCase());
          if (isDuplicate) {
            duplicateCodesCount++;
          }

          const rawCatName = row[2] || 'Thiết bị khác';
          const rawConfig = row[3] || '';
          const rawOriginalPrice = parseFloat((row[4] || '0').replace(/[^0-9.-]+/g, '')) || 0;
          const rawPurchaseDate = row[5] || new Date().toISOString().split('T')[0];
          const rawCampusName = row[6] || 'Cơ sở chính';
          const rawDeptName = row[7] || '';
          const rawRoomName = row[8] || 'Phòng kho';
          const rawStatusText = row[9] || 'Trong kho';
          const rawManagerName = row[10] || '';
          const rawIsQtyText = row[11] || 'Không';
          const rawQuantityVal = parseInt(row[12] || '1', 10) || 1;

          // Resolve Category 
          let matchedCat = currentCats.find(c => c.name.toLowerCase() === rawCatName.trim().toLowerCase()) ||
                           newCats.find(c => c.name.toLowerCase() === rawCatName.trim().toLowerCase());
          if (!matchedCat) {
            matchedCat = {
              id: `cat-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
              name: rawCatName.trim(),
              iconName: 'Tag',
              isQuantityBased: rawIsQtyText.toLowerCase().includes('có') || rawIsQtyText.toLowerCase().includes('yes')
            };
            newCats.push(matchedCat);
          }

          // Resolve Campus
          let matchedCam = currentCams.find(c => c.name.toLowerCase() === rawCampusName.trim().toLowerCase()) ||
                           newCams.find(c => c.name.toLowerCase() === rawCampusName.trim().toLowerCase());
          if (!matchedCam) {
            matchedCam = {
              id: `cam-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
              name: rawCampusName.trim(),
              address: 'Nhập tự động bằng tải file'
            };
            newCams.push(matchedCam);
          }

          // Resolve Department (under that campus)
          let matchedDept: Department | null = null;
          if (rawDeptName.trim()) {
            matchedDept = currentDepts.find(d => d.name.toLowerCase() === rawDeptName.trim().toLowerCase() && d.campusId === matchedCam.id) ||
                          newDepts.find(d => d.name.toLowerCase() === rawDeptName.trim().toLowerCase() && d.campusId === matchedCam.id) || null;
            if (!matchedDept) {
              matchedDept = {
                id: `dept-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
                campusId: matchedCam.id,
                name: rawDeptName.trim()
              };
              newDepts.push(matchedDept);
            }
          }

          // Resolve Room (under that campus & department)
          let matchedRoom = currentRooms.find(r => r.name.toLowerCase() === rawRoomName.trim().toLowerCase() && r.campusId === matchedCam.id && r.departmentId === (matchedDept?.id || null)) ||
                             newRooms.find(r => r.name.toLowerCase() === rawRoomName.trim().toLowerCase() && r.campusId === matchedCam.id && r.departmentId === (matchedDept?.id || null));
          if (!matchedRoom) {
            matchedRoom = {
              id: `room-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
              campusId: matchedCam.id,
              departmentId: matchedDept?.id || null,
              name: rawRoomName.trim()
            };
            newRooms.push(matchedRoom);
          }

          // Resolve User/Manager
          let matchedUser: User | null = null;
          if (rawManagerName.trim()) {
            matchedUser = currentUsrs.find(u => u.fullName.toLowerCase() === rawManagerName.trim().toLowerCase()) ||
                          newUsrs.find(u => u.fullName.toLowerCase() === rawManagerName.trim().toLowerCase()) || null;
            if (!matchedUser) {
              matchedUser = {
                id: `usr-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
                code: `NV-${1000 + Math.floor(Math.random() * 9000)}`,
                fullName: rawManagerName.trim(),
                role: 'Nhân viên',
                departmentId: matchedDept?.id || '',
                email: `nv.${Date.now()}@bamboo.edu.vn`,
                phone: '0901234567'
              };
              newUsrs.push(matchedUser);
            }
          }

          // Status Mapping
          let status: AssetStatus = 'stored';
          const normalizedStatus = rawStatusText.toLowerCase();
          if (normalizedStatus.includes('sử dụng') || normalizedStatus.includes('active') || normalizedStatus.includes('hoạt động')) {
            status = 'active';
          } else if (normalizedStatus.includes('sửa') || normalizedStatus.includes('repair')) {
            status = 'repairing';
          } else if (normalizedStatus.includes('hỏng') || normalizedStatus.includes('broken')) {
            status = 'broken';
          }

          const isQuantityBased = rawIsQtyText.toLowerCase().includes('có') || rawIsQtyText.toLowerCase().includes('yes') || matchedCat.isQuantityBased;

          const finalAsset: Asset = {
            id: `as-${Date.now()}-${i}-${Math.floor(Math.random() * 1000)}`,
            code: rawCode.trim(),
            name: rawName.trim(),
            categoryId: matchedCat.id,
            configuration: rawConfig.trim(),
            status,
            originalPrice: rawOriginalPrice,
            purchaseDate: rawPurchaseDate.trim(),
            campusId: matchedCam.id,
            departmentId: matchedDept?.id || '',
            roomId: matchedRoom.id,
            currentUserId: matchedUser?.id || null,
            isQuantityBased,
            quantity: isQuantityBased ? rawQuantityVal : 1
          };

          newAssets.push(finalAsset);

          assetsToCreatePreview.push({
            ...finalAsset,
            categoryName: matchedCat.name,
            campusName: matchedCam.name,
            departmentName: matchedDept?.name || 'Trực thuộc Cơ sở',
            roomName: matchedRoom.name,
            userName: matchedUser?.fullName || 'Thủ kho / Trống',
            isDuplicate
          });
        }

        if (newAssets.length === 0) {
          setImportError('Không tìm thấy bản ghi thiết bị hợp lệ nào trong file CSV!');
          return;
        }

        setImportPreview({
          assetsToCreate: assetsToCreatePreview,
          createdCategoriesCount: newCats.length,
          createdCampusesCount: newCams.length,
          createdDepartmentsCount: newDepts.length,
          createdRoomsCount: newRooms.length,
          createdUsersCount: newUsrs.length,
          duplicateCodesCount,
          parsedRows: dataRows,
          rawImportData: {
            newAssets,
            newCats,
            newCams,
            newDepts,
            newRooms,
            newUsrs
          }
        });

      } catch (err: any) {
        setImportError(`Đã xảy ra lỗi khi đọc file: ${err?.message || err}`);
      }
    };
    reader.readAsText(file);
  };

  const handleConfirmImport = () => {
    if (!importPreview) return;
    const { rawImportData } = importPreview;

    onBulkImport(
      rawImportData.newAssets,
      rawImportData.newCats,
      rawImportData.newCams,
      rawImportData.newDepts,
      rawImportData.newRooms,
      rawImportData.newUsrs
    );

    setImportSuccess(`Đã nhập thành công toàn bộ danh sách gồm ${rawImportData.newAssets.length} thiết bị và tạo mới các Cơ sở, Nhóm, Phòng bãi liên quan.`);
    setIsImportOpen(false);
    setImportFile(null);
    setImportPreview(null);
    
    // Clear success banner after 4s
    setTimeout(() => {
      setImportSuccess(null);
    }, 4000);
  };

  // States for Repair Custom Logging
  const [activeDetailTab, setActiveDetailTab] = useState<'transfers' | 'repairs'>('transfers');
  const [repDate, setRepDate] = useState('');
  const [repDesc, setRepDesc] = useState('');
  const [repSupplier, setRepSupplier] = useState('');
  const [repCost, setRepCost] = useState(0);

  const activeDetailedAsset = useMemo(() => {
    if (!detailAsset) return null;
    return assets.find(a => a.id === detailAsset.id) || detailAsset;
  }, [assets, detailAsset]);

  const handleOpenDetailModal = (asset: Asset) => {
    setDetailAsset(asset);
    setActiveDetailTab('transfers');
    setRepDate(new Date().toISOString().split('T')[0]);
    setRepDesc('');
    setRepSupplier('');
    setRepCost(0);
  };

  const handleAddRepair = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeDetailedAsset) return;
    if (!repDesc.trim() || !repSupplier.trim()) {
      alert('Vui lòng điền nội dung sửa chữa và nhà cung cấp!');
      return;
    }
    const newRepair = {
      id: `rep-${Date.now()}`,
      date: repDate || new Date().toISOString().split('T')[0],
      description: repDesc.trim(),
      supplier: repSupplier.trim(),
      cost: Number(repCost) || 0
    };

    const updatedAsset = {
      ...activeDetailedAsset,
      repairs: [...(activeDetailedAsset.repairs || []), newRepair]
    };

    onUpdateAsset(updatedAsset);
    
    // Clear repair inputs
    setRepDesc('');
    setRepSupplier('');
    setRepCost(0);
    setRepDate(new Date().toISOString().split('T')[0]);
  };

  const handleDeleteRepair = (repairId: string) => {
    if (!activeDetailedAsset) return;
    if (!window.confirm('Bạn có chắc chắn muốn xóa nhật ký sửa chữa này?')) return;
    
    const updatedAsset = {
      ...activeDetailedAsset,
      repairs: (activeDetailedAsset.repairs || []).filter(r => r.id !== repairId)
    };
    
    onUpdateAsset(updatedAsset);
  };

  // Add/Edit Form State
  const [formCode, setFormCode] = useState('');
  const [formName, setFormName] = useState('');
  const [formCategoryId, setFormCategoryId] = useState('');
  const [formConfiguration, setFormConfiguration] = useState('');
  const [formStatus, setFormStatus] = useState<AssetStatus>('stored');
  const [formOriginalPrice, setFormOriginalPrice] = useState(0);
  const [formPurchaseDate, setFormPurchaseDate] = useState('');
  const [formCampusId, setFormCampusId] = useState('');
  const [formDepartmentId, setFormDepartmentId] = useState('');
  const [formRoomId, setFormRoomId] = useState('');
  const [formCurrentUserId, setFormCurrentUserId] = useState('');
  const [formIsQuantityBased, setFormIsQuantityBased] = useState(false);
  const [formQuantity, setFormQuantity] = useState(1);
  const [formImageUrl, setFormImageUrl] = useState('');

  // Transfer Form State
  const [transUserId, setTransUserId] = useState('');
  const [transCampusId, setTransCampusId] = useState('');
  const [transDepartmentId, setTransDepartmentId] = useState('');
  const [transRoomId, setTransRoomId] = useState('');
  const [transReason, setTransReason] = useState('');
  const [transQuantity, setTransQuantity] = useState(1);

  // Cascading Location selections helper for forms
  const filteredDepartments = useMemo(() => {
    const activeCampus = formCampusId || transCampusId;
    return departments.filter(d => d.campusId === activeCampus);
  }, [departments, formCampusId, transCampusId]);

  const filteredRooms = useMemo(() => {
    const activeCampus = formCampusId || transCampusId;
    const activeDept = formDepartmentId || transDepartmentId;
    return rooms.filter(r => r.campusId === activeCampus && (!activeDept || r.departmentId === activeDept));
  }, [rooms, formCampusId, formDepartmentId, transCampusId, transDepartmentId]);

  // Handle Opening Add Modal
  const openAddModal = () => {
    const firstCatId = categories[0]?.id || '';
    setFormCode(`TS-TB-${Math.floor(1000 + Math.random() * 9000)}`);
    setFormName('');
    setFormCategoryId(firstCatId);
    setFormConfiguration('');
    setFormStatus('stored');
    setFormOriginalPrice(15000000);
    setFormPurchaseDate(new Date().toISOString().split('T')[0]);
    setFormCampusId(campuses[0]?.id || '');
    setFormDepartmentId('');
    setFormRoomId('');
    setFormCurrentUserId('');
    setFormImageUrl('');
    
    // Auto-detect if first category is bulk quantity-based
    const firstCat = categories.find(c => c.id === firstCatId);
    setFormIsQuantityBased(firstCat?.isQuantityBased || false);
    setFormQuantity(firstCat?.isQuantityBased ? 50 : 1);
    setIsAddOpen(true);
  };

  // Handle Opening Edit Modal
  const openEditModal = (asset: Asset) => {
    setEditingAsset(asset);
    setFormCode(asset.code);
    setFormName(asset.name);
    setFormCategoryId(asset.categoryId);
    setFormConfiguration(asset.configuration);
    setFormStatus(asset.status);
    setFormOriginalPrice(asset.originalPrice);
    setFormPurchaseDate(asset.purchaseDate);
    setFormCampusId(asset.campusId);
    setFormDepartmentId(asset.departmentId);
    setFormRoomId(asset.roomId);
    setFormCurrentUserId(asset.currentUserId || '');
    setFormIsQuantityBased(asset.isQuantityBased || false);
    setFormQuantity(asset.quantity || 1);
    setFormImageUrl(asset.imageUrl || '');
  };

  // Submit Add Form
  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formCode.trim() || !formName.trim()) {
      alert('Vui lòng điền mã và tên tài sản!');
      return;
    }
    onAddAsset({
      code: formCode,
      name: formName,
      categoryId: formCategoryId,
      configuration: formConfiguration,
      status: formStatus,
      originalPrice: Number(formOriginalPrice) || 0,
      purchaseDate: formPurchaseDate,
      campusId: formCampusId,
      departmentId: formDepartmentId,
      roomId: formRoomId,
      currentUserId: formCurrentUserId || null,
      isQuantityBased: formIsQuantityBased,
      quantity: formIsQuantityBased ? Number(formQuantity) : 1,
      imageUrl: formImageUrl.trim() || undefined,
    });
    setIsAddOpen(false);
  };

  // Submit Edit Form
  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAsset) return;
    if (!formCode.trim() || !formName.trim()) {
      alert('Vui lòng điền đầy đủ mã và tên!');
      return;
    }
    onUpdateAsset({
      ...editingAsset,
      code: formCode,
      name: formName,
      categoryId: formCategoryId,
      configuration: formConfiguration,
      status: formStatus,
      originalPrice: Number(formOriginalPrice) || 0,
      purchaseDate: formPurchaseDate,
      campusId: formCampusId,
      departmentId: formDepartmentId,
      roomId: formRoomId,
      currentUserId: formCurrentUserId || null,
      isQuantityBased: formIsQuantityBased,
      quantity: formIsQuantityBased ? Number(formQuantity) : 1,
      imageUrl: formImageUrl.trim() || undefined,
    });
    setEditingAsset(null);
  };

  // Submit Handover / Return / Relocation Transaction
  const handleActionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!actionAsset) return;
    const { asset, type } = actionAsset;

    // Check quantity bounds
    if (asset.isQuantityBased) {
      if (!transQuantity || transQuantity <= 0) {
        alert('Số lượng điều chuyển phải lớn hơn 0!');
        return;
      }
      if (transQuantity > (asset.quantity || 1)) {
        alert(`Số lượng yêu cầu (${transQuantity}) vượt quá số lượng hiện có (${asset.quantity || 1})!`);
        return;
      }
    }

    let targetUser: string | null = asset.currentUserId;
    let targetLocation = { 
      campusId: asset.campusId, 
      departmentId: asset.departmentId, 
      roomId: asset.roomId 
    };

    if (type === 'handover') {
      if (!transUserId) {
        alert('Vui lòng chọn người tiếp nhận!');
        return;
      }
      targetUser = transUserId;
      // Location is also chosen
      if (transCampusId) {
        targetLocation = {
          campusId: transCampusId,
          departmentId: transDepartmentId,
          roomId: transRoomId
        };
      }
    } else if (type === 'return') {
      targetUser = null;
      // Stored location
      if (transCampusId) {
        targetLocation = {
          campusId: transCampusId,
          departmentId: transDepartmentId,
          roomId: transRoomId
        };
      }
    } else if (type === 'relocate') {
      if (!transCampusId || !transRoomId) {
        alert('Vui lòng chọn vị trí đầy đủ (Phòng bãi, cơ sở)!');
        return;
      }
      targetLocation = {
        campusId: transCampusId,
        departmentId: transDepartmentId,
        roomId: transRoomId
      };
    }

    onLogTransfer(
      asset.id,
      type,
      targetUser,
      targetLocation,
      transReason.trim() || (type === 'handover' ? 'Bàn giao thiết bị định kỳ' : type === 'return' ? 'Hoàn trả về kho' : 'Điều phối địa điểm sử dụng'),
      asset.isQuantityBased ? Number(transQuantity) : undefined
    );

    // Reset action state
    setActionAsset(null);
    setTransUserId('');
    setTransCampusId('');
    setTransDepartmentId('');
    setTransRoomId('');
    setTransReason('');
    setTransQuantity(1);
  };

  // Open Handover / Return dialog
  const openActionDialog = (asset: Asset, type: 'handover' | 'return' | 'relocate') => {
    setActionAsset({ asset, type });
    setTransQuantity(asset.quantity || 1);
    if (type === 'handover') {
      setTransUserId(users[0]?.id || '');
      setTransCampusId(asset.campusId);
      setTransDepartmentId(asset.departmentId);
      setTransRoomId(asset.roomId);
    } else if (type === 'return') {
      setTransCampusId(campuses[0]?.id || '');
      setTransDepartmentId('');
      setTransRoomId('');
    } else { // relocate
      setTransCampusId(asset.campusId);
      setTransDepartmentId(asset.departmentId);
      setTransRoomId(asset.roomId);
    }
    setTransReason('');
  };

  // Filter & Sort Logic
  const filteredAssets = useMemo(() => {
    return assets
      .filter(asset => {
        const matchesSearch = 
          asset.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          asset.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
          asset.configuration.toLowerCase().includes(searchQuery.toLowerCase());

        const matchesCategory = selectedCategory === 'all' || asset.categoryId === selectedCategory;
        const matchesCampus = selectedCampus === 'all' || asset.campusId === selectedCampus;
        const matchesStatus = selectedStatus === 'all' || asset.status === selectedStatus;

        return matchesSearch && matchesCategory && matchesCampus && matchesStatus;
      })
      .sort((a, b) => {
        let valueA = a[sortField];
        let valueB = b[sortField];

        if (typeof valueA === 'string') {
          return sortOrder === 'asc' 
            ? valueA.localeCompare(valueB as string) 
            : (valueB as string).localeCompare(valueA);
        } else {
          return sortOrder === 'asc' 
            ? (valueA as number) - (valueB as number) 
            : (valueB as number) - (valueA as number);
        }
      });
  }, [assets, searchQuery, selectedCategory, selectedCampus, selectedStatus, sortField, sortOrder]);

  const toggleSort = (field: 'name' | 'code' | 'purchaseDate' | 'originalPrice') => {
    if (sortField === field) {
      setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  // Reset Filters helper
  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setSelectedCampus('all');
    setSelectedStatus('all');
  };

  // Helper getters
  const getCategoryName = (id: string) => categories.find(c => c.id === id)?.name || id;
  const getCampusName = (id: string) => campuses.find(c => c.id === id)?.name || id;
  const getDeptName = (id: string) => departments.find(d => d.id === id)?.name || 'N/A';
  const getRoomName = (id: string) => rooms.find(r => r.id === id)?.name || 'N/A';
  const getUserName = (idOrName: string | null) => {
    if (!idOrName) return '-';
    return users.find(u => u.id === idOrName)?.fullName || idOrName;
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification for Bulk Import */}
      {importSuccess && (
        <div className="bg-emerald-950/80 border border-emerald-800 text-emerald-300 p-4 rounded-xl flex items-center gap-3 shadow-lg animate-fade-in">
          <CheckCircle className="text-emerald-500 shrink-0" size={18} />
          <div className="text-xs font-semibold leading-relaxed">{importSuccess}</div>
          <button onClick={() => setImportSuccess(null)} className="ml-auto text-emerald-500 hover:text-emerald-400">
            <X size={16} />
          </button>
        </div>
      )}

      {/* Search and Filters Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex flex-col md:flex-row gap-3 justify-between items-start md:items-center">
          <div className="relative w-full md:max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
            <input
              type="text"
              placeholder="Tìm kiếm theo mã S/N, tên tài sản hoặc cấu hình..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 text-slate-100 placeholder-slate-500 pl-10 pr-4 py-2.5 rounded-xl text-sm focus:outline-none focus:border-emerald-500/80 focus:ring-1 focus:ring-emerald-500/80 transition-colors"
            />
          </div>
          <div className="flex w-full md:w-auto gap-2.5">
            <button
              onClick={openAddModal}
              className="flex-1 md:flex-initial flex items-center justify-center gap-1.5 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-medium transition-colors outline-none"
            >
              <Plus size={16} />
              <span>Thêm mới tài sản</span>
            </button>
            <button
              onClick={() => {
                setImportFile(null);
                setImportError(null);
                setImportPreview(null);
                setIsImportOpen(true);
              }}
              className="flex items-center justify-center gap-1.5 px-4 py-2.5 bg-slate-805 bg-slate-850 hover:bg-slate-800 text-slate-200 border border-slate-800 hover:border-emerald-500/50 hover:text-emerald-400 rounded-xl text-sm font-medium transition-all outline-none"
              title="Nhập danh sách thiết bị bằng tải file mẫu CSV"
            >
              <Upload size={15} />
              <span>Nhập Excel/CSV</span>
            </button>
            <button
              onClick={() => exportAssetsToExcel(assets, categories, campuses, departments, rooms, users)}
              className="flex items-center justify-center gap-1.5 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-sm font-medium transition-colors outline-none"
              title="Xuất Excel tổng hợp"
            >
              <FileSpreadsheet size={16} />
              <span className="hidden sm:inline">Xuất Excel</span>
            </button>
          </div>
        </div>

        {/* Filters Select Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 pt-3 border-t border-slate-800/60 items-center">
          {/* Category Filter */}
          <div className="space-y-1">
            <label className="text-[10px] text-slate-400 font-bold uppercase font-mono tracking-wider">Nhóm tài sản</label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 text-slate-300 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-emerald-500"
            >
              <option value="all">Tất cả các nhóm ({categories.length})</option>
              {categories.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          {/* Campus Filter */}
          <div className="space-y-1">
            <label className="text-[10px] text-slate-400 font-bold uppercase font-mono tracking-wider">Cơ sở</label>
            <select
              value={selectedCampus}
              onChange={(e) => setSelectedCampus(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 text-slate-300 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-emerald-500"
            >
              <option value="all">Tất cả cơ sở ({campuses.length})</option>
              {campuses.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div className="space-y-1">
            <label className="text-[10px] text-slate-400 font-bold uppercase font-mono tracking-wider">Tình trạng</label>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 text-slate-300 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-emerald-500"
            >
              <option value="all">Tất cả tình trạng</option>
              <option value="active">🟢 Đang sử dụng</option>
              <option value="stored">🔵 Trong kho bãi</option>
              <option value="repairing">🟡 Đang sửa chữa</option>
              <option value="broken">🔴 Đã hỏng hóc</option>
            </select>
          </div>

          {/* Reset button or matching info */}
          <div className="pt-5 flex justify-end">
            {(selectedCategory !== 'all' || selectedCampus !== 'all' || selectedStatus !== 'all' || searchQuery !== '') ? (
              <button
                onClick={resetFilters}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-red-950/40 border border-red-900/60 hover:bg-red-900/40 text-red-400 rounded-lg text-xs font-semibold transition-colors outline-none"
              >
                <X size={13} />
                <span>Xóa các bộ lọc</span>
              </button>
            ) : (
              <span className="text-xs text-slate-500 italic block pr-1">
                Tìm thấy <b>{filteredAssets.length}</b> kết quả phù hợp
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Main Asset Table View */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-950/60 text-slate-400 text-xs font-bold uppercase font-sans">
                <th className="py-3.5 px-4 cursor-pointer hover:text-slate-200" onClick={() => toggleSort('code')}>
                  Mã tài sản S/N {sortField === 'code' && (sortOrder === 'asc' ? '↑' : '↓')}
                </th>
                <th className="py-3.5 px-4 cursor-pointer hover:text-slate-200" onClick={() => toggleSort('name')}>
                  Tên thiết bị {sortField === 'name' && (sortOrder === 'asc' ? '↑' : '↓')}
                </th>
                <th className="py-3.5 px-4">Nhóm</th>
                <th className="py-3.5 px-4 cursor-pointer hover:text-slate-200" onClick={() => toggleSort('originalPrice')}>
                  Nguyên giá {sortField === 'originalPrice' && (sortOrder === 'asc' ? '↑' : '↓')}
                </th>
                <th className="py-3.5 px-4">Vị trí hiện tại</th>
                <th className="py-3.5 px-4">Người quản lý</th>
                <th className="py-3.5 px-4">Tình trạng</th>
                <th className="py-3.5 px-4 text-center">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {filteredAssets.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-500 font-medium text-sm">
                    Không tìm thấy thiết bị nào phù hợp với bộ lọc hiện tại.
                  </td>
                </tr>
              ) : (
                filteredAssets.map((asset) => {
                  const categoryIcon = categories.find(c => c.id === asset.categoryId);
                  const isBroken = asset.status === 'broken';
                  const isStored = asset.status === 'stored';
                  const isRepair = asset.status === 'repairing';

                  return (
                    <tr key={asset.id} className="hover:bg-slate-800/40 text-xs text-slate-300 transition-colors">
                      <td className="py-4 px-4 font-mono text-slate-200">
                        <div className="font-bold">{asset.code}</div>
                        {asset.isQuantityBased ? (
                          <div className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-emerald-950/90 border border-emerald-900/60 text-emerald-400 rounded text-[10px] font-bold mt-1">
                            SL: <b>{asset.quantity || 1}</b> chiếc
                          </div>
                        ) : (
                          <div className="text-[10px] text-slate-500 font-medium mt-0.5">Mã S/N đơn chiếc</div>
                        )}
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-3">
                          {asset.imageUrl && (
                            <div className="w-10 h-10 rounded-lg overflow-hidden bg-slate-950 border border-slate-800/80 flex-shrink-0 flex items-center justify-center">
                              <img
                                src={asset.imageUrl}
                                alt={asset.name}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                  (e.currentTarget as HTMLImageElement).style.display = 'none';
                                }}
                              />
                            </div>
                          )}
                          <div className="min-w-0">
                            <div className="font-semibold text-slate-100 text-sm truncate max-w-[220px]" title={asset.name}>{asset.name}</div>
                            <p className="text-[11px] text-slate-400 truncate max-w-[220px]" title={asset.configuration}>
                              {asset.configuration}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <span className="bg-slate-800 px-2 py-1 rounded-md text-slate-300 text-[11px]">
                          {getCategoryName(asset.categoryId)}
                        </span>
                      </td>
                      <td className="py-4 px-4 font-mono text-slate-200">
                        <div className="font-semibold">{formatVND(asset.originalPrice)}</div>
                        {asset.isQuantityBased && (
                          <div className="text-[10px] text-slate-400 font-sans mt-0.5 leading-none">
                            Tổng: <b>{formatVND(asset.originalPrice * (asset.quantity || 1))}</b>
                          </div>
                        )}
                      </td>
                      <td className="py-4 px-4">
                        <div className="font-medium text-slate-200">{getRoomName(asset.roomId)}</div>
                        <div className="text-[10px] text-slate-500 leading-none mt-0.5">
                          {getDeptName(asset.departmentId)} ◦ {getCampusName(asset.campusId)}
                        </div>
                      </td>
                      <td className="py-4 px-4 font-medium text-slate-300">
                        {asset.currentUserId ? (
                          <div className="flex items-center gap-1 text-slate-200">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                            <span>{getUserName(asset.currentUserId)}</span>
                          </div>
                        ) : (
                          <span className="text-slate-500">Thủ kho / Trống</span>
                        )}
                      </td>
                      <td className="py-4 px-4">
                        <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-bold ${
                          isBroken 
                            ? 'bg-red-950/70 text-red-400 border border-red-900/60' 
                            : isStored 
                            ? 'bg-blue-950/70 text-blue-400 border border-blue-900/60' 
                            : isRepair 
                            ? 'bg-amber-950/70 text-amber-400 border border-amber-900/60' 
                            : 'bg-emerald-950/70 text-emerald-400 border border-emerald-900/60'
                        }`}>
                          <span className={`w-1 h-1 rounded-full ${
                            isBroken ? 'bg-red-400' : isStored ? 'bg-blue-400' : isRepair ? 'bg-amber-400' : 'bg-emerald-400'
                          }`} />
                          {asset.status === 'active' ? 'Đang sử dụng' : asset.status === 'stored' ? 'Trong kho' : asset.status === 'repairing' ? 'Đang sửa' : 'Đã hỏng'}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex justify-center items-center gap-1.5">
                          {/* Quick Actions (Handover/Return/Relocate) */}
                          {asset.status === 'stored' ? (
                            <button
                              onClick={() => openActionDialog(asset, 'handover')}
                              className="p-1.5 bg-emerald-950/80 border border-emerald-800/40 text-emerald-400 rounded-lg hover:bg-emerald-600 hover:text-white transition-all outline-none"
                              title="Bàn giao sử dụng"
                            >
                              <UserCheck size={14} />
                            </button>
                          ) : (
                            <button
                              onClick={() => openActionDialog(asset, 'return')}
                              className="p-1.5 bg-red-950/80 border border-red-800/40 text-red-400 rounded-lg hover:bg-red-600 hover:text-white transition-all outline-none"
                              title="Thu hồi về kho"
                            >
                              <CornerDownRight size={14} />
                            </button>
                          )}
                          
                          <button
                            onClick={() => openActionDialog(asset, 'relocate')}
                            className="p-1.5 bg-slate-800/80 border border-slate-700/60 text-slate-300 rounded-lg hover:bg-slate-700 transition-all outline-none"
                            title="Điều phối vị trí"
                          >
                            <ArrowLeftRight size={14} />
                          </button>

                          <button
                            onClick={() => handleOpenDetailModal(asset)}
                            className="p-1.5 bg-slate-800/80 border border-slate-700/60 text-slate-300 rounded-lg hover:bg-slate-700 transition-all outline-none"
                            title="Xem chi tiết lịch sử"
                          >
                            <Info size={14} />
                          </button>

                          <button
                            onClick={() => openEditModal(asset)}
                            className="p-1.5 bg-slate-800/85 text-slate-400 rounded-lg hover:bg-emerald-600 hover:text-white transition-colors outline-none"
                            title="Chỉnh sửa tài sản"
                          >
                            <Edit2 size={13} />
                          </button>

                          <button
                            onClick={() => {
                              if (confirm(`Bạn có chắc muốn xóa tài sản: ${asset.name} (${asset.code}) không?`)) {
                                onDeleteAsset(asset.id);
                              }
                            }}
                            className="p-1.5 bg-slate-800/85 text-slate-400 rounded-lg hover:bg-red-600 hover:text-white transition-colors outline-none"
                            title="Xóa tài sản"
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
      </div>

      {/* MODAL: IMPORT EXCEL/CSV */}
      {isImportOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl modal-animation">
            <div className="bg-slate-950 p-4 border-b border-slate-800 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Upload className="text-emerald-500" size={18} />
                <h3 className="font-bold text-slate-100 text-sm">Nhập Danh Sách Thiết Bị Hàng Loạt</h3>
              </div>
              <button 
                onClick={() => {
                  setIsImportOpen(false);
                  setImportFile(null);
                  setImportPreview(null);
                  setImportError(null);
                }} 
                className="text-slate-400 hover:text-slate-200 outline-none"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-5 space-y-4 max-h-[80vh] overflow-y-auto">
              {/* Step 1: Download template Instructions */}
              {!importPreview && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-slate-950/40 border border-slate-800/80 rounded-xl p-4 space-y-3 flex flex-col justify-between">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-1.5">
                        <Download className="text-emerald-500" size={16} />
                        <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wide">1. Tải file mẫu CSV</h4>
                      </div>
                      <p className="text-[11px] text-slate-400 leading-normal">
                        Tải file mẫu chuẩn hóa tiếng Việt, chỉnh sửa trực tiếp bằng Excel, Numbers hoặc Google Sheets và lưu thành file CSV.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleDownloadTemplate}
                      className="w-full flex items-center justify-center gap-1.5 py-2 px-3 bg-slate-850 hover:bg-slate-850/80 text-emerald-400 border border-slate-800 hover:border-slate-750 rounded-xl text-xs font-bold transition-all outline-none"
                    >
                      <Download size={14} />
                      <span>Tải file CSV mẫu chuẩn</span>
                    </button>
                  </div>

                  <div className="bg-slate-950/40 border border-slate-800/80 rounded-xl p-4 space-y-2 text-[11px] text-slate-400">
                    <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wide flex items-center gap-1.5 mb-2">
                      <Info size={14} className="text-slate-400" />
                      Quy chuẩn cột dữ liệu:
                    </h4>
                    <ul className="space-y-1 list-disc list-inside">
                      <li><b>Mã thiết bị:</b> Duy nhất, không được trùng lặp.</li>
                      <li><b>Nhóm tài sản:</b> VD: Máy tính, Bàn ghế, Âm thanh...</li>
                      <li><b>Vị trí:</b> Điền tên Cơ sở, Bộ phận và Phòng bãi cụ thể.</li>
                      <li><b>Nếu Vị trí/Nhóm/Giao cho</b> chưa tồn tại trên hệ thống, trình nhập dữ liệu Bamboo School sẽ <b>tự động khởi tạo</b>!</li>
                    </ul>
                  </div>
                </div>
              )}

              {/* Step 2: File Select Drag & Drop area */}
              {!importPreview && (
                <div className="space-y-2">
                  <label className="text-xs text-slate-300 font-bold block">2. Chọn file CSV của bạn</label>
                  <div className="relative border-2 border-dashed border-slate-800 hover:border-emerald-500/55 rounded-2xl p-8 flex flex-col items-center justify-center text-center bg-slate-950/20 transition-all cursor-pointer group">
                    <input
                      type="file"
                      accept=".csv"
                      onChange={handleCSVUpload}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                    <Upload size={32} className="text-slate-500 group-hover:text-emerald-500 transition-colors mb-2.5" />
                    {importFile ? (
                      <div className="space-y-1">
                        <p className="text-xs font-bold text-slate-350 truncate max-w-sm">{importFile.name}</p>
                        <p className="text-[10px] text-slate-505 font-medium">{(importFile.size / 1024).toFixed(1)} KB</p>
                      </div>
                    ) : (
                      <div className="space-y-1">
                        <p className="text-xs font-semibold text-slate-300">Nhấp vào đây hoặc kéo thả file CSV vào</p>
                        <p className="text-[10px] text-slate-500">Chỉ hỗ trợ định dạng .csv chuẩn mã hóa UTF-8</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Parsing Validation Error */}
              {importError && (
                <div className="bg-red-950/60 border border-red-900/60 rounded-xl p-3 flex items-start gap-2.5 text-xs text-red-300 animate-fade-in">
                  <AlertTriangle className="text-red-500 shrink-0 mt-0.5" size={16} />
                  <p className="leading-normal">{importError}</p>
                </div>
              )}

              {/* Step 3: Interactive Data Preview */}
              {importPreview && (
                <div className="space-y-3.5 animate-fade-in">
                  <div className="bg-slate-950/50 border border-slate-800 rounded-xl p-4 grid grid-cols-2 sm:grid-cols-3 gap-3.5 text-center">
                    <div className="space-y-1 border-r border-slate-800/80">
                      <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wide">Thiết bị dự kiến</span>
                      <p className="text-lg font-extrabold text-slate-200 font-mono">{importPreview.assetsToCreate.length}</p>
                    </div>
                    <div className="space-y-1 border-r border-slate-800/80">
                      <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wide">Mã trùng (bỏ qua)</span>
                      <p className={`text-lg font-extrabold font-mono ${importPreview.duplicateCodesCount > 0 ? 'text-amber-500' : 'text-slate-200'}`}>
                        {importPreview.duplicateCodesCount}
                      </p>
                    </div>
                    <div className="space-y-1 col-span-2 sm:col-span-1 border-slate-800/80">
                      <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wide">Khởi tạo mới</span>
                      <div className="text-[10px] text-emerald-400 font-semibold mt-1">
                        {importPreview.createdCategoriesCount > 0 && `+${importPreview.createdCategoriesCount} Nhóm `}
                        {importPreview.createdCampusesCount > 0 && `+${importPreview.createdCampusesCount} Cơ sở `}
                        {importPreview.createdRoomsCount > 0 && `+${importPreview.createdRoomsCount} Phòng `}
                        {importPreview.createdCategoriesCount === 0 && importPreview.createdCampusesCount === 0 && importPreview.createdRoomsCount === 0 && 'Không phát sinh'}
                      </div>
                    </div>
                  </div>

                  {importPreview.duplicateCodesCount > 0 && (
                    <div className="bg-amber-950/60 border border-amber-900/60 rounded-xl p-3 flex items-start gap-2 text-xs text-amber-300">
                      <AlertTriangle className="text-amber-500 shrink-0 mt-0.5" size={15} />
                      <p className="leading-snug">
                        Hệ thống phát hiện có <b>{importPreview.duplicateCodesCount} mã tài sản</b> bị trùng lặp với cơ sở dữ liệu hiện có. Trình nhập sẽ tự động bỏ qua dòng này để tránh phá hỏng cấu trúc. Bạn có thể tiến hành nhập tiếp tục các thiết bị không bị trùng.
                      </p>
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label className="text-xs text-slate-300 font-bold block">Xem trước danh sách (Sản phẩm sẽ được nhập):</label>
                    <div className="border border-slate-800 rounded-xl overflow-hidden max-h-[220px] overflow-y-auto bg-slate-950/40">
                      <table className="w-full border-collapse text-left text-[11px]">
                        <thead>
                          <tr className="bg-slate-950 text-slate-400 border-b border-slate-850 font-bold">
                            <th className="py-2.5 px-3">Mã S/N</th>
                            <th className="py-2.5 px-3">Tên tài sản</th>
                            <th className="py-2.5 px-3">Nhóm</th>
                            <th className="py-2.5 px-3">Vị trí phòng bãi</th>
                            <th className="py-2.5 px-3">Người quản lý</th>
                            <th className="py-2.5 px-3 text-right">Giá</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-850">
                          {importPreview.assetsToCreate.map((asset, index) => (
                            <tr key={index} className={`hover:bg-slate-900/40 ${asset.isDuplicate ? 'bg-red-950/20 text-red-400/80 border-b border-red-900/40' : 'text-slate-300'}`}>
                              <td className="py-2 px-3 font-mono font-bold">
                                {asset.code}
                                {asset.isDuplicate && <span className="block text-[9px] text-red-500 font-sans mt-0.5 font-normal">(Đã có trên hệ thống)</span>}
                              </td>
                              <td className="py-2 px-3 truncate max-w-[125px]" title={asset.name}>{asset.name}</td>
                              <td className="py-2 px-3">
                                <span className="bg-slate-800 px-1.5 py-0.5 rounded text-slate-400">{asset.categoryName}</span>
                              </td>
                              <td className="py-2 px-3">
                                <div>{asset.roomName}</div>
                                <div className="text-[9px] text-slate-500">{asset.campusName}</div>
                              </td>
                              <td className="py-2 px-3">{asset.userName}</td>
                              <td className="py-2 px-3 text-right font-mono font-bold">{formatVND(asset.originalPrice || 0)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              <div className="pt-4 flex gap-2 justify-end border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    setIsImportOpen(false);
                    setImportFile(null);
                    setImportPreview(null);
                    setImportError(null);
                  }}
                  className="px-4 py-2 text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl outline-none"
                >
                  Đóng
                </button>
                {importPreview ? (
                  <button
                    type="button"
                    onClick={handleConfirmImport}
                    className="px-4 py-2 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl outline-none flex items-center gap-1.5"
                  >
                    <CheckCircle size={14} />
                    <span>Xác nhận nhập ({importPreview.assetsToCreate.filter(a => !a.isDuplicate).length})</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled
                    className="px-4 py-2 text-xs font-semibold bg-slate-800 text-slate-600 rounded-xl outline-none cursor-not-allowed"
                  >
                    Xác nhận nhập
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: ADD ASSET */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl modal-animation">
            <div className="bg-slate-950 p-4 border-b border-slate-800 flex justify-between items-center">
              <h3 className="font-bold text-slate-100 text-base">Thêm Mới Tài Sản Trường Học</h3>
              <button onClick={() => setIsAddOpen(false)} className="text-slate-400 hover:text-slate-200 outline-none">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleAddSubmit} className="p-5 space-y-4 max-h-[80vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs text-slate-400 font-bold">Mã sản phẩm / S/N </label>
                  <input
                    type="text"
                    required
                    value={formCode}
                    onChange={(e) => setFormCode(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-850 px-3 py-2 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs text-slate-400 font-bold">Nhóm tài sản</label>
                  <select
                    value={formCategoryId}
                    onChange={(e) => {
                      const catId = e.target.value;
                      setFormCategoryId(catId);
                      const cat = categories.find(c => c.id === catId);
                      const isQty = cat?.isQuantityBased || false;
                      setFormIsQuantityBased(isQty);
                      setFormQuantity(isQty ? 50 : 1);
                    }}
                    className="w-full bg-slate-950 border border-slate-850 px-3 py-2 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
                  >
                    {categories.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs text-slate-400 font-bold">Tên tài sản (Ví dụ: Macbook Air M3)</label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="Nhập tên tài sản..."
                  className="w-full bg-slate-950 border border-slate-850 px-3 py-2 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs text-slate-400 font-bold">Cấu hình kỹ thuật chi tiết</label>
                <textarea
                  value={formConfiguration}
                  onChange={(e) => setFormConfiguration(e.target.value)}
                  placeholder="VD: Intel Core i7, 16GB RAM, 512GB SSD..."
                  rows={2}
                  className="w-full bg-slate-950 border border-slate-850 px-3 py-2 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500 resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs text-slate-400 font-bold">Nguyên giá (VND)</label>
                  <input
                    type="number"
                    value={formOriginalPrice}
                    onChange={(e) => setFormOriginalPrice(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-850 px-3 py-2 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs text-slate-400 font-bold">Ngày mua sắm</label>
                  <input
                    type="date"
                    value={formPurchaseDate}
                    onChange={(e) => setFormPurchaseDate(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-850 px-3 py-2 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 border-t border-slate-800/80 pt-3">
                <div className="flex items-center gap-2 pt-2">
                  <input
                    type="checkbox"
                    id="formIsQuantityBased"
                    checked={formIsQuantityBased}
                    onChange={(e) => {
                      setFormIsQuantityBased(e.target.checked);
                      if (e.target.checked && formQuantity === 1) {
                        setFormQuantity(50);
                      }
                    }}
                    className="w-4 h-4 rounded border-slate-800 bg-slate-950 text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                  />
                  <label htmlFor="formIsQuantityBased" className="text-xs text-slate-300 font-bold select-none cursor-pointer">
                    Quản lý gộp theo số lượng
                  </label>
                </div>
                {formIsQuantityBased && (
                  <div className="space-y-1.5 animate-fade-in col-span-1">
                    <label className="text-xs text-slate-400 font-bold">Số lượng hiện có</label>
                    <input
                      type="number"
                      required
                      min={1}
                      value={formQuantity}
                      onChange={(e) => setFormQuantity(Math.max(1, Number(e.target.value)))}
                      className="w-full bg-slate-950 border border-slate-850 px-3 py-2 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                )}
              </div>

              <div className="border-t border-slate-800 pt-3 space-y-3.5">
                <span className="text-xs font-bold text-slate-300 block">Thiết lập Vị trí Ban đầu</span>
                
                <div className="grid grid-cols-3 gap-2.5">
                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-400">Cơ sở</label>
                    <select
                      value={formCampusId}
                      onChange={(e) => {
                        setFormCampusId(e.target.value);
                        setFormDepartmentId('');
                        setFormRoomId('');
                      }}
                      className="w-full bg-slate-950 border border-slate-850 px-2 py-1.5 rounded-lg text-[11px] text-white focus:outline-none focus:border-emerald-500"
                    >
                      {campuses.map(c => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1 flex flex-col justify-end">
                    <label className="text-[10px] text-slate-400">Phòng ban</label>
                    <select
                      value={formDepartmentId}
                      onChange={(e) => setFormDepartmentId(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-850 px-2 py-1.5 rounded-lg text-[11px] text-white focus:outline-none focus:border-emerald-500"
                    >
                      <option value="">Trực thuộc cơ sở (không chọn PB)</option>
                      {filteredDepartments.map(d => (
                        <option key={d.id} value={d.id}>{d.name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1 flex flex-col justify-end">
                    <label className="text-[10px] text-slate-400">Phòng bãi</label>
                    <select
                      value={formRoomId}
                      onChange={(e) => setFormRoomId(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-850 px-2 py-1.5 rounded-lg text-[11px] text-white focus:outline-none"
                    >
                      <option value="">-- Chọn phòng --</option>
                      {filteredRooms.map(r => (
                        <option key={r.id} value={r.id}>{r.name}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="space-y-1.5 border-t border-slate-800 pt-3">
                <label className="text-xs text-slate-400 font-bold">Link hình ảnh tài sản (Không bắt buộc)</label>
                <input
                  type="text"
                  value={formImageUrl}
                  onChange={(e) => setFormImageUrl(e.target.value)}
                  placeholder="Ví dụ: https://images.unsplash.com/photo-..."
                  className="w-full bg-slate-950 border border-slate-850 px-3 py-2 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4 border-t border-slate-800/80 pt-3">
                <div className="space-y-1.5">
                  <label className="text-xs text-slate-400 font-bold">Trạng thái hiện có</label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as AssetStatus)}
                    className="w-full bg-slate-950 border border-slate-850 px-3 py-2 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
                  >
                    <option value="stored">Trong kho bãi</option>
                    <option value="active">Đang sử dụng</option>
                    <option value="repairing">Đang sửa chữa</option>
                    <option value="broken">Đã hỏng hóc</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs text-slate-400 font-bold">Người phụ trách / Giao trực tiếp</label>
                  <input
                    type="text"
                    list="form-users-dl"
                    value={formCurrentUserId}
                    onChange={(e) => setFormCurrentUserId(e.target.value)}
                    placeholder="Chọn gợi ý hoặc nhập tự do..."
                    className="w-full bg-slate-950 border border-slate-850 px-3 py-2 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="pt-4 flex gap-2 justify-end border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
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

      {/* MODAL: EDIT ASSET */}
      {editingAsset && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl modal-animation">
            <div className="bg-slate-950 p-4 border-b border-slate-800 flex justify-between items-center">
              <h3 className="font-bold text-slate-100 text-base">Cập Nhật Thông Tin Tài Sản</h3>
              <button onClick={() => setEditingAsset(null)} className="text-slate-400 hover:text-slate-200 outline-none">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleEditSubmit} className="p-5 space-y-4 max-h-[80vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs text-slate-400 font-bold">Mã sản phẩm / Tag</label>
                  <input
                    type="text"
                    required
                    value={formCode}
                    onChange={(e) => setFormCode(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-850 px-3 py-2 rounded-xl text-xs text-white focus:outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs text-slate-400 font-bold">Nhóm tài sản</label>
                  <select
                    value={formCategoryId}
                    onChange={(e) => {
                      const catId = e.target.value;
                      setFormCategoryId(catId);
                      const cat = categories.find(c => c.id === catId);
                      const isQty = cat?.isQuantityBased || false;
                      setFormIsQuantityBased(isQty);
                      setFormQuantity(isQty ? 50 : 1);
                    }}
                    className="w-full bg-slate-950 border border-slate-850 px-3 py-2 rounded-xl text-xs text-white focus:outline-none"
                  >
                    {categories.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs text-slate-400 font-bold">Tên tài sản</label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-850 px-3 py-2 rounded-xl text-xs text-white focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs text-slate-400 font-bold">Cấu hình kỹ thuật</label>
                <textarea
                  value={formConfiguration}
                  onChange={(e) => setFormConfiguration(e.target.value)}
                  rows={2}
                  className="w-full bg-slate-950 border border-slate-850 px-3 py-2 rounded-xl text-xs text-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs text-slate-400 font-bold">Nguyên giá (VND)</label>
                  <input
                    type="number"
                    value={formOriginalPrice}
                    onChange={(e) => setFormOriginalPrice(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-850 px-3 py-2 rounded-xl text-xs text-white focus:outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs text-slate-400 font-bold">Ngày mua sắm</label>
                  <input
                    type="date"
                    value={formPurchaseDate}
                    onChange={(e) => setFormPurchaseDate(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-850 px-3 py-2 rounded-xl text-xs text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 border-t border-slate-800/80 pt-3">
                <div className="flex items-center gap-2 pt-2">
                  <input
                    type="checkbox"
                    id="formIsQuantityBasedEdit"
                    checked={formIsQuantityBased}
                    onChange={(e) => {
                      setFormIsQuantityBased(e.target.checked);
                      if (e.target.checked && formQuantity === 1) {
                        setFormQuantity(50);
                      }
                    }}
                    className="w-4 h-4 rounded border-slate-800 bg-slate-950 text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                  />
                  <label htmlFor="formIsQuantityBasedEdit" className="text-xs text-slate-300 font-bold select-none cursor-pointer">
                    Quản lý gộp theo số lượng
                  </label>
                </div>
                {formIsQuantityBased && (
                  <div className="space-y-1.5 animate-fade-in col-span-1">
                    <label className="text-xs text-slate-400 font-bold">Số lượng hiện có</label>
                    <input
                      type="number"
                      required
                      min={1}
                      value={formQuantity}
                      onChange={(e) => setFormQuantity(Math.max(1, Number(e.target.value)))}
                      className="w-full bg-slate-950 border border-slate-850 px-3 py-2 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                )}
              </div>

              <div className="border-t border-slate-800 pt-3 space-y-3.5">
                <span className="text-xs font-bold text-slate-300 block">Vị trí Hiện Tại</span>
                
                <div className="grid grid-cols-3 gap-2.5">
                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-400">Cơ sở</label>
                    <select
                      value={formCampusId}
                      onChange={(e) => {
                        setFormCampusId(e.target.value);
                        setFormDepartmentId('');
                        setFormRoomId('');
                      }}
                      className="w-full bg-slate-950 border border-slate-850 px-2 py-1.5 rounded-lg text-[11px] text-white focus:outline-none"
                    >
                      {campuses.map(c => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1 flex flex-col justify-end">
                    <label className="text-[10px] text-slate-400">Phòng ban</label>
                    <select
                      value={formDepartmentId}
                      onChange={(e) => setFormDepartmentId(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-850 px-2 py-1.5 rounded-lg text-[11px] text-white focus:outline-none"
                    >
                      <option value="">Không có PB</option>
                      {filteredDepartments.map(d => (
                        <option key={d.id} value={d.id}>{d.name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1 flex flex-col justify-end">
                    <label className="text-[10px] text-slate-400">Phòng học</label>
                    <select
                      value={formRoomId}
                      onChange={(e) => setFormRoomId(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-850 px-2 py-1.5 rounded-lg text-[11px] text-white focus:outline-none"
                    >
                      <option value="">-- Chọn phòng --</option>
                      {filteredRooms.map(r => (
                        <option key={r.id} value={r.id}>{r.name}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="space-y-1.5 border-t border-slate-800 pt-3">
                <label className="text-xs text-slate-400 font-bold">Link hình ảnh tài sản (Không bắt buộc)</label>
                <input
                  type="text"
                  value={formImageUrl}
                  onChange={(e) => setFormImageUrl(e.target.value)}
                  placeholder="Ví dụ: https://images.unsplash.com/photo-..."
                  className="w-full bg-slate-950 border border-slate-850 px-3 py-2 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4 border-t border-slate-800 pt-3">
                <div className="space-y-1.5">
                  <label className="text-xs text-slate-400 font-bold">Tình trạng</label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as AssetStatus)}
                    className="w-full bg-slate-950 border border-slate-850 px-3 py-2 rounded-xl text-xs text-white focus:outline-none"
                  >
                    <option value="stored">Trong kho bãi</option>
                    <option value="active">Đang sử dụng</option>
                    <option value="repairing">Đang sửa chữa</option>
                    <option value="broken">Đã hỏng hóc</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs text-slate-400 font-bold">Người phụ trách</label>
                  <input
                    type="text"
                    list="form-users-dl"
                    value={formCurrentUserId}
                    onChange={(e) => setFormCurrentUserId(e.target.value)}
                    placeholder="Chọn gợi ý hoặc nhập tự do..."
                    className="w-full bg-slate-950 border border-slate-850 px-3 py-2 rounded-xl text-xs text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="pt-4 flex gap-2 justify-end border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setEditingAsset(null)}
                  className="px-4 py-2 text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl outline-none"
                >
                  Đóng
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl outline-none"
                >
                  Lưu thay đổi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: QUICK ACTIONS (HANDOVER, RETURN, RELOCATE) */}
      {actionAsset && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl modal-animation">
            <div className="bg-emerald-950 p-4 border-b border-emerald-800/60 flex justify-between items-center">
              <div>
                <h3 className="font-bold text-slate-100 text-base">
                  {actionAsset.type === 'handover' && 'Thiết Lập Biên Bản Bàn Giao Sử Dụng'}
                  {actionAsset.type === 'return' && 'Thực Hiện Thủ Tục Thu Hồi Thiết Bị'}
                  {actionAsset.type === 'relocate' && 'Đăng Ký Điều Chuyển Địa Điểm Tài Sản'}
                </h3>
                <p className="text-[11px] text-emerald-400 mt-0.5">
                  Thiết bị: {actionAsset.asset.name} ({actionAsset.asset.code})
                </p>
              </div>
              <button onClick={() => setActionAsset(null)} className="text-slate-400 hover:text-slate-100 outline-none">
                <X size={18} />
              </button>
            </div>
            
            <form onSubmit={handleActionSubmit} className="p-5 space-y-4">
              {/* Conditional Form fields based on operation type */}
              {actionAsset.type === 'handover' && (
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs text-slate-400 font-bold">Người nhận bàn giao thiết bị</label>
                    <input
                      type="text"
                      required
                      list="form-users-dl"
                      value={transUserId}
                      onChange={(e) => setTransUserId(e.target.value)}
                      placeholder="Chọn cán bộ nhận hoặc nhập tự do..."
                      className="w-full bg-slate-950 border border-slate-850 px-3 py-2.5 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div className="border-t border-slate-800 pt-3 space-y-2.5">
                    <span className="text-xs font-bold text-slate-300 block">Địa điểm sẽ bàn giao lắp đặt</span>
                    <div className="grid grid-cols-3 gap-2">
                      <select
                        value={transCampusId}
                        onChange={(e) => {
                          setTransCampusId(e.target.value);
                          setTransDepartmentId('');
                          setTransRoomId('');
                        }}
                        className="bg-slate-950 border border-slate-850 px-2.5 py-2 rounded-lg text-[11px] text-white focus:outline-none"
                      >
                        {campuses.map(c => (
                          <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                      </select>
                      <select
                        value={transDepartmentId}
                        onChange={(e) => setTransDepartmentId(e.target.value)}
                        className="bg-slate-950 border border-slate-850 px-2.5 py-2 rounded-lg text-[11px] text-white focus:outline-none"
                      >
                        <option value="">Cơ sở chung</option>
                        {filteredDepartments.map(d => (
                          <option key={d.id} value={d.id}>{d.name}</option>
                        ))}
                      </select>
                      <select
                        required
                        value={transRoomId}
                        onChange={(e) => setTransRoomId(e.target.value)}
                        className="bg-slate-950 border border-slate-850 px-2.5 py-2 rounded-lg text-[11px] text-white focus:outline-none"
                      >
                        <option value="">Chọn phòng</option>
                        {filteredRooms.map(r => (
                          <option key={r.id} value={r.id}>{r.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {actionAsset.type === 'return' && (
                <div className="space-y-4">
                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-xs leading-relaxed text-slate-400">
                    <p className="font-semibold text-slate-300 mb-1">Quy định thu hồi:</p>
                    Thiết bị sẽ bị ngắt bàn giao khỏi cán bộ <span className="text-slate-100 font-bold">{getUserName(actionAsset.asset.currentUserId)}</span> và tự động chuyển về trạng thái <b>Trong kho bãi / Đang bảo dưỡng</b>.
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs text-slate-400 font-bold">Địa điểm kho bãi tiếp nhận</label>
                    <div className="grid grid-cols-2 gap-2">
                      <select
                        value={transCampusId}
                        onChange={(e) => {
                          setTransCampusId(e.target.value);
                          setTransDepartmentId('');
                          setTransRoomId('');
                        }}
                        className="bg-slate-950 border border-slate-850 px-2.5 py-2.5 rounded-xl text-xs text-white focus:outline-none"
                      >
                        {campuses.map(c => (
                          <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                      </select>
                      <select
                        required
                        value={transRoomId}
                        onChange={(e) => setTransRoomId(e.target.value)}
                        className="bg-slate-950 border border-slate-850 px-2.5 py-2.5 rounded-xl text-xs text-white focus:outline-none"
                      >
                        <option value="">Chọn kho bãi</option>
                        {filteredRooms.map(r => (
                          <option key={r.id} value={r.id}>{r.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {actionAsset.type === 'relocate' && (
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs text-slate-400 font-bold">Vị trí lắp đặt mới</label>
                    <div className="grid grid-cols-3 gap-2">
                      <select
                        value={transCampusId}
                        onChange={(e) => {
                          setTransCampusId(e.target.value);
                          setTransDepartmentId('');
                          setTransRoomId('');
                        }}
                        className="bg-slate-950 border border-slate-850 px-2 py-2 rounded-lg text-[11px] text-white focus:outline-none"
                      >
                        {campuses.map(c => (
                          <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                      </select>
                      <select
                        value={transDepartmentId}
                        onChange={(e) => setTransDepartmentId(e.target.value)}
                        className="bg-slate-950 border border-slate-850 px-2 py-2 rounded-lg text-[11px] text-white focus:outline-none"
                      >
                        <option value="">Tất cả PB</option>
                        {filteredDepartments.map(d => (
                          <option key={d.id} value={d.id}>{d.name}</option>
                        ))}
                      </select>
                      <select
                        required
                        value={transRoomId}
                        onChange={(e) => setTransRoomId(e.target.value)}
                        className="bg-slate-950 border border-slate-850 px-2 py-2 rounded-lg text-[11px] text-white focus:outline-none"
                      >
                        <option value="">Chọn phòng học</option>
                        {filteredRooms.map(r => (
                          <option key={r.id} value={r.id}>{r.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {/* Optional Transfer Quantity for Quantity-Based Bulk Assets */}
              {actionAsset.asset.isQuantityBased && (
                <div className="space-y-1.5 p-3.5 bg-emerald-950/20 border border-emerald-900/30 rounded-xl">
                  <div className="flex justify-between text-xs text-emerald-400 font-bold mb-1">
                    <span>Số lượng thực hiện nghiệp vụ</span>
                    <span>Khả dụng: {actionAsset.asset.quantity || 1} chiếc</span>
                  </div>
                  <input
                    type="number"
                    required
                    min={1}
                    max={actionAsset.asset.quantity || 1}
                    value={transQuantity}
                    onChange={(e) => setTransQuantity(Math.min(actionAsset.asset.quantity || 1, Math.max(1, Number(e.target.value))))}
                    className="w-full bg-slate-950 border border-slate-850 px-3 py-2 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500 font-mono"
                  />
                  <p className="text-[10px] text-slate-500 italic mt-1 leading-normal">
                    * Lưu ý: Khi phân phối số lượng nhỏ lẻ, hệ thống sẽ tự động chia tách hoặc khấu trừ kho bãi của nhóm thiết bị gộp này một cách khoa học.
                  </p>
                </div>
              )}

              {/* Common Reason box */}
              <div className="space-y-1.5">
                <label className="text-xs text-slate-400 font-bold">Lý do bàn giao / thu hồi / điều phối</label>
                <textarea
                  required
                  placeholder="Nhập ghi chú hoặc lý do thực hiện nghiệp vụ này..."
                  rows={3}
                  value={transReason}
                  onChange={(e) => setTransReason(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-850 px-3 py-2 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500 resize-none animate-none"
                />
              </div>

              <div className="pt-4 flex gap-2 justify-end border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setActionAsset(null)}
                  className="px-4 py-2 text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl outline-none"
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl outline-none"
                >
                  Xác nhận lưu lịch sử
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: FULL ASSET HISTORY DETAILS */}
      {detailAsset && activeDetailedAsset && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl modal-animation text-slate-200">
            <div className="bg-slate-950 p-4.5 border-b border-slate-855 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Tag size={18} className="text-emerald-400" />
                <h3 className="font-bold text-slate-100 text-base font-sans">Thông Tin Chi Tiết & Nhật Ký Thiết Bị</h3>
              </div>
              <button onClick={() => setDetailAsset(null)} className="text-slate-400 hover:text-slate-200 outline-none">
                <X size={18} />
              </button>
            </div>
            
            <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
              {activeDetailedAsset.imageUrl && (
                <div className="w-full flex justify-center bg-slate-950/40 rounded-2xl p-2.5 border border-slate-800/60 overflow-hidden">
                  <img
                    src={activeDetailedAsset.imageUrl}
                    alt={activeDetailedAsset.name}
                    referrerPolicy="no-referrer"
                    className="max-h-56 rounded-xl object-contain shadow-lg"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).parentElement?.remove();
                    }}
                  />
                </div>
              )}

              {/* Asset Snapshot card */}
              <div className="bg-slate-950/60 border border-slate-800/80 rounded-2xl p-4.5 grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div>
                    <span className="text-[10px] uppercase font-bold tracking-wider font-mono text-slate-500 block">Tên thiết bị</span>
                    <span className="text-base text-slate-100 font-bold leading-tight">{activeDetailedAsset.name}</span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold tracking-wider font-mono text-slate-500 block">Mã quản lý S/N / Tag</span>
                    <span className="text-xs text-emerald-400 font-mono font-bold">{activeDetailedAsset.code}</span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold tracking-wider font-mono text-slate-500 block">Thông số kỹ thuật</span>
                    <p className="text-xs text-slate-300 leading-relaxed font-sans">{activeDetailedAsset.configuration}</p>
                  </div>
                </div>

                <div className="space-y-2 border-l border-slate-800/80 pl-4">
                  <div>
                    <span className="text-[10px] uppercase font-bold tracking-wider font-mono text-slate-500 block">Nguyên giá mua</span>
                    <span className="text-sm font-semibold text-slate-100 font-mono">{formatVND(activeDetailedAsset.originalPrice)}</span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold tracking-wider font-mono text-slate-500 block">Ngày đưa vào sử dụng</span>
                    <span className="text-xs text-slate-300 font-mono">{activeDetailedAsset.purchaseDate}</span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold tracking-wider font-mono text-slate-500 block">Vị trí phòng bãi</span>
                    <span className="text-xs text-slate-200 block font-medium">{getRoomName(activeDetailedAsset.roomId)}</span>
                    <span className="text-[10px] text-slate-500 font-sans">{getDeptName(activeDetailedAsset.departmentId)} ◦ {getCampusName(activeDetailedAsset.campusId)}</span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold tracking-wider font-mono text-slate-500 block">Cán bộ bàn giao sử dụng</span>
                    <span className="text-xs font-semibold text-slate-100 font-sans">{getUserName(activeDetailedAsset.currentUserId)}</span>
                  </div>
                </div>
              </div>

              {/* TABS SELECTOR */}
              <div className="flex border-b border-slate-800 gap-1 mt-4">
                <button
                  type="button"
                  onClick={() => setActiveDetailTab('transfers')}
                  className={`px-4 py-2 text-xs font-bold rounded-t-xl border-t border-x transition-colors outline-none flex items-center gap-2 ${
                    activeDetailTab === 'transfers'
                      ? 'bg-slate-900/50 border-slate-800 text-emerald-400'
                      : 'border-transparent text-slate-450 hover:text-slate-200'
                  }`}
                >
                  <History size={14} />
                  <span>Nhật ký luân chuyển ({allLogs.filter(log => log.assetId === activeDetailedAsset.id).length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveDetailTab('repairs')}
                  className={`px-4 py-2 text-xs font-bold rounded-t-xl border-t border-x transition-colors outline-none flex items-center gap-2 ${
                    activeDetailTab === 'repairs'
                      ? 'bg-slate-900/50 border-slate-800 text-amber-400'
                      : 'border-transparent text-slate-455 hover:text-slate-200'
                  }`}
                >
                  <Wrench size={14} />
                  <span>Lịch sử sửa chữa &amp; Thay thế ({activeDetailedAsset.repairs?.length || 0})</span>
                </button>
              </div>

              {/* TAB CONTENTS */}
              {activeDetailTab === 'transfers' ? (
                /* transfers list components */
                <div className="space-y-2.5">
                  <div className="border border-slate-800 rounded-xl overflow-hidden">
                    <div className="max-h-[220px] overflow-y-auto">
                      <table className="w-full text-left text-xs bg-slate-950/20">
                        <thead>
                          <tr className="bg-slate-950/80 text-slate-400 font-bold border-b border-slate-800">
                            <th className="p-2.5">Thời gian</th>
                            <th className="p-2.5">Nghiệp vụ</th>
                            <th className="p-2.5">Nội dung thay đổi / Địa điểm</th>
                            <th className="p-2.5">Cán bộ nhận</th>
                            <th className="p-2.5">Lý do bàn giao</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/70">
                          {allLogs.filter(log => log.assetId === activeDetailedAsset.id).length === 0 ? (
                            <tr>
                              <td colSpan={5} className="p-6 text-center text-slate-500 font-sans">
                                Chưa có lịch sử điều chỉnh nào được lưu vết.
                              </td>
                            </tr>
                          ) : (
                            allLogs
                              .filter(log => log.assetId === activeDetailedAsset.id)
                              .map((log) => (
                                <tr key={log.id} className="hover:bg-slate-850/30 text-[11px] text-slate-300 font-sans">
                                  <td className="p-2.5 font-mono text-slate-400">{log.transferDate}</td>
                                  <td className="p-2.5">
                                    <span className={`inline-block px-1.5 py-0.5 rounded text-[9px] font-bold ${
                                      log.actionType === 'handover' 
                                        ? 'text-emerald-400 bg-emerald-950/50 border border-emerald-900/40' 
                                        : log.actionType === 'return' 
                                        ? 'text-red-400 bg-red-950/50 border border-red-900/40' 
                                        : 'text-amber-400 bg-amber-950/50 border border-amber-900/40'
                                    }`}>
                                      {log.actionType === 'handover' ? 'Bàn giao' : log.actionType === 'return' ? 'Thu hồi' : 'Điều phối'}
                                    </span>
                                  </td>
                                  <td className="p-2.5">
                                    <span className="text-slate-100 font-medium block">
                                      {getRoomName(log.toLocation.roomId)}
                                    </span>
                                    <span className="text-[9px] text-slate-500 block font-sans">
                                      {getCampusName(log.toLocation.campusId)}
                                    </span>
                                  </td>
                                  <td className="p-2.5 text-slate-200">
                                    {getUserName(log.toUserId)}
                                  </td>
                                  <td className="p-2.5 text-slate-400 max-w-[150px] truncate" title={log.reason}>
                                    {log.reason}
                                  </td>
                                </tr>
                              ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              ) : (
                /* repairs list components */
                <div className="space-y-4">
                  <div className="border border-slate-800 rounded-xl overflow-hidden">
                    <div className="max-h-[180px] overflow-y-auto">
                      <table className="w-full text-left text-xs bg-slate-950/20">
                        <thead>
                          <tr className="bg-slate-950/80 text-slate-400 font-bold border-b border-slate-800">
                            <th className="p-2.5">Ngày sửa</th>
                            <th className="p-2.5">Đơn vị sửa chữa</th>
                            <th className="p-2.5">Nội dung sửa chữa</th>
                            <th className="p-2.5 text-right">Chi phí sửa</th>
                            <th className="p-2.5 text-center">Tác vụ</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/70">
                          {(!activeDetailedAsset.repairs || activeDetailedAsset.repairs.length === 0) ? (
                            <tr>
                              <td colSpan={5} className="p-6 text-center text-slate-500 italic font-sans">
                                Hệ thống chưa ghi nhận lịch sử sửa chữa, bảo trì cho thiết bị này.
                              </td>
                            </tr>
                          ) : (
                            activeDetailedAsset.repairs.map((rep) => (
                              <tr key={rep.id} className="hover:bg-slate-850/30 text-[11px] text-slate-300 font-sans">
                                <td className="p-2.5 font-mono text-slate-400 whitespace-nowrap">{rep.date}</td>
                                <td className="p-2.5 text-slate-100 font-bold">{rep.supplier}</td>
                                <td className="p-2.5 text-slate-300">{rep.description}</td>
                                <td className="p-2.5 text-right font-mono font-bold text-amber-400 whitespace-nowrap">
                                  {formatVND(rep.cost)}
                                </td>
                                <td className="p-2.5 text-center whitespace-nowrap">
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteRepair(rep.id)}
                                    className="p-1 text-slate-500 hover:text-red-400 transition-colors outline-none"
                                    title="Xóa nhật ký sửa chữa"
                                  >
                                    <Trash2 size={13} />
                                  </button>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* FORM TO ADD REPAIR LOG */}
                  <div className="bg-slate-950/40 border border-slate-800/80 rounded-xl p-4 space-y-3">
                    <div className="flex items-center gap-1.5 border-b border-slate-850 pb-2">
                      <Wrench size={13} className="text-amber-500" />
                      <h4 className="text-xs font-bold text-slate-100 uppercase tracking-wider font-sans">
                        Ghi nhận chi phí &amp; lịch sử sửa chữa mới
                      </h4>
                    </div>
                    
                    <form onSubmit={handleAddRepair} className="space-y-3 text-xs">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <div className="space-y-1">
                          <label className="text-[10px] uppercase font-bold tracking-wider font-mono text-slate-500 block">Đơn vị sửa chữa</label>
                          <input
                            type="text"
                            required
                            value={repSupplier}
                            onChange={(e) => setRepSupplier(e.target.value)}
                            placeholder="Tên đơn vị, cửa hàng sửa..."
                            className="w-full px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-slate-200 outline-none focus:border-amber-500 transition-all font-sans placeholder:text-slate-600"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] uppercase font-bold tracking-wider font-mono text-slate-500 block">Ngày sửa chữa</label>
                          <input
                            type="date"
                            required
                            value={repDate}
                            onChange={(e) => setRepDate(e.target.value)}
                            className="w-full px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-slate-200 outline-none focus:border-amber-500 transition-all font-mono"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] uppercase font-bold tracking-wider font-mono text-slate-500 block">Chi phí sửa (VND)</label>
                          <input
                            type="number"
                            required
                            min="0"
                            value={repCost === 0 ? '' : repCost}
                            onChange={(e) => setRepCost(Number(e.target.value))}
                            placeholder="Số tiền sửa chữa..."
                            className="w-full px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-slate-200 outline-none focus:border-amber-500 transition-all font-mono placeholder:text-slate-600"
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] uppercase font-bold tracking-wider font-mono text-slate-500 block">Chi tiết nội dung sửa chữa, thay linh kiện</label>
                        <div className="flex flex-col md:flex-row gap-2 mt-1">
                          <input
                            type="text"
                            required
                            value={repDesc}
                            onChange={(e) => setRepDesc(e.target.value)}
                            placeholder="Mô tả sự cố khắc phục, linh kiện thay mới..."
                            className="flex-1 px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-slate-200 outline-none focus:border-amber-500 transition-all font-sans placeholder:text-slate-600"
                          />
                          <button
                            type="submit"
                            className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-slate-950 font-bold rounded-lg text-xs transition-colors shrink-0 outline-none flex items-center justify-center gap-1.5"
                          >
                            <PlusCircle size={14} />
                            <span>Ghi lịch sử</span>
                          </button>
                        </div>
                      </div>
                    </form>
                  </div>
                </div>
              )}

              <div className="pt-4 flex gap-2 justify-end border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setDetailAsset(null)}
                  className="px-4 py-2 text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl outline-none font-sans"
                >
                  Đóng cửa sổ
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* HTML5 Datalist for free-text user suggestions */}
      <datalist id="form-users-dl">
        {users.map(u => (
          <option key={u.id} value={u.fullName}>
            {u.role ? `${u.fullName} (${u.role})` : u.fullName}
          </option>
        ))}
      </datalist>
    </div>
  );
}
