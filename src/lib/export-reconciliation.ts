// src/lib/export-reconciliation.ts

import { saveAs } from 'file-saver';
import * as ExcelJS from 'exceljs';
import { 
    Document, Packer, Paragraph, Table, TableCell, TableRow, TextRun, AlignmentType, WidthType, BorderStyle 
} from 'docx';
import { format } from 'date-fns';

// Helper format tiền tệ cho Word (Excel dùng numFmt riêng)
const fmtMoney = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
};

// ============================================================================
// 1. XUẤT EXCEL (.xlsx) - PHIÊN BẢN NÂNG CẤP (Dùng ExcelJS)
// ============================================================================

export const exportToExcel = async (data: any, fileName: string) => {
    if (!data) return;
    const { info, financials, history } = data;

    // Chuẩn bị dữ liệu chi tiết
    const allItems = [
        ...(history.products || []).map((p: any) => ({
            date: p.date,
            name: p.productName,
            unit: 'Cái', // Hoặc p.unit
            qty: p.quantity,
            price: p.price,
            amount: p.quantity * p.price, // Thành tiền
            payment: 0,
            note: ''
        })),
        ...(history.payments || []).map((pay: any) => ({
            date: pay.receiptDate || pay.paymentDate,
            name: `Thanh toán (${pay.receiptCode || pay.voucherCode})`,
            unit: '', qty: '', price: '',
            amount: 0,
            payment: pay.amount,
            note: pay.notes || ''
        }))
    ].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('DoiChieuCongNo');

    sheet.columns = [
        { key: 'A', width: 12 }, // Ngày
        { key: 'B', width: 40 }, // Tên SP
        { key: 'C', width: 8 },  // ĐVT
        { key: 'D', width: 8 },  // SL
        { key: 'E', width: 12 }, // Giá
        { key: 'F', width: 15 }, // Thành tiền
        { key: 'G', width: 15 }, // Thanh toán
        { key: 'H', width: 20 }, // Ghi chú
    ];

    // --- HEADER CÔNG TY (Màu mè chuẩn mẫu) ---
    const row1 = sheet.addRow(['CÔNG TY CỔ PHẦN HÓA SINH NAM VIỆT']);
    sheet.mergeCells('A1:H1');
    row1.getCell(1).font = { name: 'Times New Roman', size: 16, bold: true, color: { argb: 'FFFF0000' } }; // Đỏ
    row1.getCell(1).alignment = { horizontal: 'center', vertical: 'middle' };

    const row2 = sheet.addRow(['Quốc Lộ 30, ấp Đông Mỹ, xã Mỹ Thọ, tỉnh Đồng Tháp']);
    sheet.mergeCells('A2:H2');
    row2.getCell(1).font = { name: 'Times New Roman', size: 11, color: { argb: 'FF00B050' } }; // Xanh lá
    row2.getCell(1).alignment = { horizontal: 'center' };

    const row3 = sheet.addRow(['088 635 7788 - 0868 759 588']);
    sheet.mergeCells('A3:H3');
    row3.getCell(1).font = { name: 'Times New Roman', size: 11, color: { argb: 'FF00B050' } };
    row3.getCell(1).alignment = { horizontal: 'center' };

    sheet.addRow([]);

    // --- TIÊU ĐỀ ---
    const titleRow = sheet.addRow(['ĐỐI CHIẾU CÔNG NỢ KHÁCH HÀNG']);
    sheet.mergeCells(`A${titleRow.number}:H${titleRow.number}`);
    titleRow.getCell(1).font = { name: 'Times New Roman', size: 14, bold: true, color: { argb: 'FFFF0000' } };
    titleRow.getCell(1).alignment = { horizontal: 'center' };

    sheet.addRow([]);

    // --- INFO KHÁCH ---
    const addInfo = (label: string, value: string) => {
        const r = sheet.addRow([label, value]);
        r.getCell(1).font = { name: 'Times New Roman', size: 11 };
        r.getCell(2).font = { name: 'Times New Roman', size: 11, bold: true };
        sheet.mergeCells(`B${r.number}:H${r.number}`);
    };
    addInfo('Tên khách hàng:', info.name);
    addInfo('Địa chỉ:', info.address || '');
    addInfo('Điện thoại:', info.phone || '');

    sheet.addRow([]);

    // --- BẢNG ---
    const borderStyle: Partial<ExcelJS.Borders> = {
        top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' }
    };

    const header = sheet.addRow(['Ngày', 'Tên Sản Phẩm', 'ĐVT', 'SL', 'Giá', 'Thành tiền', 'Thanh toán', 'Ghi Chú']);
    header.eachCell((cell) => {
        cell.font = { name: 'Times New Roman', size: 11, bold: true, color: { argb: 'FF002060' } }; // Xanh dương đậm
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFDAE3F3' } }; // Nền xanh nhạt
        cell.alignment = { horizontal: 'center' };
        cell.border = borderStyle;
    });

    // Nợ đầu kỳ
    const opening = sheet.addRow(['', 'Nợ Đầu Kỳ', '', '', '', financials.opening > 0 ? financials.opening : '', financials.opening < 0 ? Math.abs(financials.opening) : '', '']);
    opening.font = { name: 'Times New Roman', size: 11, italic: true, color: { argb: 'FFFF0000' } };
    opening.getCell(2).alignment = { horizontal: 'center' };
    opening.eachCell(cell => cell.border = borderStyle);
    [6, 7].forEach(c => opening.getCell(c).numFmt = '#,##0');

    // Dữ liệu
    let sumAmount = 0;
    let sumPayment = 0;

    allItems.forEach(item => {
        sumAmount += Number(item.amount);
        sumPayment += Number(item.payment);
        const r = sheet.addRow([
            format(new Date(item.date), 'dd/MM/yyyy'),
            item.name, item.unit, item.qty, item.price,
            item.amount || '', item.payment || '', item.note
        ]);
        r.font = { name: 'Times New Roman', size: 11 };
        r.eachCell(cell => cell.border = borderStyle);
        [4, 5, 6, 7].forEach(c => r.getCell(c).numFmt = '#,##0');
        r.getCell(1).alignment = { horizontal: 'center' };
        r.getCell(3).alignment = { horizontal: 'center' };
        r.getCell(4).alignment = { horizontal: 'center' };
    });

    // Tổng
    const total = sheet.addRow(['', 'Tổng', '', '', '', sumAmount, sumPayment, '']);
    total.font = { name: 'Times New Roman', size: 11, bold: true };
    total.getCell(2).alignment = { horizontal: 'center' };
    total.eachCell(cell => cell.border = borderStyle);
    [6, 7].forEach(c => total.getCell(c).numFmt = '#,##0');

    // Các dòng tổng kết
    const addSummaryRow = (label: string, val: number, isFinal = false) => {
        const r = sheet.addRow(['', label, '', '', '', '', val, '']);
        sheet.mergeCells(`B${r.number}:F${r.number}`); // Merge label
        sheet.mergeCells(`G${r.number}:H${r.number}`); // Merge value
        r.getCell(2).alignment = { horizontal: 'left' }; // Căn trái label
        
        // **Quan trọng:** Canh giữa ô G (ô chứa giá trị sau khi merge G:H)
        r.getCell(7).alignment = { horizontal: 'center' }; 
        
        r.getCell(7).numFmt = '#,##0';
        r.font = { name: 'Times New Roman', size: 11 };
        r.eachCell(cell => cell.border = borderStyle);

        if (isFinal) {
            r.font = { name: 'Times New Roman', size: 11, bold: true, color: { argb: 'FFFF0000' } };
        }
    };

    addSummaryRow('Tổng nợ trong kỳ', sumAmount - sumPayment);
    addSummaryRow('Tổng nợ phải thu', financials.closing, true);

    const buffer = await workbook.xlsx.writeBuffer();
    const dataBlob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    saveAs(dataBlob, `${fileName}.xlsx`);
};

