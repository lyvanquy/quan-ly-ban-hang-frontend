"use client";

import React from "react";
import { Lock } from "lucide-react";
import { formatCurrencyVND } from "@/types/report.types";
import type { FinancialReport } from "@/types/report.types";
import ReportCard from "./ReportCard";

interface FinancialCashLedgerProps {
  data: FinancialReport;
  isLoading?: boolean;
}

export default function FinancialCashLedger({ data, isLoading = false }: FinancialCashLedgerProps) {
  if (isLoading) {
    return (
      <div className="h-96 animate-pulse rounded-lg border border-gray-200 bg-gray-100 dark:border-gray-700 dark:bg-gray-700" />
    );
  }

  if (!data.cashLedger?.length) {
    return (
      <ReportCard title="Sổ Quỹ (Cash Book)">
        <p className="text-center text-sm text-gray-500 py-8">Không có dữ liệu giao dịch</p>
      </ReportCard>
    );
  }

  return (
    <ReportCard title="Sổ Quỹ (Cash Book) - Dùng để Đối soát Hàng ngày">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
          <thead className="bg-gray-50 dark:bg-gray-800">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
                Ngày
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
                Mã chứng từ
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
                Diễn giải
              </th>
              <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
                Thu
              </th>
              <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
                Chi
              </th>
              <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
                Tồn
              </th>
              <th className="px-4 py-3 text-center text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
                Trạng thái
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 bg-white dark:divide-gray-700 dark:bg-gray-800">
            {data.cashLedger.map((entry) => (
              <tr
                key={entry.id}
                className={`hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors ${
                  entry.isLocked ? "bg-gray-50/50 dark:bg-gray-700/50" : ""
                }`}
              >
                <td className="whitespace-nowrap px-4 py-3 text-sm font-medium text-gray-900 dark:text-white">
                  {entry.date}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-600 dark:text-gray-400">
                  <code className="rounded bg-gray-100 px-2 py-1 text-xs dark:bg-gray-700">{entry.code}</code>
                </td>
                <td className="px-4 py-3 text-sm text-gray-900 dark:text-white max-w-xs truncate">
                  {entry.description}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-right text-sm font-medium text-green-600 dark:text-green-400">
                  {entry.inflow > 0 ? formatCurrencyVND(entry.inflow) : "-"}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-right text-sm font-medium text-red-600 dark:text-red-400">
                  {entry.outflow > 0 ? formatCurrencyVND(entry.outflow) : "-"}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-right text-sm font-semibold text-gray-900 dark:text-white">
                  {formatCurrencyVND(entry.balance)}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-center">
                  <div className="flex items-center justify-center gap-2">
                    <span
                      className={`inline-block px-2 py-1 rounded text-xs font-medium ${
                        entry.status === "approved"
                          ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300"
                          : "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300"
                      }`}
                    >
                      {entry.status === "approved" ? "✅ Duyệt" : "⏳ Nháp"}
                    </span>
                    {entry.isLocked && (
                      <Lock className="h-4 w-4 text-gray-400 dark:text-gray-500" title="Đã khóa sổ" />
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-4 flex items-center justify-between rounded-lg bg-blue-50 p-3 dark:bg-blue-900/20">
        <p className="text-xs text-blue-700 dark:text-blue-300">
          <strong>📌 Hướng dẫn:</strong> Các dòng được khóa sổ (🔒) không thể sửa đổi. Chỉ kế toán có thể duyệt giao dịch để
          khóa sổ hàng ngày.
        </p>
      </div>
    </ReportCard>
  );
}
