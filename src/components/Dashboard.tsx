import React, { useMemo, useState, useRef } from 'react';
import { exportToPDFWithOklchWorkaround } from '../utils/pdfHelper';
import { Asset, Category, Campus, TransferLog } from '../types';
import { 
  Package, 
  Coins, 
  Wrench, 
  CheckCircle2, 
  ArrowRight,
  AlertTriangle,
  History,
  Building,
  Printer,
  Download,
  X,
  CalendarClock,
  FileText,
  FileDown
} from 'lucide-react';
import { formatVND, exportDashboardSummaryToCSV } from '../utils/exporter';

interface DashboardProps {
  assets: Asset[];
  categories: Category[];
  campuses: Campus[];
  logs: TransferLog[];
  onNavigate: (tab: string) => void;
}

export default function Dashboard({ assets, categories, campuses, logs, onNavigate }: DashboardProps) {
  const [isReportOpen, setIsReportOpen] = useState(false);
  const printReportRef = useRef<HTMLDivElement>(null);

  const handleExportPDF = () => {
    const element = printReportRef.current;
    if (!element) return;

    const opt = {
      margin:       [10, 10, 10, 10] as [number, number, number, number], // top, left, bottom, right in mm
      filename:     `Bao_Cao_Tong_Hop_Tai_San_${new Date().toISOString().split('T')[0]}.pdf`,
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
    // Generate a beautiful, Word-compatible layout using tables to completely avoid grid-alignment glitches.
    const wordHtml = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
      <head>
        <meta charset="utf-8">
        <title>Báo Cáo Tổng Hợp Tài Sản</title>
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
          table.data-table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 15px;
            margin-bottom: 25px;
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
            <td width="48%" align="center">
              <div style="font-weight: bold; font-size: 9.5pt; text-transform: uppercase; text-align: center;">
                SỞ GIÁO DỤC VÀ ĐÀO TẠO TP.HCM
              </div>
              <div style="font-weight: bold; font-size: 10pt; text-transform: uppercase; color: #047857; margin-top: 2px; text-align: center;">
                HỆ THỐNG TRƯỜNG BAMBOO SCHOOL
              </div>
              <div style="margin-top: 5px; text-align: center;">---------------------</div>
              <div style="font-size: 8.5pt; color: #555555; font-family: monospace; margin-top: 4px; text-align: center;">
                Số: 14/BC-QTBT-2026
              </div>
            </td>
            <td width="4%"></td>
            <td width="48%" align="center">
              <div style="font-weight: bold; font-size: 10.5pt; text-transform: uppercase; text-align: center;">
                CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM
              </div>
              <div style="font-weight: bold; font-size: 9.5pt; margin-top: 3px; text-align: center;">
                Độc lập - Tự do - Hạnh phúc
              </div>
              <div style="margin-top: 5px; text-align: center;">-------------</div>
              <div style="font-size: 8.5pt; font-style: italic; color: #555555; margin-top: 4px; text-align: center;">
                TP. Hồ Chí Minh, ngày ${new Date().getDate()} tháng ${new Date().getMonth() + 1} năm ${new Date().getFullYear()}
              </div>
            </td>
          </tr>
        </table>

        <!-- Title -->
        <div class="title">BÁO CÁO TỔNG HỢP KIỂM KÊ TRANG THIẾT BỊ TÀI SẢN</div>
        <div class="subtitle">(Tổng hợp cơ cấu chủng loại, mật độ phân bổ &amp; lịch sử biến động tài sản CNTT)</div>

        <!-- Submissions Info Card -->
        <table class="layout-table" style="background-color: #fafafa; border: 1px solid #dddddd; padding: 12px; margin-bottom: 25px;">
          <tr>
            <td width="50%" style="padding: 6px; border-right: 1px solid #dddddd;">
              <p style="margin: 0;"><b>Kính gửi:</b> Ban Giám Hiệu Hệ thống Trường Bamboo School</p>
              <p style="margin: 5px 0 0 0;"><b>Bộ phận nhận:</b> Phòng Tổng Hợp / Ban Đầu Tư Cơ Sở Vật Chất</p>
            </td>
            <td width="50%" style="padding: 6px; padding-left: 15px;">
              <p style="margin: 0;"><b>Người lập báo cáo:</b> Đỗ Thanh Đông</p>
              <p style="margin: 5px 0 0 0;"><b>Chức danh hành chính:</b> Cán Bộ Kỹ Thuật Hệ Thống &amp; Thiết Bị CNTT</p>
            </td>
          </tr>
        </table>

        <!-- Section 1: Overview stats -->
        <p style="font-weight: bold; font-size: 11pt; margin-top: 20px; text-transform: uppercase;">PHẦN I. CHỈ SỐ THỐNG KÊ TỔNG QUAN HỆ THỐNG</p>
        <table class="data-table">
          <thead>
            <tr style="background-color: #f2f2f2;">
              <th width="8%" style="text-align: center;">STT</th>
              <th width="42%">Chỉ số thống kiểm kiểm kê</th>
              <th width="25%" style="text-align: right;">Số liệu chứng thực</th>
              <th width="25%">Phạm vi giám sát</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td align="center">1</td>
              <td>Tổng số lượng danh mục tài sản hữu hình</td>
              <td align="right"><b>${stats.totalCount} thiết bị</b></td>
              <td>Toàn chuỗi học viện</td>
            </tr>
            <tr>
              <td align="center">2</td>
              <td>Tổng ngân sách đầu tư nguyên giá lũy kế</td>
              <td align="right" style="color: #065f46;"><b>${formatVND(stats.totalValue)}</b></td>
              <td>Giá trị ban đầu</td>
            </tr>
            <tr>
              <td align="center">3</td>
              <td>Tổng tài sản đang được bàn giao vận hành sử dụng</td>
              <td align="right" style="color: #1d4ed8;"><b>${stats.active} thiết bị</b></td>
              <td>Lớp học &amp; phòng ban</td>
            </tr>
            <tr>
              <td align="center">4</td>
              <td>Tài sản hiện trạng lưu kho dự phòng kỹ thuật</td>
              <td align="right"><b>${stats.stored} thiết bị</b></td>
              <td>Kho tập trung Bamboo</td>
            </tr>
            <tr>
              <td align="center">5</td>
              <td>Tài sản gặp sự cố (Ngừng hoạt động / Cần Sửa chữa hoặc Bảo dưỡng)</td>
              <td align="right" style="color: #991b1b;"><b>${stats.issues} thiết bị</b></td>
              <td>Chờ xử lí kĩ thuật</td>
            </tr>
          </tbody>
        </table>

        <!-- Section 2: Category distribution -->
        <p style="font-weight: bold; font-size: 11pt; margin-top: 20px; text-transform: uppercase;">PHẦN II. PHÂN TÍCH CƠ CẤU THEO NHÓM CHỦNG LOẠI TÀI SẢN</p>
        <table class="data-table">
          <thead>
            <tr style="background-color: #f2f2f2;">
              <th width="10%" style="text-align: center;">STT</th>
              <th width="50%">Tên nhóm loại trang bị</th>
              <th width="20%" style="text-align: center;">Số lượng hiện diện</th>
              <th width="20%" style="text-align: center;">Tỷ lệ cơ cấu (%)</th>
            </tr>
          </thead>
          <tbody>
            ${categoryStats.map((cat, index) => `
              <tr>
                <td align="center">${index + 1}</td>
                <td><b>${cat.name}</b></td>
                <td align="center"><b>${cat.count}</b></td>
                <td align="center"><b>${cat.percent}%</b></td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        <!-- Section 3: Campus allocation -->
        <p style="font-weight: bold; font-size: 11pt; margin-top: 20px; text-transform: uppercase;">PHẦN III. PHÂN BỔ PHÂN TRẬN THEO CƠ SỞ TRƯỜNG HỌC</p>
        <table class="data-table">
          <thead>
            <tr style="background-color: #f2f2f2;">
              <th width="10%" style="text-align: center;">STT</th>
              <th width="50%">Tên cơ sở chi nhánh trường học (Campus)</th>
              <th width="20%" style="text-align: center;">Số lượng trang thiết bị bàn giao</th>
              <th width="20%" style="text-align: center;">Tỉ trọng (%)</th>
            </tr>
          </thead>
          <tbody>
            ${campusStats.map((cam, index) => `
              <tr>
                <td align="center">${index + 1}</td>
                <td>
                  <b>${cam.name}</b><br/>
                  <span style="font-size: 9pt; color: #555555;">${cam.address}</span>
                </td>
                <td align="center"><b>${cam.count} thiết bị</b></td>
                <td align="center"><b>${cam.percent}%</b></td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        <!-- Section 4: Recent logs -->
        <p style="font-weight: bold; font-size: 11pt; margin-top: 20px; text-transform: uppercase;">PHẦN IV. LỊCH SỬ BIẾN ĐỘNG / ĐIỀU CHUYỂN GẦN ĐÂY</p>
        <table class="data-table">
          <thead>
            <tr style="background-color: #f2f2f2;">
              <th width="15%">Ngày giao dịch</th>
              <th width="30%">Tên thiết bị tài sản</th>
              <th width="20%">Loại nghiệp vụ</th>
              <th width="20%">Lý do điều chuyển chính</th>
              <th width="15%">Cán bộ</th>
            </tr>
          </thead>
          <tbody>
            ${logs.slice(0, 5).map((log) => `
              <tr>
                <td><font face="Courier New">${log.transferDate}</font></td>
                <td><b>${log.assetName}</b></td>
                <td>
                  ${log.actionType === 'handover' ? 'Bàn giao sử dụng' : log.actionType === 'return' ? 'Thu hồi lưu kho' : 'Điều chuyển vị trí'}
                </td>
                <td style="font-size: 9.5pt; color: #444;">${log.reason}</td>
                <td><font face="Courier New">${log.handlerName}</font></td>
              </tr>
            `).join('')}
            ${logs.length === 0 ? `
              <tr>
                <td colspan="5" align="center" style="font-style: italic; color: #555;">Chuyên mục này chưa ghi nhận biến động kĩ thuật.</td>
              </tr>
            ` : ''}
          </tbody>
        </table>

        <!-- Section 5: Legacy (>5 years) -->
        <p style="font-weight: bold; font-size: 11pt; margin-top: 20px; text-transform: uppercase;">PHẦN V. KIỂM KÊ THIẾT BỊ KHẤU HAO TRÊN 5 NĂM (DỰ TOÁN RỦI RO &amp; THAY THẾ)</p>
        <table class="data-table">
          <thead>
            <tr style="background-color: #f2f2f2;">
              <th width="5%" style="text-align: center;">STT</th>
              <th width="30%">Mã thiết bị &amp; Tên tài sản hữu hình</th>
              <th width="12%">Ngày mua sắm</th>
              <th width="10%" style="text-align: center;">Thời gian sử dụng</th>
              <th width="15%">Cơ sở hiện tại</th>
              <th width="13%" style="text-align: right;">Nguyên giá</th>
              <th width="15%">Đề xuất rà soát hành chính</th>
            </tr>
          </thead>
          <tbody>
            ${legacyAssets.map((asset, index) => {
              const age = getAssetAge(asset.purchaseDate);
              const campusName = getCampusName(asset.campusId);
              let act = 'Rà soát bảo dưỡng định kỳ';
              if (asset.status === 'broken') act = 'Thanh lý thanh khoản, đổi mới';
              else if (asset.status === 'repairing') act = 'Chấm dứt sửa chữa, lên đời máy';
              else if (asset.status === 'stored') act = 'Cấp phát tối giản bộ phận phụ';

              return `
                <tr>
                  <td align="center">${index + 1}</td>
                  <td>
                    <b>${asset.name}</b><br/>
                    <span style="font-family: monospace; font-size: 8.5pt; color: #555555;">${asset.code}</span>
                  </td>
                  <td><font face="Courier New">${asset.purchaseDate}</font></td>
                  <td align="center"><b>${age} năm</b></td>
                  <td><b>${campusName}</b></td>
                  <td align="right"><b>${formatVND(asset.originalPrice)}</b></td>
                  <td style="font-size: 9.5pt; font-style: italic; color: #444;">${act}</td>
                </tr>
              `;
            }).join('')}
            ${legacyAssets.length === 0 ? `
              <tr>
                <td colspan="7" align="center" style="font-style: italic; color: #555;">Không có tài sản nào trong niên hạn quá 5 năm tuổi.</td>
              </tr>
            ` : ''}
          </tbody>
        </table>

        <!-- Signatures layout table -->
        <table class="layout-table" style="margin-top: 40px; text-align: center;">
          <tr style="font-weight: bold; font-size: 10pt;">
            <td width="50%">NGƯỜI LẬP BIỂU BÁO CÁO</td>
            <td width="50%">ĐẠI DIỆN BAN GIÁM HIỆU DUYỆT</td>
          </tr>
          <tr>
            <td height="80"></td>
            <td height="80"></td>
          </tr>
          <tr style="font-weight: bold;">
            <td><u>Đỗ Thanh Đông</u><br/><span style="font-size: 8.5pt; font-weight: normal; color: #555555;">Cán bộ kỹ thuật hệ thống</span></td>
            <td><span style="font-size: 8.5pt; font-weight: normal; color: #555555;">Chữ ký, họ tên và đóng dấu</span></td>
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
    link.download = `Bao_Cao_Tong_Hop_Tai_San_${new Date().toISOString().split('T')[0]}.doc`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Stats Calculations
  const stats = useMemo(() => {
    let totalValue = 0;
    let active = 0;
    let stored = 0;
    let issues = 0; // broken OR repairing
    let totalCount = 0;

    assets.forEach(a => {
      const qty = a.isQuantityBased ? (a.quantity || 1) : 1;
      totalValue += a.originalPrice * qty;
      totalCount += qty;
      if (a.status === 'active') active += qty;
      else if (a.status === 'stored') stored += qty;
      else if (a.status === 'broken' || a.status === 'repairing') issues += qty;
    });

    return { totalValue, active, stored, issues, totalCount };
  }, [assets]);

  // Breakdown by Category
  const categoryStats = useMemo(() => {
    const counts: Record<string, number> = {};
    categories.forEach(c => { counts[c.id] = 0; });
    
    assets.forEach(a => {
      const qty = a.isQuantityBased ? (a.quantity || 1) : 1;
      if (counts[a.categoryId] !== undefined) {
        counts[a.categoryId] += qty;
      } else {
        counts[a.categoryId] = qty;
      }
    });

    return categories.map(c => ({
      ...c,
      count: counts[c.id] || 0,
      percent: stats.totalCount > 0 ? Math.round(((counts[c.id] || 0) / stats.totalCount) * 100) : 0
    })).sort((a, b) => b.count - a.count);
  }, [assets, categories, stats.totalCount]);

  // Breakdown by Campus
  const campusStats = useMemo(() => {
    const counts: Record<string, number> = {};
    campuses.forEach(c => { counts[c.id] = 0; });
    
    assets.forEach(a => {
      const qty = a.isQuantityBased ? (a.quantity || 1) : 1;
      if (counts[a.campusId] !== undefined) {
        counts[a.campusId] += qty;
      }
    });

    return campuses.map(c => ({
      ...c,
      count: counts[c.id] || 0,
      percent: stats.totalCount > 0 ? Math.round(((counts[c.id] || 0) / stats.totalCount) * 100) : 0
    })).sort((a, b) => b.count - a.count);
  }, [assets, campuses, stats.totalCount]);

  // Broken count specifically
  const brokenAssetsCount = useMemo(() => {
    return assets.filter(a => a.status === 'broken').length;
  }, [assets]);

  // Assets purchased more than 5 years ago (Calculated from metadata reference date 2026-06-04)
  const legacyAssets = useMemo(() => {
    const today = new Date('2026-06-04');
    const cutoffDate = new Date(today);
    cutoffDate.setFullYear(today.getFullYear() - 5); // 2021-06-04

    return assets.filter(a => {
      if (!a.purchaseDate) return false;
      const pDate = new Date(a.purchaseDate);
      return pDate < cutoffDate;
    });
  }, [assets]);

  const legacyTotalValue = useMemo(() => {
    return legacyAssets.reduce((sum, a) => sum + a.originalPrice, 0);
  }, [legacyAssets]);

  const getAssetAge = (purchaseStr: string) => {
    if (!purchaseStr) return 0;
    const pDate = new Date(purchaseStr);
    const today = new Date('2026-06-04');
    const diffMs = today.getTime() - pDate.getTime();
    const ageYears = diffMs / (1000 * 60 * 60 * 24 * 365.25);
    return Math.max(0, Number(ageYears.toFixed(1)));
  };

  const getCampusName = (campusId: string) => {
    return campuses.find(c => c.id === campusId)?.name || 'Không xác định';
  };

  const getCategoryName = (catId: string) => {
    return categories.find(c => c.id === catId)?.name || 'Không xác định';
  };

  const handleExportCSV = () => {
    exportDashboardSummaryToCSV(stats, categoryStats, campusStats);
  };

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 blur-3xl rounded-full" />
        <div className="relative z-10 space-y-1">
          <h2 className="text-xl md:text-2xl font-bold font-sans text-slate-100 tracking-tight">
            Xin chào, Đỗ Thanh Đông 👋
          </h2>
          <p className="text-sm text-slate-400">
            Hôm nay là {new Date().toLocaleDateString('vi-VN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}. Hệ thống đã đồng bộ hóa toàn bộ cơ sở trường học.
          </p>
        </div>
        <div className="relative z-10 flex flex-wrap gap-2 md:self-center">
          <button
            onClick={handleExportCSV}
            className="px-3.5 py-2 bg-slate-800 hover:bg-slate-750 text-slate-300 hover:text-white rounded-xl font-semibold text-xs flex items-center gap-1.5 transition-all outline-none border border-slate-750 cursor-pointer"
            title="Tải xuống tệp thống kê tổng quan định dạng CSV"
          >
            <Download size={14} />
            <span>Xuất CSV</span>
          </button>
          
          <button
            onClick={() => setIsReportOpen(true)}
            className="px-3.5 py-2 bg-slate-800 hover:bg-slate-750 text-slate-300 hover:text-white rounded-xl font-semibold text-xs flex items-center gap-1.5 transition-all outline-none border border-slate-750 cursor-pointer"
            title="Xem trước báo cáo in và xuất PDF"
          >
            <Printer size={14} />
            <span>Xuất PDF / In ấn</span>
          </button>

          <button
            onClick={() => onNavigate('assets')}
            className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-semibold text-xs flex items-center gap-1.5 hover:gap-2.5 transition-all outline-none shadow-lg shadow-emerald-950/20 cursor-pointer"
          >
            <span>Quản lý Tài sản</span>
            <ArrowRight size={14} />
          </button>
        </div>
      </div>

      {/* Grid Quick Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Stat 1 */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 hover:border-slate-700/80 transition-all">
          <div className="flex justify-between items-start">
            <div className="p-3 bg-emerald-500/10 rounded-xl border border-emerald-500/20 text-emerald-400">
              <Package size={22} />
            </div>
            <span className="text-[10px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full font-mono font-bold uppercase">
              Total
            </span>
          </div>
          <div className="mt-4">
            <p className="text-sm text-slate-400 font-medium">Tổng số tài sản</p>
            <h3 className="text-2xl font-bold font-sans text-white mt-1">
              {stats.totalCount} <span className="text-xs text-slate-400 font-normal">thiết bị</span>
            </h3>
          </div>
        </div>

        {/* Stat 2 */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 hover:border-slate-700/80 transition-all">
          <div className="flex justify-between items-start">
            <div className="p-3 bg-blue-500/10 rounded-xl border border-blue-500/20 text-blue-400">
              <Coins size={22} />
            </div>
            <span className="text-[10px] text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded-full font-mono font-bold uppercase">
              Value
            </span>
          </div>
          <div className="mt-4">
            <p className="text-sm text-slate-400 font-medium">Tổng giá trị mua sắm</p>
            <h3 className="text-xl font-bold font-sans text-white mt-1 break-all">
              {formatVND(stats.totalValue)}
            </h3>
          </div>
        </div>

        {/* Stat 3 */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 hover:border-slate-700/80 transition-all">
          <div className="flex justify-between items-start">
            <div className="p-3 bg-sky-500/10 rounded-xl border border-sky-500/20 text-sky-400">
              <CheckCircle2 size={22} />
            </div>
            <span className="text-[10px] text-sky-400 bg-sky-500/10 px-2 py-0.5 rounded-full font-mono font-bold uppercase">
              Active
            </span>
          </div>
          <div className="mt-4">
            <p className="text-sm text-slate-400 font-medium">Đang bàn giao sử dụng</p>
            <h3 className="text-2xl font-bold font-sans text-white mt-1">
              {stats.active} <span className="text-xs text-slate-400 font-normal">kho bãi ({stats.stored} trong kho)</span>
            </h3>
          </div>
        </div>

        {/* Stat 4 */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 hover:border-slate-700/80 transition-all">
          <div className="flex justify-between items-start">
            <div className="p-3 bg-red-500/10 rounded-xl border border-red-500/20 text-red-400">
              <Wrench size={22} />
            </div>
            <span className="text-[10px] text-red-400 bg-red-500/10 px-2 py-0.5 rounded-full font-mono font-bold uppercase">
              Issues
            </span>
          </div>
          <div className="mt-4">
            <p className="text-sm text-slate-400 font-medium">Cần bảo dưỡng / Hỏng</p>
            <h3 className="text-2xl font-bold font-sans text-white mt-1 flex items-baseline gap-2">
              <span>{stats.issues} thiết bị</span>
              {brokenAssetsCount > 0 && (
                <span className="text-xs text-red-400 bg-red-950 px-1.5 py-0.5 border border-red-800/85 rounded flex items-center gap-0.5 animate-pulse">
                  <AlertTriangle size={10} /> {brokenAssetsCount} hỏng
                </span>
              )}
            </h3>
          </div>
        </div>
      </div>

      {/* SECTION: HIGHLIGHT ASSETS PURCHASED > 5 YEARS AGO */}
      <div id="legacy-assets-highlight" className="bg-slate-900 border border-slate-800 rounded-2xl p-5 md:p-6 space-y-4">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
          <div className="flex items-start md:items-center gap-3">
            <div className="p-2.5 bg-amber-500/10 rounded-xl border border-amber-500/20 text-amber-500 shrink-0">
              <CalendarClock size={20} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-100 flex flex-wrap items-center gap-2">
                <span>Rà Soát Thiết Bị Khấu Hao Trên 5 Năm Sử Dụng</span>
                <span className="text-[10px] text-amber-400 bg-amber-500/10 border border-amber-500/25 px-2 py-0.5 rounded-full font-mono font-bold">
                  {legacyAssets.length} thiết bị
                </span>
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Gợi ý cho bộ phận kỹ thuật Bamboo School tiến hành bảo dưỡng định kỳ hoặc lập phương án thay mới với các thiết bị chạm mốc niên hạn.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 self-stretch md:self-auto justify-between border-t md:border-none border-slate-800/80 pt-2 md:pt-0">
            <span className="text-xs text-slate-400 font-medium">Nguyên giá lũy kế tài sản cũ:</span>
            <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/20 shrink-0">
              {formatVND(legacyTotalValue)}
            </span>
          </div>
        </div>

        {legacyAssets.length === 0 ? (
          <div className="text-center py-5 border border-dashed border-slate-800 bg-slate-950/10 rounded-xl">
            <p className="text-xs text-slate-500 italic">Hiện trạng tối ưu: Hệ thống chưa có thiết bị nào vượt quá 5 năm sử dụng kể từ ngày mua sắm.</p>
          </div>
        ) : (
          <div className="overflow-x-auto border border-slate-800/80 rounded-xl bg-slate-950/20">
            <table className="w-full text-xs text-left text-slate-300 border-collapse min-w-[700px]">
              <thead>
                <tr className="bg-slate-950/60 border-b border-slate-850 text-slate-400 font-mono text-[10px] uppercase">
                  <th className="px-4 py-3">Mã &amp; Tên tài sản</th>
                  <th className="px-4 py-3">Phân loại</th>
                  <th className="px-4 py-3">Cơ sở hiện tại</th>
                  <th className="px-4 py-3">Ngày mua sắm</th>
                  <th className="px-4 py-3 text-center">Thời gian sử dụng</th>
                  <th className="px-4 py-3">Hiện trạng</th>
                  <th className="px-4 py-3">Khuyến nghị kỹ thuật</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-850/60 text-[11px]">
                {legacyAssets.map((asset) => {
                  const age = getAssetAge(asset.purchaseDate);
                  const campusName = getCampusName(asset.campusId);
                  const categoryName = getCategoryName(asset.categoryId);

                  let statusLabel = 'Không rõ';
                  let statusStyle = 'text-slate-400 bg-slate-950';
                  if (asset.status === 'active') {
                    statusLabel = 'Đang bàn giao';
                    statusStyle = 'text-emerald-400 bg-emerald-950/40 border border-emerald-900/30';
                  } else if (asset.status === 'stored') {
                    statusLabel = 'Trong kho';
                    statusStyle = 'text-blue-400 bg-blue-950/40 border border-blue-900/30';
                  } else if (asset.status === 'broken') {
                    statusLabel = 'Hỏng hóc';
                    statusStyle = 'text-red-400 bg-red-950/40 border border-red-900/30 animate-pulse';
                  } else if (asset.status === 'repairing') {
                    statusLabel = 'Đang sửa chữa';
                    statusStyle = 'text-amber-400 bg-amber-950/40 border border-amber-900/30';
                  }

                  let recommendation = '';
                  let recColor = '';
                  if (asset.status === 'broken') {
                    recommendation = '⚠️ Đề xuất thanh lý & Đổi mới trang bị';
                    recColor = 'text-red-400 font-bold';
                  } else if (asset.status === 'repairing') {
                    recommendation = '🔧 Sửa chữa triệt để, hạn chế di chuyển';
                    recColor = 'text-amber-400 font-medium';
                  } else if (asset.status === 'stored') {
                    recommendation = '📦 Lưu trữ dự phòng kỹ thuật / Đánh giá lại';
                    recColor = 'text-blue-400 font-medium';
                  } else {
                    recommendation = '🔍 Lập lịch rà soát định kỳ / Kiểm tra hiệu suất';
                    recColor = 'text-emerald-400 font-medium';
                  }

                  return (
                    <tr key={asset.id} className="hover:bg-slate-900/40 transition-colors">
                      <td className="px-4 py-2.5">
                        <div className="text-slate-100 font-bold">{asset.name}</div>
                        <div className="text-[10px] text-slate-500 font-mono mt-0.5">{asset.code}</div>
                      </td>
                      <td className="px-4 py-2.5 text-slate-400">{categoryName}</td>
                      <td className="px-4 py-2.5 text-slate-300 font-medium">{campusName}</td>
                      <td className="px-4 py-2.5 font-mono text-slate-400">{asset.purchaseDate}</td>
                      <td className="px-4 py-2.5 text-center">
                        <span className="px-2 py-0.5 bg-slate-950 text-amber-400 border border-slate-800 text-[10px] font-mono font-bold rounded">
                          {age} năm
                        </span>
                      </td>
                      <td className="px-4 py-2.5">
                        <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold uppercase tracking-wider ${statusStyle}`}>
                          {statusLabel}
                        </span>
                      </td>
                      <td className={`px-4 py-2.5 ${recColor}`}>
                        {recommendation}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Charts & Allocations */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left segment - Category Percentages */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between">
          <div>
            <h4 className="text-sm font-bold text-slate-200 tracking-tight flex items-center gap-2 mb-4">
              <span>Cơ cấu theo loại thiết bị</span>
            </h4>
            <div className="space-y-3.5">
              {categoryStats.map((cat, index) => (
                <div key={cat.id} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-300 font-medium flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" style={{ opacity: 1 - index * 0.15 }} />
                      {cat.name}
                    </span>
                    <span className="text-slate-400 font-mono font-bold">
                      {cat.count} ({cat.percent}%)
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-emerald-500 rounded-full transition-all duration-300"
                      style={{ 
                        width: `${cat.percent}%`,
                        opacity: 1 - index * 0.15
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="border-t border-slate-800/80 pt-4 mt-6 text-center">
            <button 
              onClick={() => onNavigate('assets')}
              className="text-emerald-400 text-xs font-semibold hover:underline outline-none"
            >
              Xem tất cả nhóm tài sản →
            </button>
          </div>
        </div>

        {/* Center segment - Campus Allocation */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between">
          <div>
            <h4 className="text-sm font-bold text-slate-200 tracking-tight flex items-center gap-2 mb-4">
              <Building size={16} className="text-emerald-400" />
              <span>Phân chia theo cơ sở trường học</span>
            </h4>
            <p className="text-xs text-slate-400 mb-5 leading-relaxed">
              Mật độ lưu trữ và bàn giao sử dụng giữa các địa điểm trong chuỗi hệ thống trường Bamboo School.
            </p>
            <div className="space-y-4">
              {campusStats.map((cam) => (
                <div key={cam.id} className="bg-slate-950/55 border border-slate-800/60 rounded-xl p-3.5 space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-200 font-semibold">{cam.name}</span>
                    <span className="text-slate-400 font-mono font-bold text-sm bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                      {cam.count} thiết bị ({cam.percent}%)
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-blue-500 rounded-full"
                      style={{ width: `${cam.percent}%` }}
                    />
                  </div>
                  <p className="text-[10px] text-slate-500 truncate">{cam.address}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="border-t border-slate-800/80 pt-4 mt-6 text-center">
            <button 
              onClick={() => onNavigate('locations')}
              className="text-blue-400 text-xs font-semibold hover:underline outline-none"
            >
              Xem chi tiết phòng ban cơ sở →
            </button>
          </div>
        </div>

        {/* Right segment - Recent audit history logs */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between">
          <div>
            <h4 className="text-sm font-bold text-slate-200 tracking-tight flex items-center gap-2 mb-4">
              <History size={16} className="text-emerald-400" />
              <span>Giao dịch điều chuyển gần đây</span>
            </h4>
            {logs.length === 0 ? (
              <div className="text-center py-8 text-slate-500 text-xs font-medium">
                Chưa có lịch sử điều chuyển nào được ghi nhận.
              </div>
            ) : (
              <div className="space-y-4 max-h-[300px] overflow-y-auto pr-1">
                {logs.slice(0, 4).map((log) => (
                  <div key={log.id} className="flex gap-3 text-xs border-l-2 border-emerald-500/40 pl-3 py-1">
                    <div className="flex-1 space-y-0.5">
                      <div className="flex justify-between items-center">
                        <span className="font-bold text-slate-300 truncate max-w-[120px]" title={log.assetName}>
                          {log.assetName}
                        </span>
                        <span className={`text-[10px] px-1.5 py-0.25 rounded font-medium ${
                          log.actionType === 'handover' 
                            ? 'text-emerald-400 bg-emerald-950/50 border border-emerald-900/40' 
                            : log.actionType === 'return' 
                            ? 'text-red-400 bg-red-950/50 border border-red-900/40' 
                            : 'text-amber-400 bg-amber-950/50 border border-amber-900/40'
                        }`}>
                          {log.actionType === 'handover' ? 'Bàn giao' : log.actionType === 'return' ? 'Thu hồi' : 'Điều chuyển'}
                        </span>
                      </div>
                      <p className="text-slate-400 text-[11px] truncate">{log.reason}</p>
                      <div className="flex justify-between text-[10px] text-slate-500 font-mono pt-0.5">
                        <span>CB: {log.handlerName}</span>
                        <span>{log.transferDate}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="border-t border-slate-800/80 pt-4 mt-6 text-center">
            <button 
              onClick={() => onNavigate('transfers')}
              className="text-emerald-400 text-xs font-semibold hover:underline outline-none"
            >
              In biên bản & xem toàn bộ lịch sử →
            </button>
          </div>
        </div>
      </div>

      {/* PDF/Print Preview Modal Container */}
      {isReportOpen && (
        <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-sm z-50 overflow-y-auto px-4 py-8 flex flex-col justify-start items-center gap-6 animate-fade-in print:p-0 print:bg-white">
          
          {/* Modal Header Controls (Hidden during physical printing) */}
          <div className="w-full max-w-4xl bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center z-10 print:hidden shadow-2xl">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-emerald-500/10 rounded-xl border border-emerald-500/20 text-emerald-400">
                <Printer size={18} />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-100">Xem Trước Báo Cáo In &amp; PDF</h3>
                <p className="text-[11px] text-slate-450 mt-0.5">Mẫu thống kê chuẩn A4 hành chính - Hệ thống Trường TH, THCS và THPT Tre Việt</p>
                <p className="text-[10px] text-amber-500 mt-1 max-w-md font-sans">
                  💡 <b>Môi trường xem thử</b> (iframe) có thể chặn hộp thoại In. Hoặc click <b>"Mở ứng dụng ở tab mới"</b> đầu màn hình để In/Lưu PDF cực mượt mà, hoặc dùng tải tệp Word/CSV dưới đây.
                </p>
              </div>
            </div>
            
            <div className="flex flex-wrap items-center gap-2 self-stretch sm:self-auto justify-end">
              <button
                onClick={handleExportCSV}
                className="px-3.5 py-2 bg-slate-800 hover:bg-slate-755 text-xs font-semibold rounded-xl text-slate-300 hover:text-white flex items-center gap-1.5 transition-all outline-none border border-slate-750 cursor-pointer"
                title="Tải báo cáo tổng hợp dạng CSV"
              >
                <Download size={13} />
                <span>Xuất CSV</span>
              </button>
              
              <button
                onClick={handleExportWord}
                className="px-3.5 py-2 bg-blue-600/90 hover:bg-blue-600 text-xs font-semibold rounded-xl text-white flex items-center gap-1.5 transition-all outline-none shadow-md shadow-blue-950/10 cursor-pointer"
                title="Tải báo cáo tổng hợp dạng Word (.doc) hoàn hảo không bị nhảy hàng"
              >
                <FileText size={13} />
                <span>Xuất Word (.doc)</span>
              </button>

              <button
                onClick={handleExportPDF}
                className="px-3.5 py-2 bg-red-600 hover:bg-red-700 text-xs font-semibold rounded-xl text-white flex items-center gap-1.5 transition-all outline-none shadow-md shadow-red-950/10 cursor-pointer"
                title="Tải trực tiếp tệp PDF chất lượng cao không bị lỗi hiển thị"
              >
                <FileDown size={13} />
                <span>Tải PDF (.pdf)</span>
              </button>
              
              <button
                onClick={() => window.print()}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-xs font-bold rounded-xl text-white flex items-center gap-1.5 transition-all outline-none shadow-md shadow-emerald-950/10 cursor-pointer"
                title="Mở hộp thoại in hệ thống (chọn Save as PDF để in)"
              >
                <Printer size={13} />
                <span>In Trực Tiếp</span>
              </button>
              
              <button
                onClick={() => setIsReportOpen(false)}
                className="p-2 bg-slate-800 hover:bg-slate-750 rounded-xl border border-slate-750 text-slate-400 hover:text-slate-200 transition-colors cursor-pointer outline-none"
                title="Đóng bản xem trước"
              >
                <X size={15} />
              </button>
            </div>
          </div>

          {/* Printable Sheet Card (A4 Aspect/Style styling on screen, native A4 layout on physical printer) */}
          <div ref={printReportRef} className="w-full max-w-4xl bg-white text-slate-950 rounded-2xl print:rounded-none shadow-2xl p-8 md:p-14 border border-slate-200 print:border-none printable-report-area space-y-8 font-sans leading-relaxed">
            
            {/* CSS to inject print settings and isolate layout perfectly */}
            <style>{`
              @media print {
                body * {
                  visibility: hidden !important;
                }
                .printable-report-area, .printable-report-area * {
                  visibility: visible !important;
                }
                .printable-report-area {
                  position: absolute !important;
                  left: 0 !important;
                  top: 0 !important;
                  width: 100% !important;
                  background: white !important;
                  color: black !important;
                  padding: 0 !important;
                  margin: 0 !important;
                  box-shadow: none !important;
                  border: none !important;
                }
                @page {
                  size: A4;
                  margin: 1.6cm 1.4cm 1.6cm 1.4cm;
                }
                .page-break-before {
                  page-break-before: always;
                }
              }
            `}</style>

            {/* Vietnam Administration Document Header */}
            <div className="flex justify-between items-start text-xs font-sans pb-4 border-b border-gray-200">
              <div className="text-center space-y-1">
                <p className="font-bold tracking-tight text-gray-800 uppercase">SỞ GIÁO DỤC VÀ ĐÀO TẠO TP.HCM</p>
                <p className="font-bold tracking-tight text-emerald-700 uppercase">HỆ THỐNG TRƯỜNG BAMBOO SCHOOL</p>
                <div className="w-24 h-[1px] bg-gray-300 mx-auto mt-1" />
                <p className="text-[10px] text-gray-500 pt-1 font-mono">Số: 14/BC-QTBT-2026</p>
              </div>
              <div className="text-center space-y-0.5">
                <p className="font-bold text-gray-950 tracking-wide uppercase">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</p>
                <p className="font-bold text-gray-800 text-[11px] tracking-tight">Độc lập - Tự do - Hạnh phúc</p>
                <div className="w-32 h-[1px] bg-gray-400 mx-auto mt-1" />
                <p className="italic text-[10px] text-gray-550 pt-1.5">TP. Hồ Chí Minh, ngày {new Date().getDate()} tháng {new Date().getMonth() + 1} năm {new Date().getFullYear()}</p>
              </div>
            </div>

            {/* Document Title Heading */}
            <div className="text-center space-y-1.5 pt-4">
              <h1 className="text-xl font-extrabold tracking-tight text-gray-900 uppercase">BÁO CÁO TỔNG HỢP KIỂM KÊ TRANG THIẾT BỊ TÀI SẢN</h1>
              <p className="text-xs text-gray-500 italic">Tổng hợp cơ cấu chủng loại, mật độ phân bổ &amp; lịch sử biến động tài sản CNTT</p>
            </div>

            {/* Submitter & Recipient details card */}
            <div className="bg-slate-50/80 border border-slate-150 rounded-xl p-5 text-xs text-slate-800 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <p><span className="font-bold text-gray-900">Kính gửi:</span> Ban Giám Hiệu Hệ thống Trường Bamboo School</p>
                <p><span className="font-bold text-gray-900">Bộ phận nhận:</span> Phòng Tổng Hợp / Ban Đầu Tư Cơ Sở Vật Chất</p>
              </div>
              <div className="space-y-1.5 md:border-l md:border-slate-200 md:pl-6">
                <p><span className="font-bold text-gray-900">Người lập báo cáo:</span> Đỗ Thanh Đông</p>
                <p><span className="font-bold text-gray-900">Chức danh hành chính:</span> Cán Bộ Kỹ Thuật Hệ Thống &amp; Thiết Bị CNTT</p>
              </div>
            </div>

            {/* part 1: Key statistics summary matrix */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                <span className="w-1.5 h-3 bg-emerald-600 rounded"></span>
                <span>PHẦN I. CHỈ SỐ THỐNG KÊ TỔNG QUAN HỆ THỐNG</span>
              </h3>
              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <table className="w-full text-xs text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200">
                      <th className="px-4 py-2.5 font-bold text-slate-800 w-12 text-center">STT</th>
                      <th className="px-4 py-2.5 font-bold text-slate-800">Chỉ số thống kiểm kiểm kê</th>
                      <th className="px-4 py-2.5 font-bold text-slate-900 text-right w-48">Số liệu chứng thực</th>
                      <th className="px-4 py-2.5 font-bold text-slate-600 text-left w-36">Phạm vi giám sát</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-150 text-slate-800">
                    <tr>
                      <td className="px-4 py-2 text-center text-slate-500">1</td>
                      <td className="px-4 py-2">Tổng số lượng danh mục tài sản hữu hình</td>
                      <td className="px-4 py-2 text-right font-bold text-slate-950">{stats.totalCount} thiết bị</td>
                      <td className="px-4 py-2 text-slate-500 text-[11px]">Toàn chuỗi học viện</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2 text-center text-slate-500">2</td>
                      <td className="px-4 py-2">Tổng ngân sách đầu tư nguyên giá lũy kế</td>
                      <td className="px-4 py-2 text-right font-bold text-emerald-800">{formatVND(stats.totalValue)}</td>
                      <td className="px-4 py-2 text-slate-500 text-[11px]">Giá trị ban đầu</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2 text-center text-slate-500">3</td>
                      <td className="px-4 py-2">Tổng tài sản đang được bàn giao vận hành sử dụng</td>
                      <td className="px-4 py-2 text-right font-bold text-blue-700">{stats.active} thiết bị</td>
                      <td className="px-4 py-2 text-slate-500 text-[11px]">Lớp học &amp; phòng ban</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2 text-center text-slate-500">4</td>
                      <td className="px-4 py-2">Tài sản hiện trạng lưu kho dự phòng kỹ thuật</td>
                      <td className="px-4 py-2 text-right font-bold text-slate-900">{stats.stored} thiết bị</td>
                      <td className="px-4 py-2 text-slate-500 text-[11px]">Kho tập trung Bamboo</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2 text-center text-slate-500">5</td>
                      <td className="px-4 py-2">Tài sản gặp sự cố (Ngừng hoạt động / Cần Sửa chữa hoặc Bảo dưỡng)</td>
                      <td className="px-4 py-2 text-right font-bold text-red-650">{stats.issues} thiết bị</td>
                      <td className="px-4 py-2 text-slate-500 text-[11px]">Chờ xử lí kĩ thuật</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* part 2: Breakdown by device type table */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                <span className="w-1.5 h-3 bg-emerald-600 rounded"></span>
                <span>PHẦN II. PHÂN TÍCH CƠ CẤU THEO NHÓM CHỦNG LOẠI TÀI SẢN</span>
              </h3>
              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <table className="w-full text-xs text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200">
                      <th className="px-4 py-2.5 font-bold text-slate-800 w-12 text-center">STT</th>
                      <th className="px-4 py-2.5 font-bold text-slate-800">Tên nhóm loại trang bị</th>
                      <th className="px-4 py-2.5 font-bold text-slate-800 text-center w-40">Số lượng hiện diện</th>
                      <th className="px-4 py-2.5 font-bold text-slate-800 text-center w-40">Tỷ lệ cơ cấu (%)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-150 text-slate-800">
                    {categoryStats.map((cat, index) => (
                      <tr key={cat.id}>
                        <td className="px-4 py-2 text-center text-slate-500">{index + 1}</td>
                        <td className="px-4 py-2 font-medium">{cat.name}</td>
                        <td className="px-4 py-2 text-center font-bold text-slate-950">{cat.count}</td>
                        <td className="px-4 py-2 text-center font-bold text-slate-700">{cat.percent}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* part 3: Allocation by Campuses */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                <span className="w-1.5 h-3 bg-emerald-600 rounded"></span>
                <span>PHẦN III. PHÂN BỔ PHÂN TRẬN THEO CƠ SỞ TRƯỜNG HỌC</span>
              </h3>
              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <table className="w-full text-xs text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200">
                      <th className="px-4 py-2.5 font-bold text-slate-800 w-12 text-center">STT</th>
                      <th className="px-4 py-2.5 font-bold text-slate-800">Tên cơ sở chi nhánh trường học (Campus)</th>
                      <th className="px-4 py-2.5 font-bold text-slate-800 text-center w-48">Số lượng trang thiết bị bàn giao</th>
                      <th className="px-4 py-2.5 font-bold text-slate-800 text-center w-40">Tỉ trọng (%)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-150 text-slate-800">
                    {campusStats.map((cam, index) => (
                      <tr key={cam.id}>
                        <td className="px-4 py-2 text-center text-slate-500">{index + 1}</td>
                        <td className="px-4 py-2">
                          <p className="font-bold text-slate-900">{cam.name}</p>
                          <p className="text-[10px] text-slate-500 mt-0.5">{cam.address}</p>
                        </td>
                        <td className="px-4 py-2 text-center font-bold text-slate-900">{cam.count} thiết bị</td>
                        <td className="px-4 py-2 text-center font-bold text-slate-700">{cam.percent}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* part 4: Recent logs list */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                <span className="w-1.5 h-3 bg-emerald-600 rounded"></span>
                <span>PHẦN IV. LỊCH SỬ BIẾN ĐỘNG / ĐIỀU CHUYỂN GẦN ĐÂY</span>
              </h3>
              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <table className="w-full text-xs text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200">
                      <th className="px-3 py-2 font-bold text-slate-800 w-24">Ngày giao dịch</th>
                      <th className="px-3 py-2 font-bold text-slate-800">Tên thiết bị tài sản</th>
                      <th className="px-3 py-2 font-bold text-slate-800">Loại nghiệp vụ</th>
                      <th className="px-3 py-2 font-bold text-slate-800">Lý do điều chuyển chính</th>
                      <th className="px-3 py-2 font-bold text-slate-800 w-24">Cán bộ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-150 text-slate-800">
                    {logs.slice(0, 5).map((log) => (
                      <tr key={log.id}>
                        <td className="px-3 py-1.5 font-mono text-[11px] text-slate-600">{log.transferDate}</td>
                        <td className="px-3 py-1.5 font-medium">{log.assetName}</td>
                        <td className="px-3 py-1.5 text-slate-700">
                          {log.actionType === 'handover' ? 'Bàn giao sử dụng' : log.actionType === 'return' ? 'Thu hồi lưu kho' : 'Điều chuyển vị trí'}
                        </td>
                        <td className="px-3 py-1.5 text-[11px] text-slate-500 truncate max-w-[220px]" title={log.reason}>{log.reason}</td>
                        <td className="px-3 py-1.5 text-slate-700 font-mono text-[11px]">{log.handlerName}</td>
                      </tr>
                    ))}
                    {logs.length === 0 && (
                      <tr>
                        <td colSpan={5} className="text-center py-4 text-slate-400 italic">Chưa ghi nhận nghiệp vụ điều chuyển gần đây.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* part 5: Legacy Assets (>5 years) */}
            <div className="space-y-3 page-break-before">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                <span className="w-1.5 h-3 bg-amber-600 rounded"></span>
                <span>PHẦN V. KIỂM KÊ THIẾT BỊ KHẤU HAO TRÊN 5 NĂM (DỰ TOÁN RỦI RO &amp; THAY THẾ)</span>
              </h3>
              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <table className="w-full text-xs text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200">
                      <th className="px-3 py-2.5 font-bold text-slate-800 w-12 text-center">STT</th>
                      <th className="px-3 py-2.5 font-bold text-slate-800">Mã thiết bị &amp; Tên tài sản hữu hình</th>
                      <th className="px-3 py-2.5 font-bold text-slate-800">Ngày mua sắm</th>
                      <th className="px-3 py-2.5 font-bold text-slate-800 text-center">Thời gian sử dụng</th>
                      <th className="px-3 py-2.5 font-bold text-slate-800">Cơ sở hiện tại</th>
                      <th className="px-3 py-2.5 font-bold text-slate-800 text-right">Nguyên giá</th>
                      <th className="px-3 py-2.5 font-bold text-slate-800">Đề xuất rà soát hành chính</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-150 text-slate-800">
                    {legacyAssets.map((asset, index) => {
                      const age = getAssetAge(asset.purchaseDate);
                      const campusName = getCampusName(asset.campusId);
                      let act = 'Rà soát bảo dưỡng định kỳ';
                      if (asset.status === 'broken') act = 'Thanh lý thanh khoản, đổi mới';
                      else if (asset.status === 'repairing') act = 'Chấm dứt sửa chữa, lên đời máy';
                      else if (asset.status === 'stored') act = 'Cấp phát tối giản bộ phận phụ';

                      return (
                        <tr key={asset.id}>
                          <td className="px-3 py-2 text-center text-slate-500">{index + 1}</td>
                          <td className="px-3 py-2">
                            <p className="font-bold text-slate-950">{asset.name}</p>
                            <p className="font-mono text-[9px] text-slate-500 mt-0.5">{asset.code}</p>
                          </td>
                          <td className="px-3 py-2 font-mono text-[11px]">{asset.purchaseDate}</td>
                          <td className="px-3 py-2 text-center font-bold text-amber-700">{age} năm</td>
                          <td className="px-3 py-2 font-medium">{campusName}</td>
                          <td className="px-3 py-2 text-right font-mono font-bold text-slate-900">{formatVND(asset.originalPrice)}</td>
                          <td className="px-3 py-2 text-[11px] text-slate-700 font-medium italic">{act}</td>
                        </tr>
                      );
                    })}
                    {legacyAssets.length === 0 && (
                      <tr>
                        <td colSpan={7} className="text-center py-4 text-slate-400 italic">Không có tài sản nào trong niên hạn quá 5 năm tuổi.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Legal / Signatures */}
            <div className="pt-8 grid grid-cols-2 text-center text-xs text-slate-900" style={{ pageBreakInside: 'avoid' }}>
              <div className="space-y-20">
                <p className="font-bold">NGƯỜI LẬP BIỂU BÁO CÁO</p>
                <div className="space-y-0.5">
                  <p className="font-bold underline">Đỗ Thanh Đông</p>
                  <p className="text-[10px] text-slate-500">Cán bộ kỹ thuật hệ thống</p>
                </div>
              </div>
              <div className="space-y-20">
                <p className="font-bold">ĐẠI DIỆN BAN GIÁM HIỆU DUYỆT</p>
                <div className="space-y-0.5">
                  <p className="font-bold text-slate-400">....................................................................</p>
                  <p className="text-[10px] text-slate-500">Chữ ký, họ tên và đóng dấu</p>
                </div>
              </div>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
