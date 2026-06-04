import React, { useState, useMemo, useRef } from 'react';
import { exportToPDFWithOklchWorkaround } from '../utils/pdfHelper';
import { TransferLog, Category, Campus, Department, Room, User, DocumentTemplate } from '../types';
import { 
  ArrowLeftRight, 
  Search, 
  FileSpreadsheet, 
  Printer, 
  FileText, 
  ChevronRight, 
  UserCheck, 
  CornerDownRight, 
  X,
  Building,
  MapPin,
  Maximize2,
  Calendar,
  Layers,
  FileDown
} from 'lucide-react';
import { exportLogsToExcel, formatVND } from '../utils/exporter';

interface TransferLogManagerProps {
  logs: TransferLog[];
  categories: Category[];
  campuses: Campus[];
  departments: Department[];
  rooms: Room[];
  users: User[];
  templates: DocumentTemplate[];
}

export default function TransferLogManager({
  logs,
  categories,
  campuses,
  departments,
  rooms,
  users,
  templates
}: TransferLogManagerProps) {
  // Search & Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState('all');

  // Preview Document Modal
  const [receiptLog, setReceiptLog] = useState<TransferLog | null>(null);

  // Ref for the printable component
  const printAreaRef = useRef<HTMLDivElement>(null);

  // Filter logs list
  const filteredLogs = useMemo(() => {
    return logs
      .filter(log => {
        const query = searchQuery.toLowerCase();
        const matchesSearch = 
          log.assetCode.toLowerCase().includes(query) ||
          log.assetName.toLowerCase().includes(query) ||
          log.reason.toLowerCase().includes(query) ||
          log.handlerName.toLowerCase().includes(query);

        const matchesType = selectedType === 'all' || log.actionType === selectedType;

        return matchesSearch && matchesType;
      })
      .sort((a, b) => b.transferDate.localeCompare(a.transferDate));
  }, [logs, searchQuery, selectedType]);

  // Handle printing document
  const handlePrint = () => {
    window.print();
  };

  const handleExportPDF = () => {
    if (!receiptLog || !docData) return;
    const element = printAreaRef.current;
    if (!element) return;

    const opt = {
      margin:       [12, 12, 12, 12] as [number, number, number, number], // top, left, bottom, right in mm
      filename:     `Bien_Ban_Ban_Giao_${receiptLog.id.toUpperCase()}.pdf`,
      image:        { type: 'jpeg' as const, quality: 0.98 },
      html2canvas:  { 
        scale: 2.2, 
        useCORS: true, 
        letterRendering: true,
        backgroundColor: '#ffffff'
      },
      jsPDF:        { unit: 'mm', format: 'a4' as const, orientation: 'portrait' as const }
    };

    exportToPDFWithOklchWorkaround(element, opt);
  };

  const handleExportWord = () => {
    if (!receiptLog || !docData) return;

    // Build a Word-compatible HTML string using standard tables for structure instead of CSS Grid
    const wordHtml = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
      <head>
        <meta charset="utf-8">
        <title>${docData.template.title}</title>
        <style>
          body {
            font-family: "Times New Roman", Times, serif;
            font-size: 11pt;
            line-height: 1.5;
            color: #000;
            padding: 20px;
          }
          h1, h2, h3, h4, h5, h6 {
            font-family: "Times New Roman", Times, serif;
            font-weight: bold;
            margin-top: 10px;
            margin-bottom: 5px;
          }
          .title {
            text-align: center;
            font-size: 16pt;
            font-weight: bold;
            text-transform: uppercase;
            margin-top: 20px;
          }
          .subtitle {
            text-align: center;
            font-size: 10pt;
            font-style: italic;
            margin-bottom: 25px;
          }
          table.data-table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 15px;
            margin-bottom: 15px;
          }
          table.data-table th, table.data-table td {
            border: 1px solid #000000;
            padding: 8px;
            text-align: left;
            font-size: 10pt;
          }
          table.data-table th {
            background-color: #f2f2f2;
            font-weight: bold;
          }
          table.layout-table {
            width: 100%;
            border-collapse: collapse;
            border: none;
            margin-top: 10px;
            margin-bottom: 10px;
          }
          table.layout-table td {
            border: none;
            padding: 4px;
            font-size: 11pt;
            vertical-align: top;
          }
          .text-center { text-align: center; }
          .text-right { text-align: right; }
          .font-bold { font-weight: bold; }
          .italic { font-style: italic; }
          .uppercase { text-transform: uppercase; }
          .underline { text-decoration: underline; }
          .border-bottom {
            border-bottom: 2px solid #000;
            padding-bottom: 15px;
            margin-bottom: 20px;
          }
        </style>
      </head>
      <body>
        <!-- Header layout table to replace Grid -->
        <table class="layout-table border-bottom">
          <tr>
            <td width="45%" align="center">
              <div style="font-weight: bold; font-size: 10pt; text-transform: uppercase; text-align: center;">
                ${docData.template.schoolName}
              </div>
              <div style="font-size: 9pt; text-decoration: underline; text-transform: uppercase; margin-top: 5px; text-align: center;">
                MÃ QUY CHIẾU: ${receiptLog.id.toUpperCase()}
              </div>
            </td>
            <td width="10%"></td>
            <td width="45%" align="center">
              <div style="font-weight: bold; font-size: 10.5pt; text-transform: uppercase; text-align: center;">
                CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM
              </div>
              <div style="font-weight: bold; font-size: 9.5pt; margin-top: 3px; text-align: center;">
                Độc lập - Tự do - Hạnh phúc
              </div>
              <div style="margin-top: 5px; text-align: center; font-weight: bold;">-------------</div>
            </td>
          </tr>
        </table>

        <!-- Title -->
        <div class="title">${docData.template.title}</div>
        <div class="subtitle">(V/v: Thiết lập lưu chuyển trang thiết bị nội bộ của Hệ thống Bamboo School)</div>

        <!-- Body intro -->
        <p style="text-indent: 24px; text-align: justify;">
          Hôm nay, ${docData.dateStr}, tại Văn phòng Ban Giám Hiệu Bamboo School, chúng tôi gồm các bên phụ trách công tác tài sản tiến hành thực hiện quy trình kiểm kê và bàn giao tiếp nhận thiết bị, nội dung chi tiết dưới đây:
        </p>

        <!-- Bên Giao -->
        <p style="font-weight: bold; text-transform: uppercase; font-size: 11pt; border-bottom: 1px solid #ccc; padding-bottom: 2px;">
          BÊN GIAO (BÊN A): ĐẠI DIỆN HỘI ĐỒNG THIẾT BỊ TRƯỜNG TRE
        </p>
        <table class="layout-table" style="margin-left: 15px;">
          <tr>
            <td width="50%">Họ và tên: <b>${docData.template.representative}</b></td>
            <td width="50%">Chức vụ: <b>${docData.template.representativeRole}</b></td>
          </tr>
          <tr>
            <td width="50%">Địa điểm bàn giao: <b>${getCampusName(receiptLog.fromLocation.campusId)}</b></td>
            <td width="50%">SĐT Hotline liên hệ: <b>090 123 4567</b></td>
          </tr>
        </table>

        <!-- Bên Nhận -->
        <p style="font-weight: bold; text-transform: uppercase; font-size: 11pt; border-bottom: 1px solid #ccc; padding-bottom: 2px; margin-top: 15px;">
          BÊN NHẬN (BÊN B): THÀNH VIÊN TIẾP NHẬN BÀN GIAO SỬ DỤNG
        </p>
        <table class="layout-table" style="margin-left: 15px;">
          <tr>
            <td width="50%">Họ và tên: <b>${docData.receiverName}</b></td>
            <td width="50%">Mã GV/NV: <font face="Courier New"><b>${docData.receiverCode}</b></font></td>
          </tr>
          <tr>
            <td width="50%">Chức vụ liên quan: <b>${docData.receiverRole}</b></td>
            <td width="50%">Chuyên khoa/Phòng ban: <b>${docData.receiverDept}</b></td>
          </tr>
          <tr>
            <td width="50%">Số điện thoại: <b>${docData.receiverPhone}</b></td>
            <td width="50%">Email nội bộ: <b>${docData.receiverEmail}</b></td>
          </tr>
        </table>

        <!-- Danh sách thiết bị -->
        <p style="font-weight: bold; text-transform: uppercase; font-size: 11pt; margin-top: 15px;">
          DANH SÁCH CHI TIẾT TRANG THIẾT BỊ BÀN GIAO / TIẾP NHẬN BỐ TRÍ:
        </p>
        
        <table class="data-table">
          <thead>
            <tr style="background-color: #f2f2f2; font-weight: bold;">
              <th width="8%" style="text-align: center;">STT</th>
              <th width="22%">Mã Tài Sản / SN</th>
              <th width="35%">Tên Thiết Bị / Chi Tiết Cấu Hình</th>
              <th width="10%" style="text-align: center;">Số Lượng</th>
              <th width="15%">Tình Trạng Kỹ Thuật</th>
              <th width="15%" style="text-align: right;">Nguyên Giá (VND)</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td align="center">1</td>
              <td><b>${receiptLog.assetCode}</b></td>
              <td>
                <b>${receiptLog.assetName}</b><br/>
                <span style="font-size: 8.5pt; color: #555555;">
                  Cấu hình: ${getUserObj(receiptLog.toUserId)?.phone ? "Intel/M3 Core và các phụ kiện nguyên seal đi kèm." : "Trực thuộc hệ thống bưu điện cơ sở vật chất."}
                </span>
              </td>
              <td align="center">1 Bộ</td>
              <td>
                ${receiptLog.actionType === 'handover' ? '🟡 Đang hoạt động tốt, mới bàn giao' : receiptLog.actionType === 'return' ? '🔵 Thu hồi về kho' : '🟡 Điều phối máy'}
              </td>
              <td align="right"><b>${formatVND(15000000)}</b></td>
            </tr>
            <tr style="background-color: #fafafa; font-weight: bold;">
              <td colspan="3" align="right" style="text-transform: uppercase;">TỔNG GIÁ TRỊ TÀI SẢN BÀN GIAO TIẾP DANH MỤC:</td>
              <td align="center">1 Bộ</td>
              <td colspan="2" align="right">${formatVND(15000000)}</td>
            </tr>
          </tbody>
        </table>

        <!-- Điều khoản trách nhiệm -->
        <p style="font-weight: bold; text-transform: uppercase; font-size: 11pt; border-bottom: 1px solid #ccc; padding-bottom: 2px; margin-top: 15px;">
          ĐIỀU KHOẢN TRÁCH NHIỆM CHUNG (QUY CHẾ BAMBOO SCHOOL):
        </p>
        <p style="font-size: 10pt; text-align: justify; padding-left: 10px; color: #333;">
          ${docData.template.generalTerms.replace(/\n/g, '<br/>')}
        </p>

        <!-- Thỏa thuận bàn giao -->
        <p style="font-style: italic; text-align: justify; margin-top: 15px;">
          Biên bản bàn giao này được lập thành 03 bản có giá trị pháp lý tương đương nhau làm bằng chứng thực hiện. Bên giao (Bên A) giữ 01 bản, Bên nhận (Bên B) giữ 01 bản, và 01 bản lưu tại Phòng Cơ sở Vật chất của nhà trường.
        </p>

        <!-- Chữ ký -->
        <table class="layout-table" style="margin-top: 30px; text-align: center;">
          <tr style="font-weight: bold; font-size: 10pt;">
            <td width="33%">ĐẠI DIỆN BÊN GIAO (BÊN A)<br/><span style="font-size: 8.5pt; font-weight: normal; font-style: italic;">(Ký, ghi rõ họ tên)</span></td>
            <td width="33%">ĐẠI DIỆN BÊN NHẬN (BÊN B)<br/><span style="font-size: 8.5pt; font-weight: normal; font-style: italic;">(Ký, ghi rõ họ tên)</span></td>
            <td width="33%">XÁC NHẬN CỦA BAN GIÁM HIỆU<br/><span style="font-size: 8.5pt; font-weight: normal; font-style: italic;">(Ký, đóng dấu tròn)</span></td>
          </tr>
          <tr>
            <td height="70"></td>
            <td height="70"></td>
            <td height="70"></td>
          </tr>
          <tr style="font-weight: bold;">
            <td>${docData.template.representative}</td>
            <td>${docData.receiverName}</td>
            <td>Ban quản lý Trường học Tre</td>
          </tr>
        </table>
      </body>
      </html>
    `;

    const blob = new Blob(['\ufeff' + wordHtml], {
      type: 'application/msword;charset=utf-8'
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Bien_Ban_${receiptLog.id.toUpperCase()}.doc`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Helper getters
  const getUserObj = (id: string | null) => users.find(u => u.id === id);
  const getCampusName = (id: string) => campuses.find(c => c.id === id)?.name || id;
  const getDeptName = (id: string) => departments.find(d => d.id === id)?.name || '';
  const getRoomName = (id: string) => rooms.find(r => r.id === id)?.name || '';

  const formatLocationFull = (loc: TransferLog['fromLocation']) => {
    const campus = getCampusName(loc.campusId);
    const dept = getDeptName(loc.departmentId);
    const room = getRoomName(loc.roomId);
    return [room, dept].filter(Boolean).join(' - ') + ` (${campus})`;
  };

  // Generate dynamic values for Selected Log's Printable Document
  const docData = useMemo(() => {
    if (!receiptLog) return null;

    const isHandover = receiptLog.actionType === 'handover' || receiptLog.actionType === 'relocate';
    const activeTemplate = templates.find(t => t.type === (isHandover ? 'handover' : 'return')) || templates[0];

    const receiverUser = getUserObj(receiptLog.toUserId);
    const senderUser = getUserObj(receiptLog.fromUserId);

    // Get asset specification from global log if we can find it
    const locationStr = formatLocationFull(receiptLog.toLocation);

    const today = new Date();
    const day = today.getDate().toString().padStart(2, '0');
    const month = (today.getMonth() + 1).toString().padStart(2, '0');
    const year = today.getFullYear();

    return {
      template: activeTemplate,
      isHandover,
      receiverName: receiverUser ? receiverUser.fullName : 'Họ và tên người nhận trực tiếp: _________________',
      receiverCode: receiverUser ? receiverUser.code : '___________',
      receiverRole: receiverUser ? receiverUser.role : 'Cán bộ ban ngành',
      receiverPhone: receiverUser ? receiverUser.phone : '___________',
      receiverEmail: receiverUser ? receiverUser.email : '___________',
      receiverDept: receiverUser ? getDeptName(receiverUser.departmentId) : 'Ban ngành hành chính',
      senderName: senderUser ? senderUser.fullName : 'Trưởng phòng Asset Management / Thủ kho trường',
      senderRole: senderUser ? senderUser.role : 'Quản lý kho kỹ thuật',
      dateStr: `Ngày ${day} tháng ${month} năm ${year}`,
      locationStr
    };
  }, [receiptLog, templates, users]);

  return (
    <div className="space-y-6">
      {/* Search Filter Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-4">
        <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
          <div>
            <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider font-mono">Bảng kê khai</span>
            <h2 className="text-base font-bold text-slate-100 mt-0.5">Nhật Ký & Bàn Giao Thiết Bị Ngoại Vi</h2>
          </div>
          
          <div className="flex flex-col sm:flex-row w-full md:w-auto gap-2">
            <div className="relative flex-1 sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
              <input
                type="text"
                placeholder="Tìm giao dịch, S/N, nhân viên..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 text-slate-100 placeholder-slate-550 pl-9 pr-4 py-2 rounded-xl text-xs focus:outline-none focus:border-emerald-500"
              />
            </div>

            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="bg-slate-950 border border-slate-800 text-slate-300 rounded-xl px-3 py-2 text-xs focus:outline-none"
            >
              <option value="all">Tất cả biên bản</option>
              <option value="handover">Phiếu Bàn giao</option>
              <option value="return">Phiếu Thu hồi</option>
              <option value="relocate">Điều động vị trí</option>
            </select>

            <button
              onClick={() => exportLogsToExcel(logs, campuses, departments, rooms, users)}
              className="flex items-center justify-center gap-1.5 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-755 rounded-xl text-xs font-semibold transition-colors outline-none"
            >
              <FileSpreadsheet size={14} />
              <span>Xuất Nhật Ký XML</span>
            </button>
          </div>
        </div>
      </div>

      {/* Logs Table Grid */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto font-sans">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-950/60 border-b border-slate-800 text-slate-400 text-xs font-bold uppercase">
                <th className="py-3.5 px-4">Thời gian thực hiện</th>
                <th className="py-3.5 px-4">Nghiệp vụ</th>
                <th className="py-3.5 px-4">Thông tin Thiết bị</th>
                <th className="py-3.5 px-4">Người bàn giao (Bên A)</th>
                <th className="py-3.5 px-4">Người tiếp nhận (Bên B)</th>
                <th className="py-3.5 px-4">Địa điểm lắp đặt / Sử dụng</th>
                <th className="py-3.5 px-4">Người duyệt</th>
                <th className="py-3.5 px-4 text-center">Tải biên bản</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 font-sans text-xs">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-500 font-medium">
                    Chưa ghi nhận giao dịch bàn giao nào khớp với từ khóa tìm kiếm.
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => {
                  const toUsr = getUserObj(log.toUserId);
                  const fromUsr = getUserObj(log.fromUserId);

                  return (
                    <tr key={log.id} className="hover:bg-slate-850/40 text-slate-350 transition-colors">
                      <td className="py-4 px-4 font-mono font-semibold text-slate-400">
                        {log.transferDate}
                      </td>
                      <td className="py-4 px-4">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 border rounded-full text-[10px] font-bold ${
                          log.actionType === 'handover' 
                            ? 'text-emerald-400 bg-emerald-950/50 border-emerald-900/60' 
                            : log.actionType === 'return' 
                            ? 'text-red-400 bg-red-950/50 border-red-900/60' 
                            : 'text-amber-400 bg-amber-950/50 border-amber-900/60'
                        }`}>
                          {log.actionType === 'handover' && <UserCheck size={11} />}
                          {log.actionType === 'return' && <CornerDownRight size={11} />}
                          {log.actionType === 'handover' ? 'Bàn giao' : log.actionType === 'return' ? 'Thu hồi' : 'Điều phối'}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <div className="font-bold text-slate-250 text-sm max-w-[150px] truncate" title={log.assetName}>
                          {log.assetName}
                        </div>
                        <span className="text-[10px] font-mono text-slate-500 block">S/N: {log.assetCode}</span>
                      </td>
                      <td className="py-4 px-4 text-slate-400 font-medium">
                        {fromUsr ? fromUsr.fullName : <span className="text-slate-600">Thủ kho tổng</span>}
                      </td>
                      <td className="py-4 px-4 text-slate-300 font-semibold">
                        {toUsr ? toUsr.fullName : <span className="text-slate-600">Nhập lại kho</span>}
                      </td>
                      <td className="py-4 px-4 leading-normal">
                        <div className="text-slate-300 font-medium leading-none">{getRoomName(log.toLocation.roomId)}</div>
                        <span className="text-[10px] text-slate-500 mt-1 block">
                          {getCampusName(log.toLocation.campusId)}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-slate-500">
                        {log.handlerName}
                      </td>
                      <td className="py-4 px-4 text-center">
                        <button
                          onClick={() => setReceiptLog(log)}
                          className="px-3 py-1.5 bg-emerald-950/80 hover:bg-emerald-600 hover:text-white text-emerald-400 border border-emerald-900/40 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 mx-auto transition-all outline-none"
                        >
                          <Maximize2 size={11} />
                          <span>Mẫu In</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL: FULL HD PRINT DOCUMENT OR EXPORTS VIEW */}
      {receiptLog && docData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/95 p-2 sm:p-5 overflow-y-auto print:absolute print:inset-0 print:bg-white print:p-0 print:z-0">
          
          {/* Main Container */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-3xl flex flex-col justify-between max-h-[94vh] shadow-2xl print:hidden animate-none">
            
            {/* Header Control panel */}
            <div className="bg-slate-950 p-4 border-b border-slate-800 flex flex-col md:flex-row gap-4 justify-between items-start md:items-center rounded-t-3xl">
              <div>
                <h3 className="font-bold text-slate-100 text-sm font-sans">Xem & In Biên Bản Tài Sản</h3>
                <p className="text-[10px] text-slate-500 mt-0.5 font-sans">Sử dụng tính năng in của trình duyệt để lưu dạng tệp PDF hoặc gửi trực tiếp cho máy in.</p>
                <p className="text-[10px] text-amber-500 mt-1 max-w-md font-sans">
                  💡 <b>Môi trường xem thử</b> có thể chặn tính năng In. Hãy click <b>"Mở ứng dụng ở tab mới"</b> hoặc chọn <b>Xuất File Word</b> bên phải.
                </p>
              </div>
              <div className="flex flex-wrap gap-2 self-stretch md:self-auto justify-end">
                <button
                  onClick={handleExportWord}
                  className="px-3 py-2 bg-blue-600/90 hover:bg-blue-600 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 outline-none transition-colors cursor-pointer"
                  title="Tải biên bản bản dưới định dạng Word để chỉnh sửa dễ dàng"
                >
                  <FileText size={13} />
                  <span>Xuất File Word (.doc)</span>
                </button>

                <button
                  onClick={handleExportPDF}
                  className="px-3 py-2 bg-red-655 hover:bg-red-600 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 outline-none transition-colors cursor-pointer"
                  title="Tải trực tiếp tệp PDF chất lượng cao về máy tính của bạn"
                >
                  <FileDown size={13} />
                  <span>Tải File PDF (.pdf)</span>
                </button>

                <button
                  onClick={handlePrint}
                  className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 outline-none transition-colors cursor-pointer"
                  title="In biên bản trực tiếp hoặc lưu tệp PDF (Hãy chọn máy in dạng Save as PDF)"
                >
                  <Printer size={13} />
                  <span>In Trực Tiếp</span>
                </button>
                <button
                  onClick={() => setReceiptLog(null)}
                  className="p-2 bg-slate-800 text-slate-400 hover:text-white rounded-xl outline-none cursor-pointer"
                >
                  <X size={15} />
                </button>
              </div>
            </div>

            {/* Document body preview */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-8 bg-slate-950">
              {/* Document Wrapper mimicking standard A4 paper */}
              <div 
                ref={printAreaRef}
                className="mx-auto w-full max-w-[210mm] bg-white text-black p-[15mm] border border-slate-200 shadow-lg text-[12px] leading-relaxed font-sans"
                id="printable-a4-document"
              >
                {/* Government Header Letterhead */}
                <div className="grid grid-cols-2 gap-4 items-start border-b-2 border-black pb-4 mb-5">
                  <div>
                    <h5 className="font-bold text-[10px] tracking-wide uppercase leading-tight text-center">
                      {docData.template.schoolName}
                    </h5>
                    <p className="text-[9px] text-center text-gray-600 underline uppercase mt-1">
                      MÃ QUY CHIẾU: {receiptLog.id.toUpperCase()}
                    </p>
                  </div>
                  <div className="text-center">
                    <h5 className="font-bold text-[11px] uppercase tracking-tight leading-tight">
                      CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM
                    </h5>
                    <p className="font-bold text-[10px] text-center tracking-wide leading-none mt-1">
                      Độc lập - Tự do - Hạnh phúc
                    </p>
                    <div className="w-16 h-0.5 bg-black mx-auto mt-2" />
                  </div>
                </div>

                {/* Document Title */}
                <div className="text-center my-6">
                  <h2 className="text-xl font-bold uppercase tracking-tight">
                    {docData.template.title}
                  </h2>
                  <p className="italic text-gray-600 text-[11px] mt-1">
                    (V/v: Thiết lập lưu chuyển trang thiết bị nội bộ của Hệ thống Bamboo School)
                  </p>
                </div>

                {/* Sub Metadata (Date and legal statements) */}
                <div className="space-y-3.5">
                  <p className="indent-4 leading-normal">
                    Hôm nay, {docData.dateStr}, tại Văn phòng Ban Giám Hiệu Bamboo School, chúng tôi gồm các bên phụ trách công tác tài sản tiến hành thực hiện quy trình kiểm kê và bàn giao tiếp nhận thiết bị, nội dung chi tiết dưới đây:
                  </p>

                  {/* Representative Sender (Bên giao A) */}
                  <div className="space-y-1 my-3">
                    <h4 className="font-bold uppercase tracking-wide text-[11px] border-b border-gray-300 pb-0.5">
                      BÊN GIAO (BÊN A): ĐẠI DIỆN HỘI ĐỒNG THIẾT BỊ TRƯỜNG TRE
                    </h4>
                    <div className="grid grid-cols-2 gap-x-6 gap-y-1.5 pl-4 pt-1">
                      <p>Họ và tên: <span className="font-bold">{docData.template.representative}</span></p>
                      <p>Chức vụ: <span className="font-semibold">{docData.template.representativeRole}</span></p>
                      <p>Địa điểm bàn giao: <span className="font-semibold">{getCampusName(receiptLog.fromLocation.campusId)}</span></p>
                      <p>SĐT Hotline liên hệ: <span className="font-mono">090 123 4567</span></p>
                    </div>
                  </div>

                  {/* Representative Receiver (Bên nhận B) */}
                  <div className="space-y-1 my-3">
                    <h4 className="font-bold uppercase tracking-wide text-[11px] border-b border-gray-300 pb-0.5">
                      BÊN NHẬN (BÊN B): THÀNH VIÊN TIẾP NHẬN BÀN GIAO SỬ DỤNG
                    </h4>
                    <div className="grid grid-cols-2 gap-x-6 gap-y-1.5 pl-4 pt-1">
                      <p>Họ và tên: <span className="font-bold">{docData.receiverName}</span></p>
                      <p>Mã GV/NV: <span className="font-mono font-bold">{docData.receiverCode}</span></p>
                      <p>Chức vụ liên quan: <span className="font-semibold">{docData.receiverRole}</span></p>
                      <p>Chuyên khoa/Phòng ban: <span className="font-semibold">{docData.receiverDept}</span></p>
                      <p>Số điện thoại: <span className="font-semibold font-mono">{docData.receiverPhone}</span></p>
                      <p>Email nội bộ: <span className="font-semibold font-mono">{docData.receiverEmail}</span></p>
                    </div>
                  </div>

                  {/* Assets Table Grid */}
                  <div className="mt-5 space-y-2">
                    <h4 className="font-bold uppercase tracking-wide text-[11px]">
                      DANH SÁCH CHI TIẾT TRANG THIẾT BỊ BÀN GIAO / TIẾP NHẬN BỐ TRÍ:
                    </h4>
                    <table className="w-full text-left text-[11px] border-collapse border border-black">
                      <thead>
                        <tr className="bg-gray-100 font-bold border-b border-black">
                          <th className="border border-black p-2 text-center w-8">STT</th>
                          <th className="border border-black p-2 w-32">Mã Tài Sản / SN</th>
                          <th className="border border-black p-2">Tên Thiết Bị / Chi Tiết Cấu Hình</th>
                          <th className="border border-black p-2 w-16 text-center">Số Lượng</th>
                          <th className="border border-black p-2 w-24">Tình Trạng Kỹ Thuật</th>
                          <th className="border border-black p-2 w-32 text-right">Nguyên Giá (VND)</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr className="align-top">
                          <td className="border border-black p-2 text-center">1</td>
                          <td className="border border-black p-2 font-mono font-bold leading-none">{receiptLog.assetCode}</td>
                          <td className="border border-black p-2">
                            <span className="font-bold block text-sm">{receiptLog.assetName}</span>
                            <span className="text-gray-600 text-[10px] mt-0.5 leading-tight block">
                              Cấu hình: {docData ? (users.find(u => u.id === receiptLog.toUserId)?.phone ? "Intel/M3 Core và các phụ kiện nguyên seal đi kèm." : "Trực thuộc hệ thống bưu điện cơ sở vật chất.") : "Thông số kỹ thuật mặc định"}
                            </span>
                          </td>
                          <td className="border border-black p-2 text-center font-bold">1 Bộ</td>
                          <td className="border border-black p-2 font-semibold">
                            {receiptLog.actionType === 'handover' ? '🟢 Đang hoạt động tốt, mới bàn giao' : receiptLog.actionType === 'return' ? '🔵 Thu hồi về kho' : '🟡 Điều phối máy'}
                          </td>
                          <td className="border border-black p-2 text-right font-mono font-bold">
                            {docData ? formatVND(15000000) : "Liên hệ kho"}
                          </td>
                        </tr>
                        <tr className="bg-gray-50 border-t border-black">
                          <td colSpan={3} className="border border-black p-2 text-right font-bold uppercase">
                            TỔNG GIÁ TRỊ TÀI SẢN BÀN GIAO TIẾP DANH MỤC:
                          </td>
                          <td className="border border-black p-2 text-center font-bold">1 Bộ</td>
                          <td colSpan={2} className="border border-black p-2 text-right font-bold font-mono">
                            {docData ? formatVND(15000000) : "Liên hệ kho"}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {/* General Terms and requirements */}
                  <div className="space-y-1 pt-3.5">
                    <h4 className="font-bold uppercase tracking-wide text-[11px] border-b border-gray-300 pb-0.5">
                      ĐIỀU KHOẢN TRÁCH NHIỆM CHUNG (QUY CHẾ BAMBOO SCHOOL):
                    </h4>
                    <p className="text-[11px] text-gray-700 leading-relaxed whitespace-pre-line pl-2">
                      {docData.template.generalTerms}
                    </p>
                  </div>

                  {/* Handover Statement */}
                  <p className="italic pt-3.5">
                    Biên bản bàn giao này được lập thành 03 bản có giá trị pháp lý tương đương nhau làm bằng chứng thực hiện. Bên giao (Bên A) giữ 01 bản, Bên nhận (Bên B) giữ 01 bản, và 01 bản lưu tại Phòng Cơ sở Vật chất của nhà trường.
                  </p>

                  {/* Signatures block */}
                  <div className="grid grid-cols-3 gap-4 pt-12 text-center">
                    <div>
                      <h5 className="font-bold uppercase text-[10px]">ĐẠI DIỆN BÊN GIAO (BÊN A)</h5>
                      <span className="text-[10px] text-gray-500 italic block mt-0.5">(Ký, ghi rõ họ tên)</span>
                      <div className="h-16" />
                      <p className="font-bold text-gray-900">{docData.template.representative}</p>
                    </div>

                    <div>
                      <h5 className="font-bold uppercase text-[10px]">ĐẠI DIỆN BÊN NHẬN (BÊN B)</h5>
                      <span className="text-[10px] text-gray-500 italic block mt-0.5">(Ký, ghi rõ họ tên)</span>
                      <div className="h-16" />
                      <p className="font-bold text-gray-900">{docData.receiverName}</p>
                    </div>

                    <div>
                      <h5 className="font-bold uppercase text-[10px]">XÁC NHẬN CỦA BAN GIÁM HIỆU</h5>
                      <span className="text-[10px] text-gray-500 italic block mt-0.5">(Ký, đóng dấu tròn)</span>
                      <div className="h-16" />
                      <p className="font-bold text-gray-900">Ban quản lý Trường học Tre</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Panel buttons */}
            <div className="bg-slate-950 p-4 border-t border-slate-800 text-right rounded-b-3xl">
              <button
                onClick={() => setReceiptLog(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold outline-none"
              >
                Đóng xem trước
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Global `@media print` custom embedding styles */}
      <style>{`
        @media print {
          body * {
            visibility: hidden !important;
          }
          #printable-a4-document, #printable-a4-document * {
            visibility: visible !important;
          }
          #printable-a4-document {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            margin: 0 !important;
            padding: 10mm !important;
            border: none !important;
            box-shadow: none !important;
          }
        }
      `}</style>
    </div>
  );
}