// ============================================================================
// 2. XUẤT WORD (.docx) - (Giữ nguyên code đã sửa ở bước trước)
// ============================================================================
export const exportToWord = async (data: any, fileName: string) => {
    if (!data) return;
    const { info, financials, history, periodName } = data;

    const transactions = [
        ...(history.orders || []).map((i: any) => ({ date: i.orderDate || i.date, code: i.orderCode || i.poCode, desc: i.notes || "Mua hàng", inc: Number(i.totalAmount || 0), dec: 0 })),
        ...(history.payments || []).map((i: any) => ({ date: i.receiptDate || i.paymentDate, code: i.receiptCode || i.voucherCode, desc: i.notes || "Thanh toán", inc: 0, dec: Number(i.amount || 0) }))
    ].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    let runningBalance = Number(financials.opening);

    const tableRows = transactions.map((item, index) => {
        runningBalance += (item.inc - item.dec);
        return new TableRow({
            children: [
                new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: (index + 1).toString() })], alignment: AlignmentType.CENTER })] }),
                new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: format(new Date(item.date), 'dd/MM/yyyy') })] })] }),
                new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: item.code })] })] }),
                new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: item.desc })] })] }),
                new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: item.inc > 0 ? fmtMoney(item.inc) : "-" })], alignment: AlignmentType.RIGHT })] }),
                new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: item.dec > 0 ? fmtMoney(item.dec) : "-" })], alignment: AlignmentType.RIGHT })] }),
                new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: fmtMoney(runningBalance) })], alignment: AlignmentType.RIGHT })] }),
            ],
        });
    });

    const doc = new Document({
        sections: [{
            properties: {},
            children: [
                // HEADER
                new Paragraph({ 
                    children: [new TextRun({ text: "CÔNG TY CỔ PHẦN HÓA SINH NAM VIỆT", bold: true, size: 28 })], // size 28 = 14pt
                    alignment: AlignmentType.CENTER 
                }),
                new Paragraph({ 
                    children: [new TextRun({ text: "BIÊN BẢN ĐỐI CHIẾU CÔNG NỢ", bold: true, size: 32 })], // size 32 = 16pt
                    alignment: AlignmentType.CENTER, 
                    spacing: { before: 200, after: 100 } 
                }),
                new Paragraph({ 
                    children: [new TextRun({ text: `Năm tài chính: ${periodName}`, italics: true })], 
                    alignment: AlignmentType.CENTER, 
                    spacing: { after: 300 } 
                }),

                // INFO KHÁCH HÀNG
                new Paragraph({ 
                    children: [
                        new TextRun({ text: "Khách hàng: ", bold: true }),
                        new TextRun({ text: info.name.toUpperCase(), bold: true })
                    ]
                }),
                new Paragraph({ 
                    children: [new TextRun({ text: `Mã KH: ${info.code} - SĐT: ${info.phone}` })] 
                }),
                new Paragraph({ 
                    children: [new TextRun({ text: `Địa chỉ: ${info.address || ''} ${info.district || ''} ${info.province || ''}` })], 
                    spacing: { after: 200 } 
                }),

                // BẢNG TỔNG HỢP
                new Paragraph({ 
                    children: [new TextRun({ text: "1. TỔNG HỢP SỐ LIỆU:", bold: true, underline: {} })], 
                    spacing: { after: 100 } 
                }),
                new Paragraph({ children: [new TextRun({ text: `• Nợ đầu kỳ: ${fmtMoney(financials.opening)}` })] }),
                new Paragraph({ children: [new TextRun({ text: `• Phát sinh tăng: ${fmtMoney(financials.increase)}` })] }),
                new Paragraph({ children: [new TextRun({ text: `• Phát sinh giảm (Thanh toán/Trả hàng): ${fmtMoney(financials.payment + financials.return + financials.adjustment)}` })] }),
                new Paragraph({ 
                    children: [
                        new TextRun({ text: "• DƯ NỢ CUỐI KỲ: ", bold: true }),
                        new TextRun({ text: fmtMoney(financials.closing), bold: true, color: "FF0000" })
                    ], 
                    spacing: { after: 300 } 
                }),

                // BẢNG CHI TIẾT
                new Paragraph({ 
                    children: [new TextRun({ text: "2. CHI TIẾT GIAO DỊCH:", bold: true, underline: {} })], 
                    spacing: { after: 100 } 
                }),
                new Table({
                    width: { size: 100, type: WidthType.PERCENTAGE },
                    rows: [
                        // Header Row
                        new TableRow({
                            children: [
                                "STT", "Ngày", "Số CT", "Diễn giải", "Ghi Nợ", "Ghi Có", "Lũy Kế"
                            ].map(text => new TableCell({
                                children: [new Paragraph({ 
                                    children: [new TextRun({ text, bold: true })], 
                                    alignment: AlignmentType.CENTER 
                                })],
                                shading: { fill: "EEEEEE" }
                            }))
                        }),
                        // Số dư đầu kỳ Row
                        new TableRow({
                            children: [
                                new TableCell({ children: [new Paragraph("-")] }),
                                new TableCell({ children: [new Paragraph(`01/01/${periodName}`)] }),
                                new TableCell({ children: [new Paragraph("---")] }),
                                new TableCell({ children: [new Paragraph("Số dư đầu kỳ")] }),
                                new TableCell({ children: [new Paragraph({ children: [new TextRun(financials.opening > 0 ? fmtMoney(financials.opening) : "-")], alignment: AlignmentType.RIGHT })] }),
                                new TableCell({ children: [new Paragraph({ children: [new TextRun(financials.opening < 0 ? fmtMoney(Math.abs(financials.opening)) : "-")], alignment: AlignmentType.RIGHT })] }),
                                new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: fmtMoney(financials.opening), bold: true })], alignment: AlignmentType.RIGHT })] }),
                            ]
                        }),
                        ...tableRows
                    ],
                }),

                // CHỮ KÝ
                new Paragraph({ text: "", spacing: { before: 400 } }),
                new Table({
                    width: { size: 100, type: WidthType.PERCENTAGE },
                    borders: { top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE }, left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE }, insideVertical: { style: BorderStyle.NONE }, insideHorizontal: { style: BorderStyle.NONE } },
                    rows: [
                        new TableRow({
                            children: [
                                new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "ĐẠI DIỆN KHÁCH HÀNG", bold: true })], alignment: AlignmentType.CENTER })] }),
                                new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "ĐẠI DIỆN CÔNG TY", bold: true })], alignment: AlignmentType.CENTER })] }),
                            ]
                        }),
                        new TableRow({
                            children: [
                                new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "(Ký, ghi rõ họ tên)", italics: true })], alignment: AlignmentType.CENTER })] }),
                                new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "(Ký, đóng dấu)", italics: true })], alignment: AlignmentType.CENTER })] }),
                            ]
                        })
                    ]
                })
            ],
        }],
    });

    const blob = await Packer.toBlob(doc);
    saveAs(blob, `${fileName}.docx`);
};