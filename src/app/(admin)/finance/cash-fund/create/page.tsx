"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/ui/button/Button";
import { ArrowLeft, Save } from "lucide-react";
import { SimpleDatePicker } from "@/components/form/SimpleDatePicker";
import { formatCurrency } from "@/lib/utils";
import toast from "react-hot-toast";

export default function CreateCashFundPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    fundDate: "",
    openingBalance: 0,
    notes: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === "openingBalance" ? parseFloat(value) || 0 : value,
    }));
  };

  const handleDateChange = (date: string) => {
    setFormData((prev) => ({
      ...prev,
      fundDate: date,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.fundDate) {
      toast.error("Vui lòng chọn ngày quỹ");
      return;
    }

    setIsSubmitting(true);
    try {
      // TODO: Call API to create cash fund
      // const response = await createCashFund(formData);
      // if (response.success) {
      //   toast.success("Tạo quỹ tiền mặt thành công");
      //   router.push(`/finance/cash-fund/${formData.fundDate}`);
      // }
      console.log("Create cash fund:", formData);
      toast.success("Tạo quỹ tiền mặt thành công");
      router.push("/finance/cash-fund");
    } catch (error: any) {
      toast.error(error?.message || "Lỗi khi tạo quỹ tiền mặt");
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => router.back()}
          className="rounded-lg border border-gray-300 p-2 hover:bg-gray-50 dark:border-gray-600 dark:hover:bg-gray-800"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Tạo quỹ tiền mặt mới</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Lập quỹ tiền mặt mới cho một ngày
          </p>
        </div>
      </div>

      {/* Form Card */}
      <form onSubmit={handleSubmit} className="rounded-lg border border-gray-200 bg-white p-8 dark:border-gray-700 dark:bg-gray-800">
        <div className="space-y-6">
          {/* Basic Information */}
          <div>
            <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">
              Thông tin cơ bản
            </h2>

            <div className="grid gap-6 sm:grid-cols-2">
              {/* Fund Date */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Ngày quỹ <span className="text-red-500">*</span>
                </label>
                <SimpleDatePicker
                  value={formData.fundDate}
                  onChange={handleDateChange}
                  placeholder="Chọn ngày quỹ"
                />
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                  Chọn ngày để tạo quỹ tiền mặt
                </p>
              </div>

              {/* Opening Balance */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Số dư đầu kỳ (VND)
                </label>
                <input
                  type="number"
                  name="openingBalance"
                  value={formData.openingBalance}
                  onChange={handleChange}
                  placeholder="0"
                  min="0"
                  step="1000"
                  className="w-full rounded-lg border border-gray-300 px-4 py-2.5 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                />
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                  Số dư tiền mặt đầu ngày (lấy từ số dư cuối ngày trước)
                </p>
              </div>
            </div>
          </div>

          {/* Notes */}
          <div>
            <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">
              Ghi chú
            </h2>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Ghi chú (tùy chọn)
              </label>
              <textarea
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                placeholder="Nhập ghi chú..."
                rows={4}
                className="w-full rounded-lg border border-gray-300 px-4 py-2.5 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              />
              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                Thêm ghi chú về quỹ tiền mặt nếu cần
              </p>
            </div>
          </div>

          {/* Summary */}
          <div className="rounded-lg bg-blue-50 p-4 dark:bg-blue-900/20">
            <p className="text-sm text-blue-900 dark:text-blue-300">
              <strong>Ghi chú:</strong> Hệ thống sẽ tự động lập phiếu thu/chi cho ngày này khi bạn lập thêm phiếu. Số dư cuối kỳ sẽ được tính toán từ: Số dư đầu + Tổng thu - Tổng chi
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-8 flex justify-end gap-3 border-t border-gray-200 pt-6 dark:border-gray-700">
          <Button
            type="button"
            variant="outline"
            size="md"
            onClick={() => router.back()}
            disabled={isSubmitting}
          >
            Hủy
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="md"
            disabled={isSubmitting}
            isLoading={isSubmitting}
            icon={<Save className="h-4 w-4" />}
          >
            {isSubmitting ? "Đang lưu..." : "Tạo quỹ"}
          </Button>
        </div>
      </form>
    </div>
  );
}
