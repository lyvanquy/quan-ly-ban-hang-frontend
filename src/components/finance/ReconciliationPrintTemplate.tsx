import React from 'react';
import { format } from 'date-fns';
import { formatCurrency } from '@/lib/utils';

interface Props {
  data: any; // Sử dụng Type DebtDetailDTO chuẩn của bạn
}

export const ReconciliationPrintTemplate = React.forwardRef<HTMLDivElement, Props>(({ data }, ref) => {
  if (!data || !data.info) return null;

  const { info, financials, history, periodName } = data;

  // 1. GỘP DỮ LIỆU: Mua hàng & Thanh toán để hiển thị theo dòng thời gian
  const allTransactions = [
    ...(history.orders || []).map((item: any) => ({
      date: item.orderDate || item.date,
      code: item.orderCode || item.poCode,
      desc: item.notes || "Mua hàng / Dịch vụ",
      increase: Number(item.totalAmount || 0),
      decrease: 0,
      type: 'ORDER'
    })),
    ...(history.payments || []).map((item: any) => ({
      date: item.receiptDate || item.paymentDate,
      code: item.receiptCode || item.voucherCode,
      desc: item.notes || (item.amount > 0 ? "Thanh toán tiền hàng" : "Hoàn tiền"),
      increase: 0,
      decrease: Number(item.amount || 0),
      type: 'PAYMENT'
    }))
  ].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  // Tính số dư lũy kế (Running Balance) - Optional
  let runningBalance = financials.opening;

  return (
    <div ref={ref} className="hidden print:block font-serif text-sm text-gray-900 bg-white p-8 max-w-[210mm] mx-auto">
      
      {/* --- 1. HEADER CÔNG TY --- */}
      <div className="flex gap-4 mb-6 border-b-2 border-gray-800 pb-4">
        {/* Logo Công Ty (Thay bằng ảnh thật của bạn) */}
        <div className="w-24 h-24 flex-shrink-0">
             {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/logo/logo-nobackground.png" alt="Logo" className="w-full h-full object-contain" />
        </div>
        
        <div className="flex-1">
            <h2 className="text-xl font-bold text-blue-900 uppercase mb-1">CÔNG TY CỔ PHẦN HÓA SINH NAM VIỆT</h2>
            <p className="font-semibold">ĐỊA CHỈ:</p>
            <p>Ấp Phú Thọ C, Xã Phú Thọ, Tam Nông, Đồng Tháp</p>
            <div className="flex gap-8 mt-1">
                <p>MST: <span className="font-medium">123456789</span></p>
                <p>SĐT: <span className="font-medium">0988 490 951</span></p>
            </div>
            <p className="mt-1 italic text-xs text-gray-500">Website: hoasinhnamviet.com.vn</p>
        </div>
      </div>

      {/* --- 2. TIÊU ĐỀ & THÔNG TIN KHÁCH --- */}
      <div className="text-center mb-8">
        <h1 className="text-2xl font-bold text-gray-900 uppercase">BIÊN BẢN ĐỐI CHIẾU CÔNG NỢ</h1>
        <p className="text-base font-semibold mt-1 text-gray-700">
            Năm tài chính: {periodName}
        </p>
        <p className="italic text-gray-500 text-xs mt-1">
            (Tính đến ngày {format(new Date(), "dd/MM/yyyy")})
        </p>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-x-8 gap-y-2 text-sm">
        <div className="col-span-2">
            <span className="font-bold min-w-[120px] inline-block">Khách hàng:</span>
            <span className="uppercase font-semibold text-lg">{info.name}</span>
        </div>
        <div>
            <span className="font-bold min-w-[120px] inline-block">Mã khách hàng:</span>
            <span>{info.code}</span>
        </div>
        <div>
            <span className="font-bold min-w-[120px] inline-block">Điện thoại:</span>
            <span>{info.phone}</span>
        </div>
        <div className="col-span-2">
            <span className="font-bold min-w-[120px] inline-block">Địa chỉ:</span>
            <span>
                {info.address} 
                {info.district && `, ${info.district}`}
                {info.province && `, ${info.province}`}
            </span>
        </div>
      </div>

      {/* --- 3. BẢNG TỔNG HỢP (SUMMARY) --- */}
      <div className="mb-8 border border-gray-300 rounded-sm overflow-hidden">
          <table className="w-full">
              <thead className="bg-gray-100 text-gray-700 font-bold border-b border-gray-300">
                  <tr>
                      <th className="py-2 px-4 text-center border-r">Nợ đầu kỳ</th>
                      <th className="py-2 px-4 text-center border-r">Phát sinh tăng (+)</th>
                      <th className="py-2 px-4 text-center border-r">Phát sinh giảm (-)</th>
                      <th className="py-2 px-4 text-center bg-gray-200">Dư nợ cuối kỳ (=)</th>
                  </tr>
              </thead>
              <tbody>
                  <tr className="text-base">
                      <td className="py-3 px-4 text-right font-medium border-r">{formatCurrency(financials.opening)}</td>
                      <td className="py-3 px-4 text-right border-r">{formatCurrency(financials.increase)}</td>
                      <td className="py-3 px-4 text-right border-r">
                          {formatCurrency(financials.payment + financials.return + financials.adjustment)}
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-lg bg-gray-50">
                          {formatCurrency(financials.closing)}
                      </td>
                  </tr>
              </tbody>
          </table>
      </div>

      {/* --- 4. BẢNG CHI TIẾT (DETAILED TRANSACTIONS) --- */}
      <h3 className="font-bold text-gray-800 mb-2 border-b border-gray-200 inline-block">CHI TIẾT GIAO DỊCH</h3>
      <table className="w-full border-collapse border border-gray-300 text-xs mb-8">
        <thead>
            <tr className="bg-blue-50 text-blue-900 font-bold uppercase">
                <th className="border border-gray-300 py-2 px-2 w-10 text-center">STT</th>
                <th className="border border-gray-300 py-2 px-2 w-24">Ngày</th>
                <th className="border border-gray-300 py-2 px-2 w-32">Số chứng từ</th>
                <th className="border border-gray-300 py-2 px-2">Diễn giải</th>
                <th className="border border-gray-300 py-2 px-2 w-28 text-right">Ghi nợ (Mua)</th>
                <th className="border border-gray-300 py-2 px-2 w-28 text-right">Ghi có (Trả)</th>
                <th className="border border-gray-300 py-2 px-2 w-32 text-right">Lũy kế</th>
            </tr>
        </thead>
        <tbody>
            {/* Dòng số dư đầu kỳ */}
            <tr className="bg-gray-50 font-medium">
                <td className="border border-gray-300 py-2 px-2 text-center">-</td>
                <td className="border border-gray-300 py-2 px-2 text-center">01/01/{periodName}</td>
                <td className="border border-gray-300 py-2 px-2 text-center">---</td>
                <td className="border border-gray-300 py-2 px-2">Số dư đầu kỳ</td>
                <td className="border border-gray-300 py-2 px-2 text-right">
                    {financials.opening > 0 ? formatCurrency(financials.opening) : '-'}
                </td>
                <td className="border border-gray-300 py-2 px-2 text-right">
                     {financials.opening < 0 ? formatCurrency(Math.abs(financials.opening)) : '-'}
                </td>
                <td className="border border-gray-300 py-2 px-2 text-right font-bold">
                    {formatCurrency(financials.opening)}
                </td>
            </tr>

            {/* Danh sách giao dịch */}
            {allTransactions.length > 0 ? (
                allTransactions.map((item, index) => {
                    // Cộng dồn lũy kế
                    runningBalance += (item.increase - item.decrease);
                    
                    return (
                        <tr key={index} className="hover:bg-gray-50">
                            <td className="border border-gray-300 py-2 px-2 text-center">{index + 1}</td>
                            <td className="border border-gray-300 py-2 px-2 text-center">
                                {format(new Date(item.date), 'dd/MM/yyyy')}
                            </td>
                            <td className="border border-gray-300 py-2 px-2 font-medium">{item.code}</td>
                            <td className="border border-gray-300 py-2 px-2">{item.desc}</td>
                            <td className="border border-gray-300 py-2 px-2 text-right">
                                {item.increase > 0 ? formatCurrency(item.increase) : '-'}
                            </td>
                            <td className="border border-gray-300 py-2 px-2 text-right">
                                {item.decrease > 0 ? formatCurrency(item.decrease) : '-'}
                            </td>
                            <td className="border border-gray-300 py-2 px-2 text-right text-gray-600">
                                {formatCurrency(runningBalance)}
                            </td>
                        </tr>
                    );
                })
            ) : (
                <tr>
                    <td colSpan={7} className="border border-gray-300 py-8 text-center text-gray-400 italic">
                        Không có giao dịch phát sinh trong kỳ này
                    </td>
                </tr>
            )}

            {/* Dòng tổng cộng */}
            <tr className="bg-gray-100 font-bold text-gray-900">
                <td colSpan={4} className="border border-gray-300 py-2 px-4 text-center uppercase">Tổng cộng phát sinh</td>
                <td className="border border-gray-300 py-2 px-2 text-right">{formatCurrency(financials.increase)}</td>
                <td className="border border-gray-300 py-2 px-2 text-right">
                    {formatCurrency(financials.payment + financials.return + financials.adjustment)}
                </td>
                <td className="border border-gray-300 py-2 px-2 text-right text-blue-700 text-sm">
                    {formatCurrency(financials.closing)}
                </td>
            </tr>
        </tbody>
      </table>

      {/* --- 5. CHỮ KÝ --- */}
      <div className="grid grid-cols-2 gap-12 mt-12 mb-12 page-break-inside-avoid">
          <div className="text-center">
              <p className="font-bold uppercase mb-1">Đại diện khách hàng</p>
              <p className="italic text-xs mb-16">(Ký và ghi rõ họ tên)</p>
              <p className="font-bold">{info.name}</p>
          </div>
          <div className="text-center">
              <p className="italic text-xs mb-1">Ngày ..... tháng ..... năm 20...</p>
              <p className="font-bold uppercase mb-1">Đại diện công ty</p>
              <p className="italic text-xs mb-16">(Ký và đóng dấu)</p>
              <p className="font-bold uppercase">Giám Đốc</p>
          </div>
      </div>

      <div className="text-center text-xs text-gray-400 mt-8 pt-4 border-t border-gray-100">
          In từ hệ thống Quản lý ERP Nam Việt lúc {format(new Date(), "HH:mm dd/MM/yyyy")}
      </div>
    </div>
  );
});

ReconciliationPrintTemplate.displayName = 'ReconciliationPrintTemplate';