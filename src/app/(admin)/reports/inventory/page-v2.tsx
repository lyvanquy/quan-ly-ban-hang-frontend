"use client";

import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/axios";
import InventoryFilterBar from "@/components/reports/InventoryFilterBar";
import InventoryKPICards from "@/components/reports/InventoryKPICards";
import InventoryCharts from "@/components/reports/InventoryCharts";
import InventoryDataTable from "@/components/reports/InventoryDataTable";
import BatchExpiryReport from "@/components/reports/BatchExpiryReport";
import { AlertCircle, FileText } from "lucide-react";

interface ReportFilters {
  warehouseId?: number | string;
  categoryId?: number | string;
  productType?: string;
  searchTerm?: string;
  fromDate?: string;
  toDate?: string;
  showLowStock?: boolean;
  showExpiring?: boolean;
}

export default function InventoryReportPage() {
  const [activeTab, setActiveTab] = useState<"overview" | "stock-flow" | "batch-expiry">(
    "overview"
  );
  const [filters, setFilters] = useState<ReportFilters>({});

  // Fetch filter options
  const { data: filterData } = useQuery({
    queryKey: ["inventory-filter-data"],
    queryFn: async () => {
      const [warehousesRes, categoriesRes] = await Promise.all([
        api.get("/warehouses?limit=100"),
        api.get("/categories?limit=100"),
      ]);
      return {
        warehouses: warehousesRes.data?.data || [],
        categories: categoriesRes.data?.data || [],
      };
    },
  });

  // Fetch inventory report (Overview tab)
  const { data: inventoryData, isLoading: isLoadingInventory } = useQuery({
    queryKey: ["inventory-report-overview", filters],
    queryFn: async () => {
      if (activeTab !== "overview") return null;
      const params = new URLSearchParams();
      if (filters.warehouseId) params.append("warehouseId", filters.warehouseId.toString());
      if (filters.categoryId) params.append("categoryId", filters.categoryId.toString());
      if (filters.productType) params.append("productType", filters.productType);
      if (filters.showLowStock) params.append("lowStock", "true");

      const response = await api.get(`/reports/inventory?${params.toString()}`);
      return response.data.data; // API returns { success, data, timestamp }
    },
    enabled: activeTab === "overview" && Object.keys(filters).length > 0,
  });

  // Fetch stock flow report (Stock Flow tab)
  const { data: stockFlowData, isLoading: isLoadingStockFlow } = useQuery({
    queryKey: ["inventory-report-stock-flow", filters],
    queryFn: async () => {
      if (activeTab !== "stock-flow") return null;
      const params = new URLSearchParams();
      if (filters.fromDate) params.append("fromDate", filters.fromDate);
      if (filters.toDate) params.append("toDate", filters.toDate);
      if (filters.warehouseId) params.append("warehouseId", filters.warehouseId.toString());
      if (filters.categoryId) params.append("categoryId", filters.categoryId.toString());
      if (filters.productType) params.append("productType", filters.productType);

      const response = await api.get(`/reports/inventory/stock-flow?${params.toString()}`);
      return response.data.data; // API returns { success, data, timestamp }
    },
    enabled: activeTab === "stock-flow",
  });

  // Fetch batch expiry report (Batch Expiry tab)
  const { data: batchExpiryData, isLoading: isLoadingBatchExpiry } = useQuery({
    queryKey: ["inventory-report-batch-expiry", filters],
    queryFn: async () => {
      if (activeTab !== "batch-expiry") return null;
      const params = new URLSearchParams();
      if (filters.warehouseId) params.append("warehouseId", filters.warehouseId.toString());
      if (filters.categoryId) params.append("categoryId", filters.categoryId.toString());
      if (filters.productType) params.append("productType", filters.productType);

      const response = await api.get(`/reports/inventory/batch-expiry?${params.toString()}`);
      return response.data.data; // API returns { success, data, timestamp }
    },
    enabled: activeTab === "batch-expiry",
  });

  const handleFilterChange = (newFilters: ReportFilters) => {
    setFilters(newFilters);
  };

  const handleExport = () => {
    // TODO: Implement export logic
    alert("Export functionality coming soon!");
  };

  const isLoading =
    isLoadingInventory || isLoadingStockFlow || isLoadingBatchExpiry;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          📊 Báo Cáo Tồn Kho & Giá Trị Kho
        </h1>
        <p className="mt-2 text-gray-600 dark:text-gray-400">
          Theo dõi tình hình tồn kho, giá trị kho, nhập-xuất theo kỳ, và hạn sử dụng lô hàng
        </p>
      </div>

      {/* Filter Bar */}
      <InventoryFilterBar
        onFilterChange={handleFilterChange}
        warehouses={filterData?.warehouses}
        categories={filterData?.categories}
        isLoading={isLoading}
        onExport={handleExport}
      />

      {/* Tabs */}
      <div className="border-b border-gray-200 dark:border-gray-700">
        <div className="flex gap-4 sm:gap-8">
          <button
            onClick={() => setActiveTab("overview")}
            className={`flex items-center gap-2 border-b-2 px-1 py-3 font-medium text-sm transition-colors ${
              activeTab === "overview"
                ? "border-blue-500 text-blue-600 dark:text-blue-400"
                : "border-transparent text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-300"
            }`}
          >
            <FileText className="h-4 w-4" />
            Tổng Quan
          </button>
          <button
            onClick={() => setActiveTab("stock-flow")}
            className={`flex items-center gap-2 border-b-2 px-1 py-3 font-medium text-sm transition-colors ${
              activeTab === "stock-flow"
                ? "border-blue-500 text-blue-600 dark:text-blue-400"
                : "border-transparent text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-300"
            }`}
          >
            <FileText className="h-4 w-4" />
            Nhập-Xuất-Tồn
          </button>
          <button
            onClick={() => setActiveTab("batch-expiry")}
            className={`flex items-center gap-2 border-b-2 px-1 py-3 font-medium text-sm transition-colors ${
              activeTab === "batch-expiry"
                ? "border-blue-500 text-blue-600 dark:text-blue-400"
                : "border-transparent text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-300"
            }`}
          >
            <FileText className="h-4 w-4" />
            Hạn Sử Dụng
          </button>
        </div>
      </div>

      {/* Content by Tab */}
      {activeTab === "overview" && (
        <div className="space-y-6">
          {!inventoryData?.data && !isLoading && Object.keys(filters).length === 0 && (
            <div className="rounded-lg border border-blue-200 bg-blue-50 p-4 dark:border-blue-900 dark:bg-blue-900/20">
              <div className="flex gap-3">
                <AlertCircle className="h-5 w-5 flex-shrink-0 text-blue-600 dark:text-blue-400" />
                <div>
                  <p className="font-semibold text-blue-900 dark:text-blue-300">
                    💡 Hướng dẫn sử dụng
                  </p>
                  <p className="mt-1 text-sm text-blue-800 dark:text-blue-400">
                    Vui lòng chọn bộ lọc và nhấn "Áp dụng" để xem báo cáo
                  </p>
                </div>
              </div>
            </div>
          )}

          {inventoryData && (
            <>
              {/* KPI Cards */}
              <InventoryKPICards
                totalValue={inventoryData.summary?.totalValue || 0}
                totalSKUs={inventoryData.summary?.totalItems || 0}
                lowStockCount={inventoryData.summary?.lowStockItems || 0}
                outOfStockCount={inventoryData.summary?.outOfStockItems || 0}
                reservedQuantity={inventoryData.summary?.reservedQuantity || 0}
                capacityUsage={inventoryData.summary?.capacityUsage || 0}
                isLoading={isLoading}
              />

              {/* Charts */}
              <InventoryCharts
                byType={inventoryData.byType || []}
                topProducts={inventoryData.topProducts || []}
                flowByDay={inventoryData.flowByDay}
                isLoading={isLoading}
              />

              {/* Main Data Table */}
              <InventoryDataTable
                data={inventoryData.data?.map((item: any) => ({
                  productId: item.productId,
                  sku: item.sku,
                  productName: item.productName,
                  unit: item.unit,
                  imageUrl: item.imageUrl,
                  beginningQuantity: 0, // From stock flow calculation
                  importQuantity: 0,
                  exportQuantity: 0,
                  endingQuantity: item.quantity,
                  availableQuantity: item.availableQuantity,
                  reservedQuantity: item.reservedQuantity,
                  minStockLevel: item.minStockLevel,
                  unitPrice: item.unitPrice,
                  totalValue: item.totalValue,
                  status:
                    item.availableQuantity === 0
                      ? "critical"
                      : item.availableQuantity < item.minStockLevel
                        ? "low"
                        : "safe",
                  categoryName: item.categoryName,
                  warehouseName: item.warehouseName,
                })) || []}
                isLoading={isLoading}
                onExport={handleExport}
                showStockFlow={false}
              />
            </>
          )}
        </div>
      )}

      {activeTab === "stock-flow" && (
        <div className="space-y-6">
          {!stockFlowData && !isLoading && (
            <div className="rounded-lg border border-blue-200 bg-blue-50 p-4 dark:border-blue-900 dark:bg-blue-900/20">
              <div className="flex gap-3">
                <AlertCircle className="h-5 w-5 flex-shrink-0 text-blue-600 dark:text-blue-400" />
                <div>
                  <p className="font-semibold text-blue-900 dark:text-blue-300">
                    📅 Chọn khoảng thời gian
                  </p>
                  <p className="mt-1 text-sm text-blue-800 dark:text-blue-400">
                    Vui lòng chọn từ ngày - đến ngày và nhấn "Áp dụng" để xem báo cáo nhập-xuất-tồn
                  </p>
                </div>
              </div>
            </div>
          )}

          {stockFlowData && (
            <InventoryDataTable
              data={stockFlowData?.map((item: any) => ({
                productId: item.productId,
                sku: item.sku,
                productName: item.productName,
                unit: item.unit || "",
                beginningQuantity: item.beginningQuantity,
                importQuantity: item.importQuantity,
                exportQuantity: item.exportQuantity,
                endingQuantity: item.endingQuantity,
                availableQuantity: item.endingQuantity,
                reservedQuantity: 0,
                minStockLevel: 0,
                unitPrice: 0,
                totalValue: 0,
                status: "safe",
                categoryName: item.categoryName,
              })) || []}
              isLoading={isLoading}
              onExport={handleExport}
              showStockFlow={true}
            />
          )}
        </div>
      )}

      {activeTab === "batch-expiry" && (
        <BatchExpiryReport
          data={batchExpiryData || []}
          isLoading={isLoading}
          onExport={handleExport}
        />
      )}
    </div>
  );
}
