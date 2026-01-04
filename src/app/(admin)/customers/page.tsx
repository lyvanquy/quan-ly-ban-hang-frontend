"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useCustomers, useDeleteCustomer, useCreateCustomer, useUpdateCustomer } from "@/hooks/api";
import { Can } from "@/components/auth";
import Button from "@/components/ui/button/Button";
import SearchableSelect from "@/components/ui/SearchableSelect";
import CustomerTable from "@/components/customers/CustomerTable";
import ConfirmDialog from "@/components/ui/modal/ConfirmDialog";
import { ApiResponse, Customer, CustomerStatus, CustomerType, CustomerClassification, DebtStatus, CustomerCard } from "@/types";
import { Plus, Users, AlertCircle, DollarSign, Download, Upload, X, RotateCcw, SearchIcon } from "lucide-react";
import { VIETNAM_PROVINCES } from "@/types";
import { formatCurrency } from "@/lib/utils";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import { useDebounce } from "@/hooks";
import Pagination from "@/components/tables/Pagination";
import * as XLSX from "xlsx";

export default function CustomersPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Pagination & Filters state
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [searchTerm, setSearchTerm] = useState("");
  const debouncedSearch = useDebounce(searchTerm, 400);
  const [customerTypeFilter, setCustomerTypeFilter] = useState<CustomerType | "all">("all");
  const [classificationFilter, setClassificationFilter] = useState<CustomerClassification | "all">("all");
  const [statusFilter, setStatusFilter] = useState<CustomerStatus | "all">("all");
  const [provinceFilter, setProvinceFilter] = useState<string>("all");
  const [debtStatusFilter, setdebtStatusFilter] = useState<DebtStatus | "all">("all");
  const [creditLimitFilterActive, setCreditLimitFilterActive] = useState(false);

  // Delete dialog state
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [deletingCustomer, setDeletingCustomer] = useState<Customer | null>(null);

  // Fetch Customers
  const { data, isLoading, error } = useCustomers({
    page,
    limit,
    ...(debouncedSearch && { search: debouncedSearch }),
    ...(customerTypeFilter !== "all" && { customerType: customerTypeFilter }),
    ...(classificationFilter !== "all" && { classification: classificationFilter }),
    ...(statusFilter !== "all" && { status: statusFilter }),
    ...(provinceFilter !== "all" && { province: provinceFilter }),
    ...(debtStatusFilter !== "all" && { debtStatus: debtStatusFilter }),
  });
  const response = data as unknown as ApiResponse<Customer[]> & { cards: CustomerCard };

  const customers = response?.data || [];
  const paginationMeta = response?.meta;
  const cards = response?.cards;

  useEffect(() => {
      setPage(1);
  }, [debouncedSearch, statusFilter, customerTypeFilter, classificationFilter, provinceFilter, debtStatusFilter]);

  const deleteCustomer = useDeleteCustomer();
  const createCustomer = useCreateCustomer();

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
  }

  const openDeleteDialog = (customer: Customer) => {
    setDeletingCustomer(customer);
    setIsDeleteDialogOpen(true);
  };

  const closeDeleteDialog = () => {
    setIsDeleteDialogOpen(false);
    setDeletingCustomer(null);
  };

  // Handle Delete
  const handleConfirmDelete = async () => {
    if (!deletingCustomer) return;

    try {
      await deleteCustomer.mutateAsync(deletingCustomer.id);
      closeDeleteDialog();
    } finally {
      closeDeleteDialog();
    }
  };

  // Reset Filters
  const handleResetFilters = () => {
    setSearchTerm("");
    setCustomerTypeFilter("all");
    setClassificationFilter("all");
    setStatusFilter("all");
    setProvinceFilter("all");
    setdebtStatusFilter("all");
    setCreditLimitFilterActive(false);
  };

  // Handle Export Excel
  const handleExportExcel = () => {
    try {
      const exportData = customers.map((customer) => ({
        "Mã KH": customer.customerCode,
        "Tên KH": customer.customerName,
        "Loại KH": customer.customerType === "individual" ? "Cá nhân" : "Công ty",
        "Phân loại": 
          customer.classification === "retail" ? "Bán lẻ" :
          customer.classification === "wholesale" ? "Bán sỉ" :
          customer.classification === "vip" ? "VIP" :
          customer.classification === "distributor" ? "Đại lý" : customer.classification,
        "MST": customer.taxCode || "-",
        "Số điện thoại": customer.phone || "-",
        "Email": customer.email || "-",
        "Địa chỉ": customer.address || "-",
        "Tỉnh/TP": customer.province || "-",
        "Quận/Huyện": customer.district || "-",
        "Hạn mức tín dụng": customer.creditLimit || 0,
        "Công nợ hiện tại": customer.currentDebt || 0,
        "Trạng thái": customer.status === "active" ? "Hoạt động" : customer.status === "inactive" ? "Tạm ngưng" : "Danh sách đen",
      }));

      const worksheet = XLSX.utils.json_to_sheet(exportData);
      const columnWidths = [
        { wch: 12 },   // Mã KH
        { wch: 25 },   // Tên KH
        { wch: 12 },   // Loại KH
        { wch: 12 },   // Phân loại
        { wch: 15 },   // MST
        { wch: 15 },   // Số điện thoại
        { wch: 20 },   // Email
        { wch: 30 },   // Địa chỉ
        { wch: 15 },   // Tỉnh/TP
        { wch: 15 },   // Quận/Huyện
        { wch: 18 },   // Hạn mức tín dụng
        { wch: 18 },   // Công nợ hiện tại
        { wch: 15 },   // Trạng thái
      ];
      worksheet["!cols"] = columnWidths;

      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Khách hàng");

      const fileName = `khachhang_${new Date().toISOString().split("T")[0]}.xlsx`;
      XLSX.writeFile(workbook, fileName);
      
      toast.success("Xuất danh sách khách hàng thành công!");
    } catch (error) {
      toast.error("Lỗi khi xuất danh sách khách hàng");
      console.error(error);
    }
  };

  // Handle Import Excel
  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const reader = new FileReader();
      
      reader.onload = async (e) => {
        try {
          const data = e.target?.result;
          const workbook = XLSX.read(data, { type: "binary" });
          const sheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[sheetName];
          const jsonData = XLSX.utils.sheet_to_json(worksheet);

          const validCustomers: any[] = [];
          const errors: Array<{ row: number; customerName: string; message: string }> = [];
          const duplicates: Array<{ row: number; customerCode: string }> = [];
          const processedCodes = new Set<string>();

          const columnMapping: Record<string, string[]> = {
            customerCode: ["Mã KH", "customerCode", "Code"],
            customerName: ["Tên KH", "customerName", "Customer Name"],
            customerType: ["Loại KH", "customerType", "Type"],
            classification: ["Phân loại", "classification", "Classification"],
            taxCode: ["MST", "taxCode", "Tax Code"],
            phone: ["Số điện thoại", "phone", "Phone"],
            email: ["Email", "email", "Email"],
            address: ["Địa chỉ", "address", "Address"],
            province: ["Tỉnh/TP", "province", "Province"],
            district: ["Quận/Huyện", "district", "District"],
            creditLimit: ["Hạn mức tín dụng", "creditLimit", "Credit Limit"],
            status: ["Trạng thái", "status", "Status"],
          };

          const getColumnValue = (row: any, columnAlternatives: string[]) => {
            for (const alt of columnAlternatives) {
              if (row[alt] !== undefined && row[alt] !== null && row[alt] !== "") {
                return row[alt];
              }
            }
            return undefined;
          };

          jsonData.forEach((row: any, index: number) => {
            const rowNumber = index + 2;
            const customerCode = getColumnValue(row, columnMapping.customerCode);
            const customerName = getColumnValue(row, columnMapping.customerName);

            // Validate required fields
            if (!customerCode || !customerCode.toString().trim()) {
              errors.push({
                row: rowNumber,
                customerName: customerName || "Unknown",
                message: "Mã KH là bắt buộc",
              });
              return;
            }

            const codeStr = customerCode.toString().trim().toUpperCase();

            if (processedCodes.has(codeStr)) {
              duplicates.push({
                row: rowNumber,
                customerCode: codeStr,
              });
              return;
            }

            if (!customerName || !customerName.toString().trim()) {
              errors.push({
                row: rowNumber,
                customerName: codeStr,
                message: "Tên KH là bắt buộc",
              });
              return;
            }

            let customerType: "individual" | "company" = "individual";
            const typeVal = getColumnValue(row, columnMapping.customerType);
            if (typeVal && typeVal.toString().includes("Công ty")) {
              customerType = "company";
            }

            let classification: "retail" | "wholesale" | "vip" | "distributor" = "retail";
            const classVal = getColumnValue(row, columnMapping.classification);
            if (classVal) {
              const classStr = classVal.toString().trim().toLowerCase();
              if (classStr.includes("sỉ")) classification = "wholesale";
              else if (classStr.includes("vip")) classification = "vip";
              else if (classStr.includes("đại")) classification = "distributor";
            }

            const creditLimitVal = getColumnValue(row, columnMapping.creditLimit);
            const creditLimit = creditLimitVal ? parseFloat(creditLimitVal.toString()) : 0;
            if (isNaN(creditLimit) || creditLimit < 0) {
              errors.push({
                row: rowNumber,
                customerName: customerName.toString().trim(),
                message: "Hạn mức tín dụng phải là số không âm",
              });
              return;
            }

            let status: "active" | "inactive" | "blacklisted" = "active";
            const statusVal = getColumnValue(row, columnMapping.status);
            if (statusVal) {
              const statusStr = statusVal.toString().toLowerCase().trim();
              if (statusStr.includes("tạm ngưng")) status = "inactive";
              else if (statusStr.includes("danh sách đen") || statusStr.includes("blacklist")) status = "blacklisted";
            }

            validCustomers.push({
              customerCode: codeStr,
              customerName: customerName.toString().trim(),
              customerType,
              classification,
              taxCode: getColumnValue(row, columnMapping.taxCode)?.toString().trim(),
              phone: getColumnValue(row, columnMapping.phone)?.toString().trim(),
              email: getColumnValue(row, columnMapping.email)?.toString().trim(),
              address: getColumnValue(row, columnMapping.address)?.toString().trim(),
              province: getColumnValue(row, columnMapping.province)?.toString().trim(),
              district: getColumnValue(row, columnMapping.district)?.toString().trim(),
              creditLimit,
              status,
            });

            processedCodes.add(codeStr);
          });

          // Show summary
          let summary = `Thành công: ${validCustomers.length} khách hàng`;
          if (errors.length > 0) summary += `\nLỗi: ${errors.length} hàng`;
          if (duplicates.length > 0) summary += `\nTrùng: ${duplicates.length} mã`;

          if (errors.length > 0 || duplicates.length > 0) {
            let errorMsg = summary;
            if (errors.length > 0) {
              errorMsg += "\n\nLỗi chi tiết:\n" + errors.slice(0, 3).map(e => `Hàng ${e.row}: ${e.message}`).join("\n");
              if (errors.length > 3) errorMsg += `\n... và ${errors.length - 3} lỗi khác`;
            }
            toast.error(errorMsg);
          }

          // Import valid customers
          if (validCustomers.length > 0) {
            let successCount = 0;
            for (const customer of validCustomers) {
              try {
                await createCustomer.mutateAsync(customer);
                successCount++;
              } catch (err) {
                console.error("Error importing customer:", err);
              }
            }
            toast.success(`Nhập thành công ${successCount}/${validCustomers.length} khách hàng`);
          }
        } catch (error: any) {
          toast.error(`Lỗi khi đọc file: ${error.message}`);
        }
      };

      reader.readAsBinaryString(file);
    } catch (error) {
      toast.error("Lỗi khi xử lý file");
      console.error(error);
    }

    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const hasActiveFilters =
    searchTerm ||
    customerTypeFilter !== "all" ||
    classificationFilter !== "all" ||
    statusFilter !== "all" ||
    provinceFilter !== "all" ||
    debtStatusFilter !== "all";

  if (error) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-4 dark:border-red-800 dark:bg-red-900/20">
        <h3 className="font-semibold text-red-900 dark:text-red-300">
          Lỗi khi tải danh sách khách hàng
        </h3>
        <p className="mt-1 text-sm text-red-800 dark:text-red-400">
          {(error as any)?.message || "Đã có lỗi xảy ra"}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Quản Lý Khách Hàng
          </h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Quản lý thông tin khách hàng và theo dõi công nợ
          </p>
        </div>

        <Can permission="create_customer">
          <div className="flex items-center gap-3">
            {/* Import Excel */}
            <Button
              variant="outline"
              size="ssmm"
              onClick={handleImportClick}
            >
              <Upload className="mr-2 h-5 w-5" />
              Nhập Excel
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx,.xls"
              onChange={handleFileSelect}
              className="hidden"
            />

            {/* Export Excel */}
            <Button
              variant="outline"
              size="ssmm"
              onClick={handleExportExcel}
              disabled={customers.length === 0}
            >
              <Download className="mr-2 h-5 w-5" />
              Xuất Excel
            </Button>

            {/* Add Customer */}
            <Button 
              variant="primary"
              size="ssmm"
              onClick={() => router.push('/customers/create')}  
            >
              <Plus className="mr-2 h-5 w-5" />
              Thêm khách hàng
            </Button>
          </div>
        </Can>
      </div>

      {/* Statistics Cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {isLoading ? (
          // Loading Skeleton
          <>
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="group relative overflow-hidden rounded-xl border border-gray-200 bg-gradient-to-br from-white to-gray-50 p-6 shadow-sm dark:border-gray-800 dark:from-gray-900 dark:to-gray-800 min-h-[160px] flex flex-col animate-pulse"
              >
                <div className="flex items-start justify-between relative z-10 flex-1">
                  <div className="flex-1 pr-4">
                    <div className="mb-2 h-4 w-24 rounded bg-gray-300 dark:bg-gray-700" />
                    <div className="mt-3 h-10 w-32 rounded bg-gray-300 dark:bg-gray-700" />
                  </div>
                  <div className="relative flex-shrink-0">
                    <div className="h-12 w-12 rounded-xl bg-gray-300 dark:bg-gray-700" />
                  </div>
                </div>
                <div className="mt-auto pt-4 border-t border-gray-200 dark:border-gray-700">
                  <div className="h-3 w-20 rounded bg-gray-300 dark:bg-gray-700" />
                </div>
              </div>
            ))}
          </>
        ) : (
          <>
            {/* Card 1: Total Customers */}
            <div className="group relative overflow-hidden rounded-xl border border-gray-200 bg-gradient-to-br from-white to-blue-50 p-6 shadow-sm transition-all duration-300 hover:shadow-xl hover:scale-[1.02] dark:border-gray-800 dark:from-gray-900 dark:to-blue-950 min-h-[160px] flex flex-col">
          <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-3xl -z-0" />
          <div className="flex items-start justify-between relative z-10 flex-1">
            <div className="flex-1 pr-4">
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Tổng khách hàng</p>
              <p className="mt-3 text-3xl font-bold text-blue-600 dark:text-blue-400 transition-all duration-300 group-hover:scale-110">
                {cards?.total}
              </p>
            </div>
            <div className="relative flex-shrink-0">
              <div className="absolute inset-0 bg-blue-500 rounded-xl blur-md opacity-20 group-hover:opacity-40 transition-opacity" />
              <div className="relative border-2 border-blue-500 rounded-xl p-3 bg-white/50 dark:bg-gray-900/50 backdrop-blur-sm transition-all duration-300 group-hover:scale-110 group-hover:rotate-6">
                <Users className="h-7 w-7 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
          </div>
          <div className="mt-auto pt-4 border-t border-blue-200 dark:border-blue-900">
            <p className="text-xs text-gray-500 dark:text-gray-500">
              {cards?.newThisMonth > 0 ? `+${cards?.newThisMonth} tháng này` : "Không có KH mới"}
            </p>
          </div>
            </div>

            {/* Card 2: Total Receivables */}
            <div className="group relative overflow-hidden rounded-xl border border-gray-200 bg-gradient-to-br from-white to-red-50 p-6 shadow-sm transition-all duration-300 hover:shadow-xl hover:scale-[1.02] dark:border-gray-800 dark:from-gray-900 dark:to-red-950 min-h-[160px] flex flex-col">
            <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/10 rounded-full blur-3xl -z-0" />
            <div className="flex items-start justify-between relative z-10 flex-1">
              <div className="flex-1 pr-4">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Tổng công nợ</p>
                <p className="mt-3 text-2xl font-bold text-red-600 dark:text-red-400 transition-all duration-300 group-hover:scale-110 line-clamp-2">
                  {formatCurrency(cards?.totalDebt)}
                </p>
              </div>
              <div className="relative flex-shrink-0">
                <div className="absolute inset-0 bg-red-500 rounded-xl blur-md opacity-20 group-hover:opacity-40 transition-opacity" />
                <div className="relative border-2 border-red-500 rounded-xl p-3 bg-white/50 dark:bg-gray-900/50 backdrop-blur-sm transition-all duration-300 group-hover:scale-110 group-hover:rotate-6">
                  <DollarSign className="h-7 w-7 text-red-600 dark:text-red-400" />
                </div>
              </div>
            </div>
            <div className="mt-auto pt-4 border-t border-red-200 dark:border-red-900">
              <p className="text-xs text-gray-500 dark:text-gray-500">Cần theo dõi</p>
            </div>
            </div>

            {/* Card 3: Over Credit Limit - Clickable */}
            <button
              onClick={() => {
                setCreditLimitFilterActive(true);
                setStatusFilter("all");
              }}
              className="group relative overflow-hidden rounded-xl border border-gray-200 bg-gradient-to-br from-white to-orange-50 p-6 shadow-sm transition-all duration-300 hover:shadow-xl hover:scale-[1.02] dark:border-gray-800 dark:from-gray-900 dark:to-orange-950 cursor-pointer text-left min-h-[160px] flex flex-col"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/10 rounded-full blur-3xl -z-0" />
              <div className="flex items-start justify-between relative z-10 flex-1">
                <div className="flex-1 pr-4">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Vượt hạn mức</p>
                  <p className="mt-3 text-3xl font-bold text-orange-600 dark:text-orange-400 transition-all duration-300 group-hover:scale-110">
                    {cards?.overLimit}
                  </p>
                </div>
                <div className="relative flex-shrink-0">
                  <div className="absolute inset-0 bg-orange-500 rounded-xl blur-md opacity-20 group-hover:opacity-40 transition-opacity" />
                  <div className="relative border-2 border-orange-500 rounded-xl p-3 bg-white/50 dark:bg-gray-900/50 backdrop-blur-sm transition-all duration-300 group-hover:scale-110 group-hover:rotate-6">
                    <AlertCircle className="h-7 w-7 text-orange-600 dark:text-orange-400" />
                  </div>
                </div>
              </div>
              <div className="mt-auto pt-4 border-t border-orange-200 dark:border-orange-900">
                <p className="text-xs text-gray-500 dark:text-gray-500">Click để lọc</p>
              </div>
            </button>

            {/* Card 4: Customer Segmentation */}
            <div className="group relative overflow-hidden rounded-xl border border-gray-200 bg-gradient-to-br from-white to-purple-50 p-6 shadow-sm transition-all duration-300 hover:shadow-xl hover:scale-[1.02] dark:border-gray-800 dark:from-gray-900 dark:to-purple-950 min-h-[160px] flex flex-col">
            <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 rounded-full blur-3xl -z-0" />
            <div className="relative z-10 flex-1">
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-3">Phân loại KH</p>
              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-gray-700 dark:text-gray-300 flex items-center">
                    <span className="inline-block w-2 h-2 rounded-full bg-blue-500 mr-2 flex-shrink-0"></span>
                    <span>Bán lẻ</span>
                  </span>
                  <span className="font-semibold text-gray-900 dark:text-white ml-2 flex-shrink-0">
                    {cards?.byClassification.retail}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-700 dark:text-gray-300 flex items-center">
                    <span className="inline-block w-2 h-2 rounded-full bg-green-500 mr-2 flex-shrink-0"></span>
                    <span>Bán sỉ</span>
                  </span>
                  <span className="font-semibold text-gray-900 dark:text-white ml-2 flex-shrink-0">
                    {cards?.byClassification.wholesale}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-700 dark:text-gray-300 flex items-center">
                    <span className="inline-block w-2 h-2 rounded-full bg-purple-500 mr-2 flex-shrink-0"></span>
                    <span>VIP</span>
                  </span>
                  <span className="font-semibold text-gray-900 dark:text-white ml-2 flex-shrink-0">
                    {cards?.byClassification.vip}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-700 dark:text-gray-300 flex items-center">
                    <span className="inline-block w-2 h-2 rounded-full bg-amber-500 mr-2 flex-shrink-0"></span>
                    <span>Đại lý</span>
                  </span>
                  <span className="font-semibold text-gray-900 dark:text-white ml-2 flex-shrink-0">
                    {cards?.byClassification.distributor}
                  </span>
                </div>
              </div>
            </div>
            </div>
          </>
        )}
      </div>

      <div className="relative">
        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
          <SearchIcon className="h-5 w-5 text-gray-400" />
        </div>
        <input
          type="text"
          id="search"
          placeholder="Mã, tên, SĐT, email..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="block w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-10 pr-3 text-sm placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:placeholder-gray-500"
        />
      </div>

      {/* Filters */}
      <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-6">
          {/* Customer Type Filter */}
          <div>
            <label
              htmlFor="customerType"
              className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              Loại KH
            </label>
            <select
              id="customerType"
              value={customerTypeFilter}
              onChange={(e) => setCustomerTypeFilter(e.target.value as CustomerType | "all")}
              className="block w-full rounded-lg border border-gray-300 bg-white py-2 px-3 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
            >
              <option value="all">Tất cả loại</option>
              <option value="individual">Cá nhân</option>
              <option value="company">Công ty</option>
            </select>
          </div>

          {/* Classification Filter */}
          <div>
            <label
              htmlFor="classification"
              className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              Phân loại
            </label>
            <select
              id="classification"
              value={classificationFilter}
              onChange={(e) => setClassificationFilter(e.target.value as CustomerClassification | "all")}
              className="block w-full rounded-lg border border-gray-300 bg-white py-2 px-3 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
            >
              <option value="all">Tất cả phân loại</option>
              <option value="retail">Bán lẻ</option>
              <option value="wholesale">Bán sỉ</option>
              <option value="vip">VIP</option>
              <option value="distributor">Đại lý</option>
            </select>
          </div>

          {/* Status Filter */}
          <div>
            <label
              htmlFor="status"
              className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              Trạng thái
            </label>
            <select
              id="status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as CustomerStatus | "all")}
              className="block w-full rounded-lg border border-gray-300 bg-white py-2 px-3 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
            >
              <option value="all">Tất cả trạng thái</option>
              <option value="active">Hoạt động</option>
              <option value="inactive">Tạm ngưng</option>
              <option value="blacklisted">Danh sách đen</option>
            </select>
          </div>

          {/* Province Filter */}
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Tỉnh/TP
            </label>
            <SearchableSelect
              options={[
                { label: "Tất cả tỉnh/TP", value: "all" },
                ...VIETNAM_PROVINCES.map((province) => ({
                  label: province,
                  value: province,
                })),
              ]}
              value={provinceFilter}
              onChange={(value) => setProvinceFilter(String(value))}
              placeholder="Chọn tỉnh/TP..."
            />
          </div>

          {/* Debt Status Filter */}
          <div>
            <label
              htmlFor="debtStatus"
              className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              Công nợ
            </label>
            <select
              id="debtStatus"
              value={debtStatusFilter}
              onChange={(e) => setdebtStatusFilter(e.target.value as DebtStatus | "all")}
              className="block w-full rounded-lg border border-gray-300 bg-white py-2 px-3 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
            >
              <option value="all">Tất cả</option>
              <option value="with-debt">Đang có nợ</option>
              <option value="no-debt">Không có nợ</option>
              <option value="over-limit">Vượt hạn mức</option>
            </select>
          </div>

          {/* Items per page */}
          <div>
            <label
              htmlFor="limit"
              className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              Hiển thị
            </label>
            <select
              id="limit"
              value={limit}
              onChange={(e) => {
                setLimit(Number(e.target.value));
                setPage(1);
              }}
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
            >
              <option value={10}>10 / trang</option>
              <option value={20}>20 / trang</option>
              <option value={50}>50 / trang</option>
              <option value={100}>100 / trang</option>
            </select>
          </div>
        </div>

        {/* Active Filters Display */}
        {hasActiveFilters && (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Bộ lọc:
            </span>

            {searchTerm && (
              <span className="inline-flex items-center gap-1 rounded-full bg-blue-100 px-3 py-1 text-sm text-blue-700 dark:bg-blue-900/20 dark:text-blue-400">
                🔍 "{searchTerm}"
                <button
                  onClick={() => setSearchTerm("")}
                  className="hover:text-blue-900 dark:hover:text-blue-300"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            )}

            {customerTypeFilter !== "all" && (
              <span className="inline-flex items-center gap-1 rounded-full bg-purple-100 px-3 py-1 text-sm text-purple-700 dark:bg-purple-900/20 dark:text-purple-400">
                Loại: {customerTypeFilter === "individual" ? "Cá nhân" : "Công ty"}
                <button
                  onClick={() => setCustomerTypeFilter("all")}
                  className="hover:text-purple-900 dark:hover:text-purple-300"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            )}

            {classificationFilter !== "all" && (
              <span className="inline-flex items-center gap-1 rounded-full bg-pink-100 px-3 py-1 text-sm text-pink-700 dark:bg-pink-900/20 dark:text-pink-400">
                Phân loại: {
                  classificationFilter === "retail" ? "Bán lẻ" :
                  classificationFilter === "wholesale" ? "Bán sỉ" :
                  classificationFilter === "vip" ? "VIP" : "Đại lý"
                }
                <button
                  onClick={() => setClassificationFilter("all")}
                  className="hover:text-pink-900 dark:hover:text-pink-300"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            )}

            {statusFilter !== "all" && (
              <span className="inline-flex items-center gap-1 rounded-full bg-yellow-100 px-3 py-1 text-sm text-yellow-700 dark:bg-yellow-900/20 dark:text-yellow-400">
                Trạng thái: {statusFilter === "active" ? "Hoạt động" : statusFilter === "inactive" ? "Tạm ngưng" : "Danh sách đen"}
                <button
                  onClick={() => setStatusFilter("all")}
                  className="hover:text-yellow-900 dark:hover:text-yellow-300"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            )}

            {provinceFilter !== "all" && (
              <span className="inline-flex items-center gap-1 rounded-full bg-indigo-100 px-3 py-1 text-sm text-indigo-700 dark:bg-indigo-900/20 dark:text-indigo-400">
                Tỉnh: {provinceFilter}
                <button
                  onClick={() => setProvinceFilter("all")}
                  className="hover:text-indigo-900 dark:hover:text-indigo-300"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            )}

            {debtStatusFilter !== "all" && (
              <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-3 py-1 text-sm text-red-700 dark:bg-red-900/20 dark:text-red-400">
                Công nợ: {debtStatusFilter === "with-debt" ? "Đang có nợ" : debtStatusFilter === "no-debt" ? "Không có nợ" : "Vượt hạn mức"}
                <button
                  onClick={() => setdebtStatusFilter("all")}
                  className="hover:text-red-900 dark:hover:text-red-300"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            )}

            {creditLimitFilterActive && (
              <span className="inline-flex items-center gap-1 rounded-full bg-orange-100 px-3 py-1 text-sm text-orange-700 dark:bg-orange-900/20 dark:text-orange-400">
                Vượt hạn mức
                <button
                  onClick={() => setCreditLimitFilterActive(false)}
                  className="hover:text-orange-900 dark:hover:text-orange-300"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            )}

            <Button variant="outline" size="sss" onClick={handleResetFilters}>
              <RotateCcw className="h-4 w-4 mr-1" />
              Xóa bộ lọc
            </Button>
          </div>
        )}
      </div>

      {/* Customers Table */}
      <CustomerTable
        customers={customers}
        isLoading={isLoading}
        onDelete={(id, customerName) => {
          const customer = customers.find(c => c.id === id);
          if (customer) {
            openDeleteDialog(customer);
          }
        }}
      />

      {/* Pagination */}
      {paginationMeta && paginationMeta.total > 0 && (
        <div className="mt-6 flex items-center justify-between rounded-lg border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <div className="text-sm text-gray-700 dark:text-gray-300">
            Hiển thị{" "}
            <span className="font-medium">
              {(paginationMeta.page - 1) * paginationMeta.limit + 1}
            </span>{" "}
            đến{" "}
            <span className="font-medium">
              {Math.min(
                paginationMeta.page * paginationMeta.limit,
                paginationMeta.total
              )}
            </span>{" "}
            trong tổng số{" "}
            <span className="font-medium">{paginationMeta.total}</span> khách hàng
          </div>
          {paginationMeta.totalPages > 1 && (
            <Pagination
              currentPage={paginationMeta.page}
              totalPages={paginationMeta.totalPages}
              onPageChange={handlePageChange}
            />
          )}
        </div>
      )}

    {/* Delete Confirmation Dialog */}
    <ConfirmDialog
      isOpen={isDeleteDialogOpen}
      onClose={closeDeleteDialog}
      onConfirm={handleConfirmDelete}
      title="Xóa khách hàng"
      message={`Bạn có chắc chắn muốn xóa khách hàng "${deletingCustomer?.customerName}"? Hành động này không thể hoàn tác.`}
      confirmText="Xóa"
      cancelText="Hủy"
      variant="danger"
      isLoading={deleteCustomer.isPending}
    />
  </div>
  );
}
