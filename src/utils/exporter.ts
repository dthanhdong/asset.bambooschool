import { Asset, Category, Campus, Department, Room, User, TransferLog } from '../types';

/**
 * Prepends a UTF-8 BOM (\uFEFF) to guarantee correct Excel encoding of Vietnamese characters.
 */
export function exportToCSV(filename: string, headers: string[], rows: string[][]) {
  const csvContent = [
    headers.map(h => `"${h.replace(/"/g, '""')}"`).join(','),
    ...rows.map(row => row.map(cell => `"${(cell || '').replace(/"/g, '""')}"`).join(','))
  ].join('\r\n');

  const bom = new Uint8Array([0xEF, 0xBB, 0xBF]); // UTF-8 BOM
  const blob = new Blob([bom, csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function formatVND(amount: number): string {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
}

export function exportAssetsToExcel(
  assets: Asset[],
  categories: Category[],
  campuses: Campus[],
  departments: Department[],
  rooms: Room[],
  users: User[]
) {
  const headers = [
    'Mã Tài Sản',
    'Tên Tài Sản',
    'Nhóm Tài Sản',
    'Cấu Hình Chi Tiết',
    'Trạng Thái',
    'Nguyên Giá (VND)',
    'Ngày Mua',
    'Cơ Sở',
    'Phòng Ban',
    'Phòng Học/Phòng Làm Việc',
    'Người Đang Quản Lý'
  ];

  const getCategory = (catId: string) => categories.find(c => c.id === catId)?.name || '';
  const getCampus = (camId: string) => campuses.find(c => c.id === camId)?.name || '';
  const getDept = (depId: string) => departments.find(d => d.id === depId)?.name || '';
  const getRoom = (rId: string) => rooms.find(r => r.id === rId)?.name || '';
  const getUser = (usrId: string | null) => {
    if (!usrId) return 'Chưa bàn giao';
    return users.find(u => u.id === usrId)?.fullName || usrId;
  };
  
  const getStatusText = (status: Asset['status']) => {
    switch (status) {
      case 'active': return 'Đang sử dụng';
      case 'repairing': return 'Đang sửa chữa';
      case 'broken': return 'Đã hỏng';
      case 'stored': return 'Trong kho';
      default: return '';
    }
  };

  const rows = assets.map(asset => [
    asset.code,
    asset.name,
    getCategory(asset.categoryId),
    asset.configuration,
    getStatusText(asset.status),
    asset.originalPrice.toString(),
    asset.purchaseDate,
    getCampus(asset.campusId),
    getDept(asset.departmentId),
    getRoom(asset.roomId),
    getUser(asset.currentUserId)
  ]);

  const dateStr = new Date().toISOString().split('T')[0];
  exportToCSV(`bamboo_school_tai_san_${dateStr}.csv`, headers, rows);
}

export function exportLogsToExcel(
  logs: TransferLog[],
  campuses: Campus[],
  departments: Department[],
  rooms: Room[],
  users: User[]
) {
  const headers = [
    'Thời Gian',
    'Mã Thiết Bị',
    'Tên Thiết Bị',
    'Loại Nghiệp Vụ',
    'Người Bàn Giao',
    'Người Tiếp Nhận',
    'Vị Trí Cũ',
    'Vị Trí Mới',
    'Lý Do Điều Chuyển',
    'Cán Bộ Phụ Trách'
  ];

  const getActionText = (type: TransferLog['actionType']) => {
    switch (type) {
      case 'handover': return 'Bàn giao thiết bị';
      case 'return': return 'Thu hồi thiết bị';
      case 'relocate': return 'Điều chuyển vị trí';
      default: return 'Khác';
    }
  };

  const getUser = (usrId: string | null) => {
    if (!usrId) return '-';
    return users.find(u => u.id === usrId)?.fullName || usrId;
  };
  
  const formatLocationStr = (loc: TransferLog['fromLocation']) => {
    const campus = campuses.find(c => c.id === loc.campusId)?.name || '';
    const dept = departments.find(d => d.id === loc.departmentId)?.name || '';
    const room = rooms.find(r => r.id === loc.roomId)?.name || '';
    return [room, dept, campus].filter(Boolean).join(' - ');
  };

  const rows = logs.map(log => [
    log.transferDate,
    log.assetCode,
    log.assetName,
    getActionText(log.actionType),
    getUser(log.fromUserId),
    getUser(log.toUserId),
    formatLocationStr(log.fromLocation),
    formatLocationStr(log.toLocation),
    log.reason,
    log.handlerName
  ]);

  const dateStr = new Date().toISOString().split('T')[0];
  exportToCSV(`bamboo_school_lich_su_${dateStr}.csv`, headers, rows);
}

export function exportDashboardSummaryToCSV(
  stats: { totalValue: number; active: number; stored: number; issues: number; totalCount: number },
  categoryStats: Array<{ name: string; count: number; percent: number }>,
  campusStats: Array<{ name: string; address: string; count: number; percent: number }>
) {
  const rows: string[][] = [];

  // Custom Rows structure
  rows.push(['BÁO CÁO TỔNG QUAN HỆ THỐNG QUẢN LÝ TÀI SẢN - BAMBOO SCHOOL', '', '', '']);
  rows.push([`Ngày xuất báo cáo: ${new Date().toLocaleDateString('vi-VN')} ${new Date().toLocaleTimeString('vi-VN')}`, '', '', '']);
  rows.push(['Người thực hiện: Đỗ Thanh Đông - Cán Bộ Kỹ Thuật', '', '', '']);
  rows.push(['', '', '', '']);

  rows.push(['1. SỐ LIỆU THỐNG KÊ TỔNG QUAN', '', '', '']);
  rows.push(['Chỉ số', 'Giá trị', 'Đơn vị tính', '']);
  rows.push(['Tổng số tài sản', stats.totalCount.toString(), 'thiết bị', '']);
  rows.push(['Tổng giá trị mua sắm', formatVND(stats.totalValue), 'VNĐ', '']);
  rows.push(['Đang bàn giao sử dụng', stats.active.toString(), 'thiết bị', '']);
  rows.push(['Trong kho lưu trữ', stats.stored.toString(), 'thiết bị', '']);
  rows.push(['Cần bảo dưỡng / Hỏng', stats.issues.toString(), 'thiết bị', '']);
  rows.push(['', '', '', '']);

  rows.push(['2. CƠ CẤU THEO LOẠI THIẾT BỊ', '', '', '']);
  rows.push(['Tên loại thiết bị', 'Số lượng', 'Tỷ lệ %', '']);
  categoryStats.forEach(cat => {
    rows.push([cat.name, cat.count.toString(), `${cat.percent}%`, '']);
  });
  rows.push(['', '', '', '']);

  rows.push(['3. PHÂN BỔ THEO CƠ SỞ TRƯỜNG HỌC', '', '', '']);
  rows.push(['Tên cơ sở', 'Địa chỉ', 'Số lượng', 'Tỷ lệ %']);
  campusStats.forEach(cam => {
    rows.push([cam.name, cam.address, cam.count.toString(), `${cam.percent}%`]);
  });

  const dateStr = new Date().toISOString().split('T')[0];
  exportToCSV(`bamboo_school_bao_cao_tong_quan_${dateStr}.csv`, ['BÁO CÁO TỔNG QUAN TÀI SẢN', '', '', ''], rows);
}

