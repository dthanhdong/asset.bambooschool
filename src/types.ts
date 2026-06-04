export type AssetStatus = 'active' | 'repairing' | 'broken' | 'stored';

export interface RepairLog {
  id: string;
  date: string;
  description: string; // Nội dung sửa chữa
  supplier: string; // Nhà cung cấp / Đơn vị sửa chữa
  cost: number; // Giá trị sửa chữa (VND)
}

export interface Asset {
  id: string;
  code: string; // Mã tài sản (S/N, Tag)
  name: string;
  categoryId: string;
  configuration: string;
  status: AssetStatus;
  originalPrice: number; // Nguyên giá (VND)
  purchaseDate: string;
  campusId: string;
  departmentId: string;
  roomId: string;
  currentUserId: string | null; // ID người nhận bàn giao (hoặc tên tự do nếu tự nhập)
  repairs?: RepairLog[]; // Lịch sử sửa chữa của thiết bị
  isQuantityBased?: boolean; // Quản lý theo số lượng
  quantity?: number; // Số lượng thiết bị hiện có
  imageUrl?: string; // Đường dẫn hình ảnh tài sản (không bắt buộc)
}

export interface Category {
  id: string;
  name: string;
  iconName: string;
  isQuantityBased?: boolean; // Nhóm này quản lý hàng loạt theo số lượng
}

export interface Campus {
  id: string;
  name: string;
  address: string;
}

export interface Department {
  id: string;
  campusId: string;
  name: string;
}

export interface Room {
  id: string;
  campusId: string;
  departmentId: string | null;
  name: string;
}

export interface User {
  id: string;
  code: string; // Mã nhân viên/giáo viên
  fullName: string;
  role: string;
  departmentId: string;
  email: string;
  phone: string;
}

export type TransferActionType = 'handover' | 'return' | 'relocate';

export interface TransferLog {
  id: string;
  assetId: string;
  assetCode: string;
  assetName: string;
  transferDate: string;
  actionType: TransferActionType;
  fromUserId: string | null;
  toUserId: string | null;
  fromLocation: {
    campusId: string;
    departmentId: string;
    roomId: string;
  };
  toLocation: {
    campusId: string;
    departmentId: string;
    roomId: string;
  };
  reason: string;
  handlerName: string; // Cán bộ thực hiện thiết lập
}

export interface DocumentTemplate {
  id: string;
  title: string;
  type: 'handover' | 'return';
  schoolName: string;
  representative: string;
  representativeRole: string;
  generalTerms: string;
}

export interface LoginAccount {
  id: string;
  username: string;
  fullName: string;
  role: 'admin' | 'user';
  password: string;
  createdAt: string;
}
