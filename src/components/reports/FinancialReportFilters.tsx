"use client";

import React, { useState } from "react";
import { SimpleDatePicker } from "@/components/form/SimpleDatePicker";
import Select from "@/components/form/Select";
import Button from "@/components/ui/button/Button";
import { Search, RotateCcw } from "lucide-react";
import { format, subDays, startOfMonth, startOfQuarter } from "date-fns";
import type { FinancialReportFilters as FinFilters } from "@/types/report.types";

interface FinancialReportFiltersProps {
  onFilterChange: (filters: FinFilters) => void;
  initialFilters?: FinFilters;
}

const DATE_PRESET_OPTIONS = [
  { label: "Hôm nay", value: "today" },
  { label: "Tuần này", value: "thisWeek" },
  { label: "Tháng này", value: "thisMonth" },
  { label: "Quý này", value: "thisQuarter" },
  { label: "Năm này", value: "thisYear" },
  { label: "Tùy chỉnh", value: "custom" },
];

const TRANSACTION_TYPE_OPTIONS = [
  { label: "Tất cả loại giao dịch", value: "all" },
  { label: "Thu (Phiếu thu)", value: "receipt" },
  { label: "Chi (Phiếu chi)", value: "voucher" },
];

const PAYMENT_METHOD_OPTIONS = [
  { label: "Tất cả phương thức", value: "all" },
  { label: "Tiền mặt", value: "cash" },
  { label: "Chuyển khoản", value: "transfer" },
];

const STATUS_OPTIONS = [
  { label: "Tất cả trạng thái", value: "all" },
  { label: "Đã duyệt", value: "approved" },
  { label: "Nháp/Chờ duyệt", value: "draft" },
];

export default function FinancialReportFilters({
  onFilterChange,
  initialFilters = {},
}: FinancialReportFiltersProps) {
  const today = new Date();
  const defaultFromDate = format(startOfMonth(today), "yyyy-MM-dd");
  const defaultToDate = format(today, "yyyy-MM-dd");

  const [filters, setFilters] = useState<FinFilters & { datePreset?: string }>({
    fromDate: initialFilters.fromDate || defaultFromDate,
    toDate: initialFilters.toDate || defaultToDate,
    datePreset: "thisMonth",
    transactionType: initialFilters.transactionType || "all",
    paymentMethod: initialFilters.paymentMethod || "all",
    status: initialFilters.status || "all",
  });

  const handlePresetChange = (preset: string) => {
    let newFromDate = defaultFromDate;
    let newToDate = format(today, "yyyy-MM-dd");

    switch (preset) {
      case "today":
        newFromDate = format(today, "yyyy-MM-dd");
        break;
      case "thisWeek":
        newFromDate = format(subDays(today, today.getDay()), "yyyy-MM-dd");
        break;
      case "thisMonth":
        newFromDate = defaultFromDate;
        break;
      case "thisQuarter":
        newFromDate = format(startOfQuarter(today), "yyyy-MM-dd");
        break;
      case "thisYear":
        newFromDate = format(new Date(today.getFullYear(), 0, 1), "yyyy-MM-dd");
        break;
      case "custom":
        break;
    }

    setFilters((prev) => ({
      ...prev,
      datePreset: preset,
      fromDate: newFromDate,
      toDate: newToDate,
    }));
  };

  const handleFilterChange = (key: string, value: any) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleApply = () => {
    const { datePreset, ...cleanedFilters } = filters;
    const cleanFilters = Object.fromEntries(
      Object.entries(cleanedFilters).filter(([_, v]) => v !== "" && v !== null && v !== undefined && v !== "all")
    );
    onFilterChange(cleanFilters as FinFilters);
  };

  const handleReset = () => {
    const resetFilters = {
      fromDate: defaultFromDate,
      toDate: defaultToDate,
      datePreset: "thisMonth",
      transactionType: "all",
      paymentMethod: "all",
      status: "all",
    };
    setFilters(resetFilters);
    onFilterChange({ fromDate: defaultFromDate, toDate: defaultToDate });
  };

  return (
    <div className="space-y-4 rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800 sticky top-0 z-10">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-6">
        {/* Date Preset */}
        <div>
          <Select
            label="Thời gian"
            value={filters.datePreset || "thisMonth"}
            onChange={(e) => handlePresetChange(e.target.value)}
            options={DATE_PRESET_OPTIONS}
          />
        </div>

        {/* From Date */}
        <div>
          <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Từ ngày</label>
          <SimpleDatePicker
            value={filters.fromDate}
            onChange={(value) => {
              handleFilterChange("fromDate", value);
              handleFilterChange("datePreset", "custom");
            }}
            placeholder="Từ ngày"
          />
        </div>

        {/* To Date */}
        <div>
          <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Đến ngày</label>
          <SimpleDatePicker
            value={filters.toDate}
            onChange={(value) => {
              handleFilterChange("toDate", value);
              handleFilterChange("datePreset", "custom");
            }}
            placeholder="Đến ngày"
          />
        </div>

        {/* Transaction Type */}
        <div>
          <Select
            label="Loại giao dịch"
            value={filters.transactionType || "all"}
            onChange={(e) => handleFilterChange("transactionType", e.target.value)}
            options={TRANSACTION_TYPE_OPTIONS}
          />
        </div>

        {/* Payment Method */}
        <div>
          <Select
            label="Phương thức thanh toán"
            value={filters.paymentMethod || "all"}
            onChange={(e) => handleFilterChange("paymentMethod", e.target.value)}
            options={PAYMENT_METHOD_OPTIONS}
          />
        </div>

        {/* Status */}
        <div>
          <Select
            label="Trạng thái"
            value={filters.status || "all"}
            onChange={(e) => handleFilterChange("status", e.target.value)}
            options={STATUS_OPTIONS}
          />
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-2">
        <Button variant="primary" onClick={handleApply}>
          <Search className="mr-2 h-4 w-4" />
          Áp dụng
        </Button>
        <Button variant="outline" onClick={handleReset}>
          <RotateCcw className="mr-2 h-4 w-4" />
          Đặt lại
        </Button>
      </div>
    </div>
  );
}
