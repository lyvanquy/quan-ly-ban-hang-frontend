"use client";

<<<<<<< HEAD
import React, { useEffect, useState, useMemo } from "react";
import {
    Plus, Filter, RefreshCcw, DollarSign, Calendar, Layers,
    Activity, ShieldAlert, AlertTriangle, MapPin, Users, UserCog,
    Search, XCircle, ArrowUpRight, ArrowDownLeft, Info, Scale // ✅ Import thêm Scale (cân) cho Điều chỉnh
} from "lucide-react";

// Import Hooks
import {
    useDebtReconciliations,
    useSyncSnapBatch,
    useSyncFullBatch,
    useDebtEmployees,
    // useDebtProvinces // Tạm bỏ nếu dùng Input text cho linh hoạt
=======
import React, { useEffect, useState } from "react";
import { 
  Plus, Filter, RefreshCcw, DollarSign, Calendar, Layers, 
  Activity, ShieldAlert, AlertTriangle, MapPin, Users, UserCog,
  Search, XCircle, ArrowUpRight, ArrowDownLeft, Scale, Info
} from "lucide-react";

// Import Hooks & Store
import {
  useDebtReconciliations,
  useSyncSnapBatch, 
  useSyncFullBatch,
  useDebtEmployees,
  useDebtProvinces
>>>>>>> ee2b696 (fix nâng cấp đối chiếu công nợ)
} from "@/hooks/api/useDebtReconciliation";
import { useDebounce } from "@/hooks/useDebounce";

// Import Components
import Button from "@/components/ui/button/Button";
import { Modal } from "@/components/ui/modal";
import DebtReconciliationTable from "@/components/finance/ReconciliationTable";
import DebtReconciliationModals from "@/components/finance/ReconciliationModals";
<<<<<<< HEAD
import IntegrityWidget from "@/components/finance/IntegrityWidget";
import { formatCurrency } from "@/lib/utils";

// Types
import type { DebtListItem, DebtSummary, DebtReconciliationParams } from "@/types/debt-reconciliation.types";

export default function DebtReconciliationPage() {
    const isAdmin = true;

    // --- 1. LOCAL STATE ---
    const [searchTerm, setSearchTerm] = useState("");
    const [provinceTerm, setProvinceTerm] = useState(""); // ✅ State riêng cho tỉnh
    
    // Debounce cả 2 trường search text
    const debouncedSearch = useDebounce(searchTerm, 500); 
    const debouncedProvince = useDebounce(provinceTerm, 500);

    const [filters, setFilters] = useState<DebtReconciliationParams>({
        page: 1,
        limit: 20,
        year: new Date().getFullYear(),
        type: undefined,
        status: undefined,
        assignedUserId: undefined,
        province: undefined
    });

    const [isMaintenanceModalOpen, setMaintenanceModalOpen] = useState(false);
    const [countdown, setCountdown] = useState(10);
    const [isCreateModalOpen, setCreateModalOpen] = useState(false);

    // --- 2. DATA FETCHING ---
    const queryParams = useMemo(() => ({
        ...filters,
        search: debouncedSearch,
        province: debouncedProvince // ✅ Truyền province đã debounce vào query
    }), [filters, debouncedSearch, debouncedProvince]);

    const { data: apiResponse, isLoading: isLoadingList, refetch } = useDebtReconciliations(queryParams);
    const { data: employees } = useDebtEmployees();
    
    const { mutate: syncSnapBatch, isPending: isSnapping } = useSyncSnapBatch();
    const { mutate: syncFullBatch, isPending: isFulling } = useSyncFullBatch();
    const isBatchProcessing = isSnapping || isFulling;

    // --- 3. LOGIC XỬ LÝ DỮ LIỆU HIỂN THỊ ---
    const rawData = apiResponse as any; 
    const tableData: DebtListItem[] = Array.isArray(rawData) ? rawData : (Array.isArray(rawData?.data) ? rawData.data : []);
    
    // ✅ Ưu tiên lấy Summary từ Server (đã tách riêng, không bị ảnh hưởng bởi filter search)
    const backendSummary = rawData?.meta?.summary as DebtSummary | undefined;

    // Fallback: Tính Client-side (chỉ khi server chưa trả về)
    const pageSummary: DebtSummary = useMemo(() => tableData.reduce((acc, item) => ({
        opening: acc.opening + Number(item.openingBalance || 0),
        increase: acc.increase + Number(item.increasingAmount || 0),
        returnAmount: (acc.returnAmount || 0) + Number(item.returnAmount || 0), 
        adjustmentAmount: (acc.adjustmentAmount || 0) + Number(item.adjustmentAmount || 0),
        payment: acc.payment + Number(item.decreasingAmount || 0),
        closing: acc.closing + Number(item.closingBalance || 0),
    }), { opening: 0, increase: 0, returnAmount: 0, adjustmentAmount: 0, payment: 0, closing: 0 }), [tableData]);

    const finalSummary = backendSummary || pageSummary;
    const summaryInfoText = backendSummary ? "Thống kê: Toàn hệ thống (Cố định)" : "Thống kê: Trang hiện tại";
    const currentViewYear = filters.year || new Date().getFullYear();

    // --- 4. HANDLERS ---
    const handleResetFilters = () => {
        setSearchTerm("");
        setProvinceTerm("");
        setFilters({
            page: 1,
            limit: 20,
            year: new Date().getFullYear(),
            type: undefined,
            status: undefined,
            assignedUserId: undefined,
            province: undefined
        });
    };

    const updateFilter = (key: keyof DebtReconciliationParams, value: any) => {
        setFilters(prev => ({ ...prev, [key]: value, page: 1 }));
    };

    useEffect(() => {
        let timer: NodeJS.Timeout;
        if (isMaintenanceModalOpen && countdown > 0) {
            timer = setInterval(() => setCountdown((prev) => prev - 1), 1000);
        }
        return () => clearInterval(timer);
    }, [isMaintenanceModalOpen, countdown]);

    const handleOpenMaintenance = () => { setCountdown(10); setMaintenanceModalOpen(true); };
    const handleConfirmMaintenance = () => { syncFullBatch({ year: currentViewYear }); setMaintenanceModalOpen(false); };
    const handleDailySync = () => { if (confirm(`Chốt sổ nhanh cho danh sách hiện tại?`)) syncSnapBatch({ year: currentViewYear }); };

    return (
        <div className="space-y-6 p-6 max-w-[1600px] mx-auto bg-gray-50/50 min-h-screen">
            {/* HEADER */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-gray-900 flex items-center gap-2">
                        Tổng hợp công nợ <span className="text-blue-600 px-2 py-0.5 bg-blue-50 rounded text-lg border border-blue-100">Master View</span>
                    </h1>
                    <p className="text-sm text-gray-500 mt-1">Quản lý và đối soát công nợ toàn hệ thống.</p>
                </div>
                <div className="flex flex-wrap gap-2">
                    {isAdmin && (
                        <Button variant="danger" onClick={handleOpenMaintenance} isLoading={isFulling} disabled={isBatchProcessing} className="gap-2 shadow-sm opacity-90 hover:opacity-100">
                            <ShieldAlert className="h-4 w-4" /> Tính lại toàn bộ công nợ
                        </Button>
                    )}
                    <Button variant="outline" onClick={handleDailySync} isLoading={isSnapping} disabled={isBatchProcessing} className="bg-white text-indigo-600 border-indigo-200 hover:bg-indigo-50 gap-2">
                        <Layers className="h-4 w-4" /> Tính lại công nợ kỳ
                    </Button>
                    <Button onClick={() => setCreateModalOpen(true)} className="gap-2 bg-blue-600 hover:bg-blue-700 text-white shadow-md">
                        <Plus className="h-4 w-4" /> Tạo mới/Cập nhật
                    </Button>
                </div>
            </div>

            <IntegrityWidget year={currentViewYear} />

            {/* FINANCIAL STRIP */}
            <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2 text-xs text-gray-500 ml-1 italic">
                    <Info className="h-3.5 w-3.5" />
                    <span>{summaryInfoText}</span>
                </div>
                
                {/* ✅ UPDATE: Grid hiển thị thêm cột mới */}
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                    <SummaryCard label="Nợ đầu kỳ" value={finalSummary.opening} icon={Activity} color="text-gray-600" bg="bg-white" />
                    <SummaryCard label="Tổng mua (+)" value={finalSummary.increase} icon={ArrowUpRight} color="text-blue-600" bg="bg-white" />
                    
                    {/* ✅ Thẻ Trả hàng */}
                    <SummaryCard label="Tổng trả hàng (-)" value={finalSummary.returnAmount} icon={ArrowDownLeft} color="text-indigo-600" bg="bg-white" />
                    
                    {/* ✅ Thẻ Điều chỉnh */}
                    <SummaryCard label="Điều chỉnh" value={finalSummary.adjustmentAmount} icon={Scale} color="text-purple-600" bg="bg-white" />
                    
                    <SummaryCard label="Tổng thanh toán (-)" value={finalSummary.payment} icon={DollarSign} color="text-green-600" bg="bg-white" />
                    
                    <div className="col-span-2 md:col-span-1 lg:col-span-1 rounded-xl border border-red-200 bg-red-50 p-4 shadow-sm flex flex-col justify-center">
                        <div className="flex items-center gap-2 text-xs font-bold uppercase text-red-600 mb-1">
                            <AlertTriangle className="h-4 w-4" /> Nợ phải thu
                        </div>
                        <div className="text-xl font-extrabold text-red-700 tracking-tight">
                            {formatCurrency(finalSummary.closing)}
                        </div>
                    </div>
                </div>
            </div>

            {/* FILTER BAR */}
            <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm space-y-4">
                <div className="flex flex-col md:flex-row gap-4">
                    <div className="w-full md:w-[180px] relative group">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Calendar className="h-4 w-4 text-gray-400 group-focus-within:text-blue-500" />
                        </div>
                        <input
                            type="number"
                            className="block w-full pl-10 pr-8 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm font-medium focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder="Năm"
                            value={filters.year || ""}
                            onChange={(e) => updateFilter('year', e.target.value ? Number(e.target.value) : undefined)}
                        />
                        {filters.year && (
                            <button onClick={() => updateFilter('year', undefined)} className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-red-500">
                                <XCircle className="h-4 w-4" />
                            </button>
                        )}
                    </div>

                    <div className="flex-1 relative group">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Search className="h-4 w-4 text-gray-400 group-focus-within:text-blue-500" />
                        </div>
                        <input
                            type="text"
                            className="block w-full pl-10 pr-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder="Tìm kiếm theo Mã, Tên, SĐT..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>

                    <div className="flex gap-2">
                        <Button variant="outline" onClick={() => refetch()} title="Tải lại" className="px-3">
                            <RefreshCcw className="h-4 w-4 text-gray-600" />
                        </Button>
                        <Button variant="outline" onClick={handleResetFilters} className="border-dashed text-gray-500 hover:text-red-600 hover:border-red-200 px-4">
                            <Filter className="h-4 w-4 mr-2" /> Xóa lọc
                        </Button>
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2 border-t border-gray-100">
                    <div className="relative">
                        <Users className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                        <select
                            className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-gray-200 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 appearance-none"
                            value={filters.type || ""}
                            onChange={(e) => updateFilter('type', e.target.value || undefined)}
                        >
                            <option value="">👤 Tất cả đối tượng</option>
                            <option value="customer">Khách hàng</option>
                            <option value="supplier">Nhà cung cấp</option>
                        </select>
                    </div>

                    <div className="relative">
                        <UserCog className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                        <select
                            className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-gray-200 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 appearance-none"
                            value={filters.assignedUserId || ""}
                            onChange={(e) => updateFilter('assignedUserId', e.target.value ? Number(e.target.value) : undefined)}
                        >
                            <option value="">👮 Phụ trách: Tất cả</option>
                            {employees?.map((emp: any) => (
                                <option key={emp.id} value={emp.id}>{emp.fullName}</option>
                            ))}
                        </select>
                    </div>

                    {/* ✅ Lọc Tỉnh/Thành bằng Input Text (Tìm kiếm gần đúng) */}
                    <div className="relative">
                        <MapPin className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="📍 Nhập Tỉnh/Thành..."
                            className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-gray-200 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                            value={provinceTerm}
                            onChange={(e) => setProvinceTerm(e.target.value)}
                        />
                    </div>

                    <div className="relative">
                        <div className="absolute left-3 top-2.5 h-2 w-2 rounded-full bg-gray-400" />
                        <select
                            className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-gray-200 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 appearance-none"
                            value={filters.status || ""}
                            onChange={(e) => updateFilter('status', e.target.value || undefined)}
                        >
                            <option value="">Tất cả trạng thái</option>
                            <option value="unpaid">🔴 Đang nợ</option>
                            <option value="paid">🟢 Đã trả hết</option>
                        </select>
                    </div>
                </div>
            </div>

            <DebtReconciliationTable data={tableData} isLoading={isLoadingList} />
            
            <DebtReconciliationModals 
                isCreateOpen={isCreateModalOpen} 
                closeCreate={() => setCreateModalOpen(false)} 
            />

            <Modal isOpen={isMaintenanceModalOpen} onClose={() => setMaintenanceModalOpen(false)} className="max-w-md p-0 rounded-xl" showCloseButton={true}>
                <div className="bg-red-50 p-6 flex flex-col items-center text-center border-b border-red-100">
                    <h3 className="text-lg font-bold text-red-900">Cảnh báo bảo trì!</h3>
                    <p className="text-sm text-red-700 mt-2">Hệ thống sẽ tính toán lại toàn bộ lịch sử giao dịch từ đầu đến nay.</p>
                </div>
                <div className="p-6 space-y-4">
                    <Button onClick={handleConfirmMaintenance} disabled={countdown > 0} className="w-full bg-red-600 hover:bg-red-700 text-white">
                        {countdown > 0 ? `Vui lòng đợi ${countdown}s...` : "XÁC NHẬN CHẠY"}
                    </Button>
                </div>
            </Modal>
        </div>
    );
=======
import IntegrityWidget from "@/components/finance/IntegrityWidget"; 
import { formatCurrency } from "@/lib/utils";
import type { DebtMasterListItem, DebtSummary } from "@/types/debt-reconciliation.types"; 

export default function DebtReconciliationPage() {
  const isAdmin = true; 

  const { filters, setFilters, openCreateModal, resetFilters } = useDebtReconciliationStore();
  const [isMaintenanceModalOpen, setMaintenanceModalOpen] = useState(false);
  const [countdown, setCountdown] = useState(10);

  // --- DATA FETCHING ---
  const { data: listData, isLoading: isLoadingList, refetch } = useDebtReconciliations(filters);
  const { data: employees } = useDebtEmployees(); 
  const { data: provinces } = useDebtProvinces(); 

  const { mutate: syncSnapBatch, isPending: isSnapping } = useSyncSnapBatch();
  const { mutate: syncFullBatch, isPending: isFulling } = useSyncFullBatch();
  const isBatchProcessing = isSnapping || isFulling;

  // --- LOGIC XỬ LÝ DỮ LIỆU ---
  const rawData = listData as any;
  const tableData: DebtMasterListItem[] = Array.isArray(rawData) ? rawData : (Array.isArray(rawData?.data) ? rawData.data : []);

  // 1. Tính Page Summary (Dự phòng khi không có Backend Summary)
  const pageSummary: DebtSummary = tableData.reduce((acc, item) => {
      return {
          opening: acc.opening + Number(item.openingBalance || 0),
          increase: acc.increase + Number(item.increasingAmount || 0),
          returnAmt: acc.returnAmt + Number(item.returnAmount || 0),
          adjust: acc.adjust + Number(item.adjustmentAmount || 0),
          payment: acc.payment + Number(item.decreasingAmount || 0),
          closing: acc.closing + Number(item.closingBalance || 0),
      };
  }, { opening: 0, increase: 0, returnAmt: 0, adjust: 0, payment: 0, closing: 0 });

  // 2. Lấy Backend Summary (Nếu có - Do backend trả về khi lọc Năm)
  const backendSummary = rawData?.meta?.summary as DebtSummary | undefined;

  // 3. Quyết định dùng cái nào (Backend ưu tiên số 1)
  const finalSummary = (filters.year && backendSummary) ? backendSummary : pageSummary;
  
  // Label giải thích cho người dùng đỡ nhầm lẫn
  const summaryInfoText = (filters.year && backendSummary) 
    ? "Thống kê: Toàn bộ dữ liệu lọc (Chính xác từ Server)" 
    : "Thống kê: Trang hiện tại (Vui lòng chọn Năm để xem tổng tất cả)";

  const currentViewYear = filters.year || new Date().getFullYear();

  // --- EFFECT ---
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isMaintenanceModalOpen && countdown > 0) {
      timer = setInterval(() => setCountdown((prev) => prev - 1), 1000);
    }
    return () => clearInterval(timer);
  }, [isMaintenanceModalOpen, countdown]);

  const handleOpenMaintenance = () => { setCountdown(10); setMaintenanceModalOpen(true); };
  const handleConfirmMaintenance = () => { syncFullBatch({ year: currentViewYear }); setMaintenanceModalOpen(false); };
  const handleDailySync = () => { if(confirm(`Chốt sổ nhanh cho danh sách hiện tại?`)) syncSnapBatch({ year: currentViewYear }); };

  return (
    <div className="space-y-6 p-6 max-w-[1600px] mx-auto bg-gray-50/50 min-h-screen">
      {/* 1. HEADER */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900 flex items-center gap-2">
            Tổng hợp công nợ <span className="text-blue-600 px-2 py-0.5 bg-blue-50 rounded text-lg border border-blue-100">Master View</span>
          </h1>
          <p className="text-sm text-gray-500 mt-1">Quản lý và đối soát công nợ toàn hệ thống.</p>
        </div>
        <div className="flex flex-wrap gap-2">
           {isAdmin && (
             <Button variant="danger" onClick={handleOpenMaintenance} isLoading={isFulling} disabled={isBatchProcessing} className="gap-2 shadow-sm opacity-90 hover:opacity-100">
                <ShieldAlert className="h-4 w-4" /> Bảo trì
             </Button>
           )}
           <Button variant="outline" onClick={handleDailySync} isLoading={isSnapping} disabled={isBatchProcessing} className="bg-white text-indigo-600 border-indigo-200 hover:bg-indigo-50 gap-2">
             <Layers className="h-4 w-4" /> Chốt sổ ngày
           </Button>
           <Button onClick={openCreateModal} className="gap-2 bg-blue-600 hover:bg-blue-700 text-white shadow-md">
            <Plus className="h-4 w-4" /> Tạo mới
          </Button>
        </div>
      </div>

      <IntegrityWidget year={currentViewYear} />

      {/* 2. FINANCIAL STRIP (CÓ LABEL) */}
      <div className="flex flex-col gap-2">
          {/* Label thông tin nguồn dữ liệu */}
          <div className="flex items-center gap-2 text-xs text-gray-500 ml-1 italic">
              <Info className="h-3.5 w-3.5" />
              <span>{summaryInfoText}</span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              <SummaryCard label="Nợ đầu kỳ" value={finalSummary.opening} icon={Activity} color="text-gray-600" bg="bg-white" />
              <SummaryCard label="Tổng mua (+)" value={finalSummary.increase} icon={ArrowUpRight} color="text-orange-600" bg="bg-white" />
              <SummaryCard label="Trả hàng (-)" value={finalSummary.returnAmt} icon={ArrowDownLeft} color="text-indigo-600" bg="bg-white" />
              <SummaryCard label="Điều chỉnh" value={finalSummary.adjust} icon={Scale} color="text-purple-600" bg="bg-white" />
              <SummaryCard label="Thanh toán (-)" value={finalSummary.payment} icon={DollarSign} color="text-green-600" bg="bg-white" />
              
              {/* Nợ cần thu nổi bật */}
              <div className="rounded-xl border border-red-200 bg-red-50 p-4 shadow-sm flex flex-col justify-center">
                <div className="flex items-center gap-2 text-xs font-bold uppercase text-red-600 mb-1">
                    <AlertTriangle className="h-4 w-4" /> Nợ cần thu
                </div>
                <div className="text-xl font-extrabold text-red-700 tracking-tight">
                    {formatCurrency(finalSummary.closing)}
                </div>
              </div>
          </div>
      </div>

      {/* 3. FILTER BAR (GIỮ NGUYÊN GIAO DIỆN ĐẸP) */}
      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm space-y-4">
        {/* Hàng 1 */}
        <div className="flex flex-col md:flex-row gap-4">
            <div className="w-full md:w-[180px] relative group">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Calendar className="h-4 w-4 text-gray-400 group-focus-within:text-blue-500" />
                </div>
                <input
                    type="number"
                    className="block w-full pl-10 pr-8 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm font-medium focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Năm (Mới nhất)"
                    value={filters.year || ""}
                    onChange={(e) => setFilters({ year: e.target.value ? Number(e.target.value) : undefined, page: 1 })}
                />
                {filters.year && (
                    <button onClick={() => setFilters({ year: undefined, page: 1 })} className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-red-500">
                        <XCircle className="h-4 w-4" />
                    </button>
                )}
            </div>

            <div className="flex-1 relative group">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Search className="h-4 w-4 text-gray-400 group-focus-within:text-blue-500" />
                </div>
                <input
                    type="text"
                    className="block w-full pl-10 pr-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Tìm kiếm theo Mã, Tên, SĐT..."
                    value={filters.search || ""}
                    onChange={(e) => setFilters({ search: e.target.value, page: 1 })}
                />
            </div>

            <div className="flex gap-2">
                <Button variant="outline" onClick={() => refetch()} title="Tải lại" className="px-3">
                    <RefreshCcw className="h-4 w-4 text-gray-600" />
                </Button>
                <Button variant="outline" onClick={resetFilters} className="border-dashed text-gray-500 hover:text-red-600 hover:border-red-200 px-4">
                    <Filter className="h-4 w-4 mr-2" /> Xóa lọc
                </Button>
            </div>
        </div>

        {/* Hàng 2 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2 border-t border-gray-100">
            {/* Loại */}
            <div className="relative">
                <Users className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                <select
                    className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-gray-200 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 appearance-none"
                    value={filters.type || ""}
                    onChange={(e) => setFilters({ type: e.target.value as any || undefined, page: 1 })}
                >
                    <option value="">👤 Tất cả đối tượng</option>
                    <option value="customer">Khách hàng</option>
                    <option value="supplier">Nhà cung cấp</option>
                </select>
            </div>

            {/* Phụ trách */}
            <div className="relative">
                <UserCog className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                <select
                    className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-gray-200 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 appearance-none"
                    value={filters.assignedUserId || ""}
                    onChange={(e) => setFilters({ assignedUserId: e.target.value ? Number(e.target.value) : undefined, page: 1 })}
                >
                    <option value="">👮 Phụ trách: Tất cả</option>
                    {employees?.map((emp: any) => (
                        <option key={emp.id} value={emp.id}>{emp.fullName}</option>
                    ))}
                </select>
            </div>

            {/* Tỉnh */}
            <div className="relative">
                <MapPin className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                {provinces && provinces.length > 0 ? (
                    <select
                        className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-gray-200 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 appearance-none"
                        value={filters.province || ""}
                        onChange={(e) => setFilters({ province: e.target.value || undefined, page: 1 })}
                    >
                        <option value="">📍 Tỉnh/Thành: Tất cả</option>
                        {provinces.map((prov: string, idx: number) => (
                            <option key={idx} value={prov}>{prov}</option>
                        ))}
                    </select>
                ) : (
                    <input
                        type="text"
                        placeholder="📍 Nhập Tỉnh/Thành..."
                        className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-gray-200 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                        value={filters.province || ""}
                        onChange={(e) => setFilters({ province: e.target.value, page: 1 })}
                    />
                )}
            </div>

            {/* Status */}
            <div className="relative">
                <div className="absolute left-3 top-2.5 h-2 w-2 rounded-full bg-gray-400" />
                <select
                    className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-gray-200 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 appearance-none"
                    value={filters.status || ""}
                    onChange={(e) => setFilters({ status: e.target.value as any || undefined, page: 1 })}
                >
                    <option value="">Tất cả trạng thái</option>
                    <option value="unpaid">🔴 Đang nợ</option>
                    <option value="paid">🟢 Đã trả hết</option>
                </select>
            </div>
        </div>
      </div>

      <DebtReconciliationTable data={tableData} isLoading={isLoadingList} />
      <DebtReconciliationModals />
      
      {/* Modal Maintenance */}
      <Modal isOpen={isMaintenanceModalOpen} onClose={() => setMaintenanceModalOpen(false)} className="max-w-md p-0 rounded-xl" showCloseButton={true}>
         <div className="bg-red-50 p-6 flex flex-col items-center text-center border-b border-red-100">
            <h3 className="text-lg font-bold text-red-900">Cảnh báo bảo trì!</h3>
            <p className="text-sm text-red-700 mt-2">Tính toán lại toàn bộ lịch sử giao dịch.</p>
         </div>
         <div className="p-6 space-y-4">
             <Button onClick={handleConfirmMaintenance} disabled={countdown > 0} className="w-full bg-red-600 hover:bg-red-700 text-white">
                 {countdown > 0 ? `Chờ ${countdown}s...` : "XÁC NHẬN"}
             </Button>
         </div>
      </Modal>
    </div>
  );
>>>>>>> ee2b696 (fix nâng cấp đối chiếu công nợ)
}

function SummaryCard({ label, value, icon: Icon, color, bg }: any) {
    return (
        <div className={`rounded-xl border border-gray-200 p-4 shadow-sm flex flex-col justify-center ${bg}`}>
            <p className="text-xs font-medium text-gray-500 flex items-center gap-1.5 uppercase tracking-wide">
                <Icon className={`h-3.5 w-3.5 ${color}`} /> {label}
            </p>
            <p className={`mt-1.5 text-lg font-bold ${color}`}>
                {formatCurrency(value)}
            </p>
        </div>
    );
}