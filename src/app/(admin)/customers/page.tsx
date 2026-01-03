"use client";

import React, { useState, useMemo, useRef } from "react";
import Link from "next/link";
import { useCustomers, useDeleteCustomer, useBulkDeleteCustomers } from "@/hooks/api";
import { Can } from "@/components/auth";
import Button from "@/components/ui/button/Button";
import CustomerTable from "@/components/customers/CustomerTable";
import { ApiResponse, Customer, CustomerStatus, CustomerType, CustomerClassification } from "@/types";
import { Plus, Trash2, Users, AlertCircle, TrendingUp, DollarSign, Download, Upload, X, RotateCcw } from "lucide-react";
import { VIETNAM_PROVINCES } from "@/types";
import { formatCurrency } from "@/lib/utils";
import toast from "react-hot-toast";

export default function CustomersPage() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [customerTypeFilter, setCustomerTypeFilter] = useState<CustomerType | "all">("all");
  const [classificationFilter, setClassificationFilter] = useState<CustomerClassification | "all">("all");
  const [statusFilter, setStatusFilter] = useState<CustomerStatus | "all">("all");
  const [provinceFilter, setProvinceFilter] = useState<string>("all");
  const [hasDebtFilter, setHasDebtFilter] = useState<boolean | "all">("all");
  const [creditLimitFilterActive, setCreditLimitFilterActive] = useState(false);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  // Fetch Customers
  const { data, isLoading, error } = useCustomers({
    customerType: customerTypeFilter !== "all" ? customerTypeFilter : undefined,
    classification: classificationFilter !== "all" ? classificationFilter : undefined,
    status: statusFilter !== "all" ? statusFilter : undefined,
    province: provinceFilter !== "all" ? provinceFilter : undefined,
    hasDebt: hasDebtFilter !== "all" ? hasDebtFilter : undefined,
  });
  const response = data as unknown as ApiResponse<Customer[]>;
  const deleteCustomer = useDeleteCustomer();
  const bulkDeleteCustomers = useBulkDeleteCustomers();

  // Filter customers by search
  const customers = useMemo(() => {
    if (!response?.data) return [];

    return response.data.filter((customer) => {
      const matchesSearch =
        (customer.customerCode?.toLowerCase() || "").includes(searchTerm.toLowerCase()) ||
        (customer.customerName?.toLowerCase() || "").includes(searchTerm.toLowerCase()) ||
        (customer.phone?.toLowerCase() || "").includes(searchTerm.toLowerCase()) ||
        (customer.email?.toLowerCase() || "").includes(searchTerm.toLowerCase());

      // Apply credit limit filter if active
      if (creditLimitFilterActive) {
        return matchesSearch && customer.creditLimit > 0 && customer.currentDebt >= customer.creditLimit;
      }

      return matchesSearch;
    });
  }, [response?.data, searchTerm, creditLimitFilterActive]);

  // Calculate statistics
  const stats = useMemo(() => {
    if (!customers.length) {
      return {
        total: 0,
        newThisMonth: 0,
        totalDebt: 0,
        overLimit: 0,
        byClassification: { retail: 0, wholesale: 0, vip: 0, distributor: 0 },
      };
    }

    // Count new customers this month
    const thisMonth = new Date();
    thisMonth.setDate(1);
    const newThisMonth = customers.filter((c) => new Date(c.createdAt) >= thisMonth).length;

    // Calculate total debt
    const totalDebt = customers.reduce((sum, c) => sum + (Number(c.currentDebt) || 0), 0);

    // Count over limit
    const overLimit = customers.filter((c) => c.creditLimit > 0 && c.currentDebt >= c.creditLimit).length;

    // Count by classification
    const byClassification = {
      retail: customers.filter((c) => c.classification === "retail").length,
      wholesale: customers.filter((c) => c.classification === "wholesale").length,
      vip: customers.filter((c) => c.classification === "vip").length,
      distributor: customers.filter((c) => c.classification === "distributor").length,
    };

    return {
      total: customers.length,
      newThisMonth,
      totalDebt,
      overLimit,
      byClassification,
    };
  }, [customers]);

  // Handle Delete
  const handleDelete = async (id: number, customerName: string) => {
    if (!window.confirm(`Bạn có chắc chắn muốn xóa khách hàng "${customerName}"?`)) {
      return;
    }
    await deleteCustomer.mutateAsync(id);
    setSelectedIds(selectedIds.filter((selectedId) => selectedId !== id));
  };

  // Handle Bulk Delete
  const handleBulkDelete = async () => {
    if (!window.confirm(`Bạn có chắc chắn muốn xóa ${selectedIds.length} khách hàng đã chọn?`)) {
      return;
    }
    await bulkDeleteCustomers.mutateAsync(selectedIds);
    setSelectedIds([]);
  };

  // Reset Filters
  const handleResetFilters = () => {
    setSearchTerm("");
    setCustomerTypeFilter("all");
    setClassificationFilter("all");
    setStatusFilter("all");
    setProvinceFilter("all");
    setHasDebtFilter("all");
    setCreditLimitFilterActive(false);
  };

  // Handle Export Excel
  const handleExportExcel = () => {
    try {
      // Create CSV content
      const headers = ["Mã KH", "Tên KH", "Loại", "Phân loại", "SĐT", "Email", "Địa chỉ", "Tỉnh", "Hạn mức", "Công nợ", "Trạng thái"];
      const rows = customers.map((c) => [
        c.customerCode || "",
        c.customerName || "",
        c.customerType === "individual" ? "Cá nhân" : "Công ty",
        c.classification === "retail" ? "Bán lẻ" : c.classification === "wholesale" ? "Bán sỉ" : c.classification === "vip" ? "VIP" : "Đại lý",
        c.phone || "",
        c.email || "",
        c.address || "",
        c.province || "",
        formatCurrency(c.creditLimit || 0),
        formatCurrency(c.currentDebt || 0),
        c.status === "active" ? "Hoạt động" : c.status === "inactive" ? "Tạm ngưng" : "Danh sách đen",
      ]);

      const csvContent = [headers, ...rows].map((row) => row.map((cell) => `"${cell}"`).join(",")).join("\n");

      const blob = new Blob(["\uFEFF" + csvContent], { type: "text/csv;charset=utf-8;" });
      const link = document.createElement("a");
      const url = URL.createObjectURL(blob);

      link.setAttribute("href", url);
      link.setAttribute("download", `khach-hang-${new Date().getTime()}.csv`);
      link.style.visibility = "hidden";

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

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

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    toast.info("Tính năng nhập Excel đang được phát triển");
    // TODO: Implement Excel import functionality
  };

  const hasActiveFilters =
    searchTerm ||
    customerTypeFilter !== "all" ||
    classificationFilter !== "all" ||
    statusFilter !== "all" ||
    provinceFilter !== "all" ||
    hasDebtFilter !== "all";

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
              size="smm"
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
              size="smm"
              onClick={handleExportExcel}
              disabled={customers.length === 0}
            >
              <Download className="mr-2 h-5 w-5" />
              Xuất Excel
            </Button>

            {/* Add Customer */}
            <Link href="/customers/create">
              <Button variant="primary">
                <Plus className="mr-2 h-5 w-5" />
                Thêm khách hàng
              </Button>
            </Link>
          </div>
        </Can>
      </div>

      {/* Statistics Cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {/* Card 1: Total Customers */}
        <div className="group relative overflow-hidden rounded-xl border border-gray-200 bg-gradient-to-br from-white to-blue-50 p-6 shadow-sm transition-all duration-300 hover:shadow-xl hover:scale-[1.02] dark:border-gray-800 dark:from-gray-900 dark:to-blue-950 min-h-[160px] flex flex-col">
          <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-3xl -z-0" />
          <div className="flex items-start justify-between relative z-10 flex-1">
            <div className="flex-1 pr-4">
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Tổng khách hàng</p>
              <p className="mt-3 text-3xl font-bold text-blue-600 dark:text-blue-400 transition-all duration-300 group-hover:scale-110">
                {stats.total}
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
              {stats.newThisMonth > 0 ? `+${stats.newThisMonth} tháng này` : "Không có KH mới"}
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
                {formatCurrency(stats.totalDebt)}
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
                {stats.overLimit}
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
                  {stats.byClassification.retail}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-700 dark:text-gray-300 flex items-center">
                  <span className="inline-block w-2 h-2 rounded-full bg-green-500 mr-2 flex-shrink-0"></span>
                  <span>Bán sỉ</span>
                </span>
                <span className="font-semibold text-gray-900 dark:text-white ml-2 flex-shrink-0">
                  {stats.byClassification.wholesale}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-700 dark:text-gray-300 flex items-center">
                  <span className="inline-block w-2 h-2 rounded-full bg-purple-500 mr-2 flex-shrink-0"></span>
                  <span>VIP</span>
                </span>
                <span className="font-semibold text-gray-900 dark:text-white ml-2 flex-shrink-0">
                  {stats.byClassification.vip}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-700 dark:text-gray-300 flex items-center">
                  <span className="inline-block w-2 h-2 rounded-full bg-amber-500 mr-2 flex-shrink-0"></span>
                  <span>Đại lý</span>
                </span>
                <span className="font-semibold text-gray-900 dark:text-white ml-2 flex-shrink-0">
                  {stats.byClassification.distributor}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {/* Search */}
          <div>
            <label
              htmlFor="search"
              className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              Tìm kiếm
            </label>
            <div className="relative">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <input
                type="text"
                id="search"
                placeholder="Mã, tên, SĐT, email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="block w-full rounded-lg border border-gray-300 bg-white py-2 pl-10 pr-3 text-sm placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:placeholder-gray-500"
              />
            </div>
          </div>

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
        </div>

        {/* Row 2: Status, Province, Debt Status */}
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
            <label
              htmlFor="province"
              className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              Tỉnh/TP
            </label>
            <select
              id="province"
              value={provinceFilter}
              onChange={(e) => setProvinceFilter(e.target.value)}
              className="block w-full rounded-lg border border-gray-300 bg-white py-2 px-3 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
            >
              <option value="all">Tất cả tỉnh/TP</option>
              {VIETNAM_PROVINCES.map((province) => (
                <option key={province} value={province}>
                  {province}
                </option>
              ))}
            </select>
          </div>

          {/* Debt Status Filter */}
          <div>
            <label
              htmlFor="hasDebt"
              className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              Công nợ
            </label>
            <select
              id="hasDebt"
              value={hasDebtFilter === true ? "with-debt" : hasDebtFilter === false ? "no-debt" : "all"}
              onChange={(e) => {
                if (e.target.value === "with-debt") setHasDebtFilter(true);
                else if (e.target.value === "no-debt") setHasDebtFilter(false);
                else setHasDebtFilter("all");
              }}
              className="block w-full rounded-lg border border-gray-300 bg-white py-2 px-3 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
            >
              <option value="all">Tất cả</option>
              <option value="with-debt">Đang có nợ</option>
              <option value="no-debt">Không có nợ</option>
              <option value="over-limit">Vượt hạn mức</option>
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

            {hasDebtFilter !== "all" && (
              <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-3 py-1 text-sm text-red-700 dark:bg-red-900/20 dark:text-red-400">
                Công nợ: {hasDebtFilter === true ? "Có nợ" : hasDebtFilter === false ? "Không nợ" : "Vượt hạn"}
                <button
                  onClick={() => setHasDebtFilter("all")}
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

            <Button variant="outline" size="sm" onClick={handleResetFilters}>
              <RotateCcw className="h-4 w-4 mr-1" />
              Xóa bộ lọc
            </Button>
          </div>
        )}
      </div>

      {/* Bulk Actions */}
      {selectedIds.length > 0 && (
        <div className="rounded-lg border border-blue-200 bg-blue-50 p-4 dark:border-blue-800 dark:bg-blue-900/20">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-blue-900 dark:text-blue-300">
              Đã chọn {selectedIds.length} khách hàng
            </p>
            <Can permission="delete_customer">
              <Button
                variant="danger"
                size="sm"
                onClick={handleBulkDelete}
                disabled={bulkDeleteCustomers.isPending}
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Xóa đã chọn
              </Button>
            </Can>
          </div>
        </div>
      )}

      {/* Customers Table */}
      <CustomerTable
        customers={customers}
        isLoading={isLoading}
        onDelete={handleDelete}
        selectedIds={selectedIds}
        onSelectChange={setSelectedIds}
        showBulkActions
      />
    </div>
  );
}
