"use client";

import React from "react";
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { formatCurrencyVND } from "@/types/report.types";
import type { FinancialReport } from "@/types/report.types";
import ReportCard from "./ReportCard";

interface FinancialChartsProps {
  data: FinancialReport;
  isLoading?: boolean;
}

const COLORS = ["#3b82f6", "#ef4444", "#f59e0b", "#8b5cf6"];

export default function FinancialCharts({ data, isLoading = false }: FinancialChartsProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="h-80 animate-pulse rounded-lg border border-gray-200 bg-gray-100 dark:border-gray-700 dark:bg-gray-700 lg:col-span-2" />
        <div className="h-80 animate-pulse rounded-lg border border-gray-200 bg-gray-100 dark:border-gray-700 dark:bg-gray-700" />
      </div>
    );
  }

  if (!data.cashFlowTrend?.length) {
    return (
      <div className="rounded-lg border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-800">
        <p className="text-center text-sm text-gray-500">Không có dữ liệu biểu đồ</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      {/* Chart 1: Cash Flow Trend (Area Chart) */}
      <ReportCard title="Dòng tiền Thu/Chi" className="lg:col-span-2">
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={data.cashFlowTrend}>
            <defs>
              <linearGradient id="colorInflow" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="colorOutflow" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis dataKey="date" stroke="#6b7280" style={{ fontSize: "12px" }} />
            <YAxis stroke="#6b7280" style={{ fontSize: "12px" }} />
            <Tooltip
              contentStyle={{ backgroundColor: "#1f2937", border: "1px solid #374151", borderRadius: "8px" }}
              labelStyle={{ color: "#f3f4f6" }}
              formatter={(value: any) => formatCurrencyVND(value)}
            />
            <Legend />
            <Area
              type="monotone"
              dataKey="inflow"
              stroke="#10b981"
              fillOpacity={1}
              fill="url(#colorInflow)"
              name="Tiền Thu"
            />
            <Area
              type="monotone"
              dataKey="outflow"
              stroke="#ef4444"
              fillOpacity={1}
              fill="url(#colorOutflow)"
              name="Tiền Chi"
            />
          </AreaChart>
        </ResponsiveContainer>
        <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
          💡 Khoảng cách giữa 2 đường biểu thị mức độ dự trữ tiền mặt
        </p>
      </ReportCard>

      {/* Chart 2: Expense Breakdown (Donut) */}
      <ReportCard title="Cơ cấu Chi phí">
        {data.expenseBreakdown?.length ? (
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={data.expenseBreakdown}
                dataKey="amount"
                nameKey="type"
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={2}
                label={({ type, percentage }) => `${type} ${percentage.toFixed(0)}%`}
              >
                {data.expenseBreakdown.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(value: any) => formatCurrencyVND(value)} />
            </PieChart>
          </ResponsiveContainer>
        ) : (
          <p className="text-center text-sm text-gray-500">Không có dữ liệu</p>
        )}
      </ReportCard>
    </div>
  );
}
