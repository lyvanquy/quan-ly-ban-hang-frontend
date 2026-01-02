"use client";

import React, { useState } from "react";
import { useForm, SubmitHandler } from "react-hook-form"; // ✅ Import thêm SubmitHandler
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, FileText, User, UserCheck, Calendar } from "lucide-react";

// Import Schema
import { syncDebtSchema, SyncDebtForm } from "@/lib/validations/debt-reconciliation.schema";

import { useCustomers } from "@/hooks/api/useCustomers";
import { useSuppliers } from "@/hooks/api/useSuppliers";
import { useUsers } from "@/hooks/api/useUsers";
import Button from "@/components/ui/button/Button";

interface Props {
  onSubmit: (data: SyncDebtForm) => void;
  onCancel: () => void;
  loading: boolean;
  mode?: 'SNAP' | 'FULL'; 
}

export default function ReconciliationForm({ onSubmit, onCancel, loading, mode = 'SNAP' }: Props) {
  const [entityType, setEntityType] = useState<"customer" | "supplier">("customer");

  const { data: customersData } = useCustomers({ status: "active", limit: 100 } as any);
  const { data: suppliersData } = useSuppliers({ status: "active", limit: 100 } as any);
  const { data: usersResponse } = useUsers({ status: "active", limit: 100 });

  const customers = Array.isArray(customersData?.data) ? customersData.data : [];
  const suppliers = Array.isArray(suppliersData?.data) ? suppliersData.data : [];
  const users = Array.isArray(usersResponse?.data) ? usersResponse.data : [];

  // ✅ FIX QUAN TRỌNG: Thêm <SyncDebtForm> vào useForm để handleSubmit hiểu đúng kiểu
  const { register, handleSubmit, setValue, formState: { errors } } = useForm<SyncDebtForm>({ 
    resolver: zodResolver(syncDebtSchema) as any, 
    defaultValues: {
      year: new Date().getFullYear(),
      notes: "",
      assignedUserId: undefined, 
      customerId: undefined,
      supplierId: undefined,
    }
  });

  const handleTypeChange = (type: "customer" | "supplier") => {
    setEntityType(type);
    setValue("customerId", undefined);
    setValue("supplierId", undefined);
  };

  // ✅ FIX: Định nghĩa kiểu data chính xác với SubmitHandler
  const onFormSubmit: SubmitHandler<SyncDebtForm> = (data) => {
    // Xử lý assignedUserId: undefined nếu ko chọn
    let cleanAssignedUserId: number | undefined = data.assignedUserId;
    if (!cleanAssignedUserId || isNaN(Number(cleanAssignedUserId))) {
        cleanAssignedUserId = undefined;
    }

    const payload: SyncDebtForm = {
        ...data,
        assignedUserId: cleanAssignedUserId,
        // Chỉ gửi ID của loại đang chọn
        customerId: entityType === 'customer' ? data.customerId : undefined,
        supplierId: entityType === 'supplier' ? data.supplierId : undefined,
    };

    console.log(`🚀 [${mode}] Payload:`, payload);
    onSubmit(payload);
  };

  const isSnap = mode === 'SNAP';
  const submitLabel = isSnap ? "Cập nhật ngay" : "Gửi lệnh sửa lỗi";
  const submitColor = isSnap 
    ? "bg-blue-600 hover:bg-blue-700" 
    : "bg-orange-600 hover:bg-orange-700";
  
  const infoMessage = isSnap 
    ? "Hệ thống sẽ tính toán lại số liệu cho năm đã chọn dựa trên giao dịch hiện tại."
    : "Hệ thống sẽ quét lại toàn bộ lịch sử giao dịch từ quá khứ (Process nặng).";

  return (
    <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-5">
      
      {/* 1. Entity Type Selection */}
      <div>
        <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
          Đối tượng <span className="text-red-500">*</span>
        </label>
        <div className="flex p-1 bg-gray-100 rounded-lg dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
          <button
            type="button"
            onClick={() => handleTypeChange("customer")}
            className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-all duration-200 ${
              entityType === "customer" 
                ? "bg-white shadow-sm text-blue-600 dark:bg-gray-700 dark:text-blue-400" 
                : "text-gray-500 hover:text-gray-700 dark:text-gray-400"
            }`}
          >
            Khách hàng
          </button>
          <button
            type="button"
            onClick={() => handleTypeChange("supplier")}
            className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-all duration-200 ${
              entityType === "supplier" 
                ? "bg-white shadow-sm text-blue-600 dark:bg-gray-700 dark:text-blue-400" 
                : "text-gray-500 hover:text-gray-700 dark:text-gray-400"
            }`}
          >
            Nhà cung cấp
          </button>
        </div>
      </div>

      {/* 2. Partner Selection Dropdown */}
      <div>
        <label className="block text-sm font-medium mb-1.5 text-gray-700 dark:text-gray-300">
          {entityType === "customer" ? "Chọn Khách hàng" : "Chọn Nhà cung cấp"} <span className="text-red-500">*</span>
        </label>
        <div className="relative">
            <User className="absolute left-3 top-2.5 h-4 w-4 text-gray-400 pointer-events-none" />
            
            {entityType === "customer" ? (
            <select
                {...register("customerId", { valueAsNumber: true })}
                className="w-full pl-9 pr-3 py-2 rounded-md border border-gray-300 bg-white text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none dark:bg-gray-800 dark:border-gray-700 dark:text-white"
                disabled={loading}
            >
                <option value="">-- Chọn khách hàng --</option>
                {customers.map((c: any) => (
                <option key={c.id} value={c.id}>
                    {c.customerName} {c.phone ? `- ${c.phone}` : ""}
                </option>
                ))}
            </select>
            ) : (
            <select
                {...register("supplierId", { valueAsNumber: true })}
                className="w-full pl-9 pr-3 py-2 rounded-md border border-gray-300 bg-white text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none dark:bg-gray-800 dark:border-gray-700 dark:text-white"
                disabled={loading}
            >
                <option value="">-- Chọn nhà cung cấp --</option>
                {suppliers.map((s: any) => (
                <option key={s.id} value={s.id}>
                    {s.supplierName}
                </option>
                ))}
            </select>
            )}
        </div>
        
        {errors.customerId && <p className="text-red-500 text-xs mt-1">{errors.customerId?.message}</p>}
        {errors.supplierId && <p className="text-red-500 text-xs mt-1">{errors.supplierId?.message}</p>}
      </div>

      {/* 3. Fiscal Year */}
      <div>
        <label className="block text-sm font-medium mb-1.5 text-gray-700 dark:text-gray-300">
          Năm tài chính <span className="text-red-500">*</span>
        </label>
        <div className="relative">
            <Calendar className="absolute left-3 top-2.5 h-4 w-4 text-gray-400 pointer-events-none" />
            <input 
              type="number"
              {...register("year", { valueAsNumber: true })}
              className="w-full pl-9 pr-3 py-2 rounded-md border border-gray-300 bg-white text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none dark:bg-gray-800 dark:border-gray-700 dark:text-white"
              disabled={loading}
            />
        </div>
        {errors.year && <p className="text-red-500 text-xs mt-1">{errors.year?.message}</p>}
      </div>

      {/* 4. Assigned User */}
      <div>
        <label className="block text-sm font-medium mb-1.5 text-gray-700 dark:text-gray-300">
          Người phụ trách (Tùy chọn)
        </label>
        <div className="relative">
            <UserCheck className="absolute left-3 top-2.5 h-4 w-4 text-gray-400 pointer-events-none" />
            <select
                {...register("assignedUserId", { valueAsNumber: true })}
                className="w-full pl-9 pr-3 py-2 rounded-md border border-gray-300 bg-white text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none dark:bg-gray-800 dark:border-gray-700 dark:text-white"
                disabled={loading}
            >
                <option value="">-- Mặc định --</option>
                {users.map((u: any) => (
                <option key={u.id} value={u.id}>
                    {u.fullName || u.username} ({u.role?.name || "Staff"})
                </option>
                ))}
            </select>
        </div>
      </div>

      {/* 5. Notes */}
      <div>
        <label className="block text-sm font-medium mb-1.5 text-gray-700 dark:text-gray-300">
          Ghi chú (Tùy chọn)
        </label>
        <div className="relative">
            <FileText className="absolute left-3 top-3 h-4 w-4 text-gray-400 pointer-events-none" />
            <textarea
            {...register("notes")}
            rows={3}
            className="w-full pl-9 pr-3 py-2 rounded-md border border-gray-300 bg-white text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none dark:bg-gray-800 dark:border-gray-700 dark:text-white"
            placeholder="Ghi chú nội bộ..."
            disabled={loading}
            />
        </div>
      </div>

      {/* 6. Info Box */}
      <div className={`flex gap-3 p-3 rounded-md border text-xs ${
         isSnap 
          ? "bg-blue-50 border-blue-100 text-blue-700 dark:bg-blue-900/20 dark:border-blue-800 dark:text-blue-300"
          : "bg-orange-50 border-orange-100 text-orange-700"
      }`}>
        <AlertCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />
        <div className="space-y-1">
            <p className="font-semibold">{isSnap ? "Chế độ Cập nhật nhanh:" : "Chế độ Sửa lỗi hệ thống:"}</p>
            <p>{infoMessage}</p>
        </div>
      </div>

      {/* 7. Buttons */}
      <div className="flex justify-end gap-3 pt-4 border-t border-gray-100 dark:border-gray-700">
        <Button 
          type="button" 
          variant="outline" 
          onClick={onCancel} 
          disabled={loading}
        >
          Hủy bỏ
        </Button>
        <Button 
          type="submit" 
          isLoading={loading}
          className={`${submitColor} text-white shadow-sm transition-colors`}
        >
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}