import React from 'react';
import { format } from 'date-fns';
import { formatCurrency } from '@/lib/utils';

interface Props {
  data: any; 
}

export const ReconciliationPrintTemplate = React.forwardRef<HTMLDivElement, Props>(({ data }, ref) => {
  if (!data || !data.info) return null;

  const { info, financials, history, periodName } = data;

  // --- 1. CHUẨN BỊ DỮ LIỆU CHI TIẾT (Giống Logic Excel/Word) ---
  const allItems = [
    // Lấy chi tiết sản phẩm từ history.products
    ...(history.products || []).map((p: any) => ({
      date: p.date,
      name: p.productName,
      unit: 'Cái', // Hoặc p.unit
      qty: p.quantity,
      price: p.price,
      amount: p.quantity * p.price, // Thành tiền
      payment: 0,
      note: p.orderCode || ''
    })),
    // Lấy lịch sử thanh toán
    ...(history.payments || []).map((pay: any) => ({
      date: pay.receiptDate || pay.paymentDate,
      name: `Thanh toán (${pay.receiptCode || pay.voucherCode})`,
      unit: '', qty: '', price: 0,
      amount: 0,
      payment: pay.amount,
      note: pay.notes || ''
    }))
  ].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  // Biến tính tổng
  let totalAmount = 0;
  let totalPayment = 0;

  return (
    <div ref={ref} className="hidden print:block font-serif text-sm text-gray-900 bg-white p-8 max-w-[210mm] mx-auto leading-snug">
      
      {/* --- 1. HEADER CÔNG TY (Màu sắc đồng bộ) --- */}
      <div className="flex gap-4 mb-6 border-b-2 border-gray-300 pb-4">
        {/* Logo */}
        <div className="w-24 h-24 flex-shrink-0 flex items-center justify-center">
             {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/logo/logo-nobackground.png" alt="Logo" className="w-full h-full object-contain" />
        </div>
        
        {/* Thông tin Text */}
        <div className="flex-1 text-center space-y-1">
            <h2 className="text-2xl font-bold uppercase" style={{ color: '#008000' }}> {/* Xanh lá đậm */}
                CÔNG TY CỔ PHẦN HÓA SINH NAM VIỆT
            </h2>
            <p className="font-semibold text-base" style={{ color: '#002060' }}> {/* Xanh dương đậm */}
                Quốc Lộ 30, ấp Đông Mỹ, xã Mỹ Thọ, tỉnh Đồng Tháp
            </p>
            <p className="font-bold text-base" style={{ color: '#C00000' }}> {/* Đỏ đậm */}
                088 635 7788 - 0868 759 588
            </p>
            <p className="text-sm" style={{ color: '#002060' }}>
                TK Lê Trung Thành: 9 75 76 77 88 - NH ACB CN Đồng Tháp
            </p>
            <p className="text-sm" style={{ color: '#002060' }}>
                TK Lê Trung Thành: 09 75 76 77 88 - NH SACOMBANK CN Đồng Tháp
            </p>
        </div>
      </div>

      {/* --- 2. TIÊU ĐỀ --- */}
      <div className="text-center mb-6">
        <h1 className="text-2xl font-bold uppercase mb-1" style={{ color: '#FF0000' }}> {/* Đỏ tươi */}
            ĐỐI CHIẾU CÔNG NỢ KHÁCH HÀNG
        </h1>
        <p className="italic text-gray-500 text-xs">
            Năm tài chính: {periodName}
        </p>
      </div>

      {/* --- 3. THÔNG TIN KHÁCH HÀNG --- */}
      <div className="mb-6 ml-2">
        <div className="grid grid-cols-[130px_1fr] gap-y-1.5">
            <div className="font-medium">Tên khách hàng:</div>
            <div className="font-bold text-lg uppercase" style={{ color: '#000000' }}>{info.name}</div>
            
            <div className="font-medium">Địa chỉ:</div>
            <div>{[info.address, info.district, info.province].filter(Boolean).join(', ')}</div>
            
            <div className="font-medium">Điện thoại:</div>
            <div>{info.phone}</div>
        </div>
      </div>

      {/* --- 4. BẢNG CHI TIẾT (Cấu trúc mới) --- */}
      <table className="w-full border-collapse border border-gray-400 text-xs mb-6">
        <thead>
            {/* Header nền Vàng, chữ Xanh đậm */}
            <tr className="uppercase font-bold text-center h-10" style={{ backgroundColor: '#FFFF00', color: '#002060' }}>
                <th className="border border-gray-400 w-8">STT</th>
                <th className="border border-gray-400 w-20">Ngày</th>
                <th className="border border-gray-400">Tên Sản Phẩm</th>
                <th className="border border-gray-400 w-10">ĐVT</th>
                <th className="border border-gray-400 w-10">SL</th>
                <th className="border border-gray-400 w-20">Giá</th>
                <th className="border border-gray-400 w-24">Thành tiền</th>
                <th className="border border-gray-400 w-24">Thanh toán</th>
                <th className="border border-gray-400 w-24">Ghi Chú</th>
            </tr>
        </thead>
        <tbody>
            {/* Dòng Nợ đầu kỳ */}
            <tr className="h-8">
                <td className="border border-gray-400 text-center">-</td>
                <td className="border border-gray-400 text-center text-gray-500 italic">01/01</td>
                <td className="border border-gray-400 px-2 font-bold italic text-center" style={{ color: '#FF0000' }}>Nợ Đầu Kỳ</td>
                <td className="border border-gray-400"></td>
                <td className="border border-gray-400"></td>
                <td className="border border-gray-400"></td>
                <td className="border border-gray-400 px-2 text-right font-medium">
                    {financials.opening > 0 ? formatCurrency(financials.opening) : '-'}
                </td>
                <td className="border border-gray-400 px-2 text-right font-medium">
                     {financials.opening < 0 ? formatCurrency(Math.abs(financials.opening)) : '-'}
                </td>
                <td className="border border-gray-400"></td>
            </tr>

            {/* Loop dữ liệu */}
            {allItems.length > 0 ? (
                allItems.map((item, index) => {
                    totalAmount += Number(item.amount);
                    totalPayment += Number(item.payment);
                    
                    return (
                        <tr key={index} className="h-8 hover:bg-gray-50">
                            <td className="border border-gray-400 text-center">{index + 1}</td>
                            <td className="border border-gray-400 text-center">
                                {format(new Date(item.date), 'dd/MM/yyyy')}
                            </td>
                            <td className="border border-gray-400 px-2 font-medium">
                                {item.name}
                            </td>
                            <td className="border border-gray-400 text-center">{item.unit}</td>
                            <td className="border border-gray-400 text-center">{item.qty}</td>
                            <td className="border border-gray-400 px-2 text-right">
                                {item.price ? formatCurrency(item.price) : ''}
                            </td>
                            <td className="border border-gray-400 px-2 text-right">
                                {item.amount > 0 ? formatCurrency(item.amount) : '-'}
                            </td>
                            <td className="border border-gray-400 px-2 text-right">
                                {item.payment > 0 ? formatCurrency(item.payment) : '-'}
                            </td>
                            <td className="border border-gray-400 px-1 text-center text-[10px] text-gray-500">
                                {item.note}
                            </td>
                        </tr>
                    );
                })
            ) : (
                <tr>
                    <td colSpan={9} className="border border-gray-400 py-8 text-center text-gray-400 italic">
                        Không có giao dịch phát sinh
                    </td>
                </tr>
            )}

            {/* Dòng Tổng */}
            <tr className="h-9 font-bold bg-gray-50">
                <td colSpan={6} className="border border-gray-400 text-center uppercase">Tổng</td>
                <td className="border border-gray-400 px-2 text-right">{formatCurrency(totalAmount)}</td>
                <td className="border border-gray-400 px-2 text-right">{formatCurrency(totalPayment)}</td>
                <td className="border border-gray-400"></td>
            </tr>

            {/* Dòng Tổng nợ trong kỳ */}
            <tr className="h-9">
                <td colSpan={6} className="border border-gray-400 text-center font-medium">Tổng nợ trong kỳ</td>
                <td colSpan={2} className="border border-gray-400 px-2 text-center font-bold">
                    {formatCurrency(totalAmount - totalPayment)}
                </td>
                <td className="border border-gray-400"></td>
            </tr>

            {/* Dòng Tổng nợ phải thu */}
            <tr className="h-10 text-base">
                <td colSpan={6} className="border border-gray-400 text-center font-bold" style={{ color: '#FF0000' }}>
                    Tổng nợ phải thu
                </td>
                <td colSpan={2} className="border border-gray-400 px-2 text-center font-bold text-lg" style={{ color: '#FF0000' }}>
                    {formatCurrency(financials.closing)}
                </td>
                <td className="border border-gray-400"></td>
            </tr>
        </tbody>
      </table>

      {/* --- 5. FOOTER (Ngày tháng & 3 Bên Ký) --- */}
      <div className="mt-4">
          <div className="flex justify-end mb-4 italic text-xs">
              <p>Ngày {format(new Date(), 'dd')} tháng {format(new Date(), 'MM')} năm {format(new Date(), 'yyyy')}</p>
          </div>

          <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                  <p className="font-bold uppercase text-sm mb-1">Khách hàng</p>
                  <p className="italic text-xs text-gray-500 mb-24">(Ký và ghi rõ họ tên)</p>
              </div>
              <div>
                  <p className="font-bold uppercase text-sm mb-1">Đại diện công ty</p>
                  <p className="italic text-xs text-gray-500 mb-24">(Ký và đóng dấu)</p>
              </div>
              <div>
                  <p className="font-bold uppercase text-sm mb-1">Người lập phiếu</p>
                  <p className="italic text-xs text-gray-500 mb-24">(Ký và ghi rõ họ tên)</p>
              </div>
          </div>
      </div>
    </div>
  );
});

ReconciliationPrintTemplate.displayName = 'ReconciliationPrintTemplate';