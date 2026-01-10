"use client";

import React from "react";
import { Wallet, TrendingUp, TrendingDown, DollarSign } from "lucide-react";
import { formatCurrencyVND } from "@/types/report.types";
import type { FinancialReport } from "@/types/report.types";

interface FinancialKPICardsProps {
  data: FinancialReport | null;
  isLoading?: boolean;
}

export default function FinancialKPICards({ data, isLoading = false }: FinancialKPICardsProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-40 animate-pulse rounded-lg border border-gray-200 bg-gray-100 dark:border-gray-700 dark:bg-gray-700"
          />
        ))}
      </div>
    );
  }

  if (!data) return null;

  const { summary } = data;

  // Determine balance color (warning if negative)
  const balanceColor = summary.currentBalance < 0 ? "text-red-600 dark:text-red-400" : "text-green-600 dark:text-green-400";

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {/* KPI 1: Tồn quỹ hiện tại */}
      <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
        <div className="flex items-start justify-between">
          <div className={`flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900/30`}>
            <Wallet className={`h-6 w-6 text-blue-600 dark:text-blue-400`} />
          </div>
        </div>
        <div className="mt-4">
          <p className="text-xs font-medium text-gray-600 dark:text-gray-400">Tồn quỹ hiện tại</p>
          <p className={`mt-2 text-2xl font-bold ${balanceColor}`}>{formatCurrencyVND(summary.currentBalance)}</p>
          <div className="mt-3 space-y-1 text-xs text-gray-500 dark:text-gray-400">
            <div>💵 Tiền mặt: {formatCurrencyVND(summary.cashInHand)}</div>
            <div>🏦 Tiền ngân hàng: {formatCurrencyVND(summary.bankDeposit)}</div>
          </div>
        </div>
      </div>

      {/* KPI 2: Tổng Thu */}
      <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
        <div className="flex items-start justify-between">
          <div className={`flex h-12 w-12 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30`}>
            <TrendingUp className={`h-6 w-6 text-green-600 dark:text-green-400`} />
          </div>
        </div>
        <div className="mt-4">
          <p className="text-xs font-medium text-gray-600 dark:text-gray-400">Tổng Thu</p>
          <p className="mt-2 text-2xl font-bold text-green-600 dark:text-green-400">
            {formatCurrencyVND(summary.totalInflow)}
          </p>
          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">💰 Tiền vào từ khách hàng</p>
        </div>
      </div>

      {/* KPI 3: Tổng Chi */}
      <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
        <div className="flex items-start justify-between">
          <div className={`flex h-12 w-12 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/30`}>
            <TrendingDown className={`h-6 w-6 text-red-600 dark:text-red-400`} />
          </div>
        </div>
        <div className="mt-4">
          <p className="text-xs font-medium text-gray-600 dark:text-gray-400">Tổng Chi</p>
          <p className="mt-2 text-2xl font-bold text-red-600 dark:text-red-400">
            {formatCurrencyVND(summary.totalOutflow)}
          </p>
          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">🔴 Tiền chi ra</p>
        </div>
      </div>

      {/* KPI 4: Lợi nhuận tạm tính */}
      <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
        <div className="flex items-start justify-between">
          <div className={`flex h-12 w-12 items-center justify-center rounded-full ${
            summary.netProfit >= 0 ? "bg-emerald-100 dark:bg-emerald-900/30" : "bg-orange-100 dark:bg-orange-900/30"
          }`}>
            <DollarSign className={`h-6 w-6 ${
              summary.netProfit >= 0
                ? "text-emerald-600 dark:text-emerald-400"
                : "text-orange-600 dark:text-orange-400"
            }`} />
          </div>
        </div>
        <div className="mt-4">
          <p className="text-xs font-medium text-gray-600 dark:text-gray-400">Lợi nhuận tạm tính</p>
          <p className={`mt-2 text-2xl font-bold ${
            summary.netProfit >= 0
              ? "text-emerald-600 dark:text-emerald-400"
              : "text-orange-600 dark:text-orange-400"
          }`}>
            {formatCurrencyVND(summary.netProfit)}
          </p>
          {summary.netProfit < 0 && (
            <p className="mt-1 text-xs text-orange-600 dark:text-orange-400">⚠️ Lỗ tạm tính</p>
          )}
        </div>
      </div>
    </div>
  );
}
