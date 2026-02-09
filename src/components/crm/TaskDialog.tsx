"use client";

import React, { useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { Modal } from "@/components/ui/modal";
import Button from "@/components/ui/button/Button";
import { CreateTaskDto, CrmTask, TaskStatus } from "@/types/crm.types";

interface TaskDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CreateTaskDto | Partial<CrmTask>) => void;
  initialData?: CrmTask | null;
  isSubmitting?: boolean;
}

type TaskFormData = CreateTaskDto & { status?: TaskStatus };

const TaskDialog: React.FC<TaskDialogProps> = ({
  isOpen,
  onClose,
  onSubmit,
  initialData,
  isSubmitting = false,
}) => {
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<TaskFormData>({
    defaultValues: {
      title: "",
      description: "",
      priority: "medium",
      type: "call",
      customerId: 0,
      status: "pending",
    },
  });

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        setValue("title", initialData.title);
        setValue("description", initialData.description);
        setValue("priority", initialData.priority);
        setValue("status", initialData.status);
        setValue("type", initialData.type);
        setValue("customerId", initialData.customerId);
        
        // Format hiển thị lên input (YYYY-MM-DDTHH:mm)
        if (initialData.dueDate) {
            const date = new Date(initialData.dueDate);
            // Lưu ý: Cắt chuỗi để phù hợp với input datetime-local
            // Cách này sẽ lấy giờ theo UTC gốc, nếu muốn hiển thị giờ địa phương cần chỉnh lại logic timezone
            const formattedDate = date.toISOString().slice(0, 16); 
            setValue("dueDate", formattedDate);
        }
      } else {
        reset({
          title: "",
          description: "",
          priority: "medium",
          type: "call",
          customerId: 0,
          status: "pending",
          dueDate: "",
        });
      }
    }
  }, [initialData, setValue, reset, isOpen]);

  // --- PHẦN SỬA ĐỔI QUAN TRỌNG Ở ĐÂY ---
  const handleFormSubmit = (data: TaskFormData) => {
    // 1. Convert customerId sang number
    // 2. Convert dueDate sang ISO String (có Z ở cuối) để Backend Zod chấp nhận
    
    let formattedDueDate = data.dueDate;
    if (data.dueDate) {
        // data.dueDate từ input là: "2024-02-10T14:30"
        const dateObj = new Date(data.dueDate); 
        // toISOString() sẽ trả về: "2024-02-10T07:30:00.000Z" (nếu là GMT+7)
        formattedDueDate = dateObj.toISOString(); 
    }

    const formattedData = {
        ...data,
        customerId: Number(data.customerId),
        dueDate: formattedDueDate,
    };
    
    onSubmit(formattedData);
  };
  // --------------------------------------

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      className="!max-w-2xl w-full h-auto flex flex-col p-0 overflow-hidden"
    >
      <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4 dark:border-gray-700 bg-white dark:bg-gray-800">
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            {initialData ? "Cập nhật nhiệm vụ" : "Tạo nhiệm vụ CSKH mới"}
          </h2>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            {initialData ? "Chỉnh sửa thông tin nhiệm vụ hiện tại" : "Lên lịch chăm sóc khách hàng"}
          </p>
        </div>
      </div>

      <div className="p-6 bg-gray-50 dark:bg-gray-900/50 overflow-y-auto max-h-[70vh]">
        <form id="task-form" onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
          
          {/* Title */}
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Tiêu đề nhiệm vụ <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
              placeholder="Ví dụ: Gọi điện xác nhận..."
              {...register("title", { required: "Vui lòng nhập tiêu đề" })}
            />
            {errors.title && (
              <p className="mt-1 text-xs text-red-500">{errors.title.message}</p>
            )}
          </div>

          {/* Type & Priority */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Loại nhiệm vụ <span className="text-red-500">*</span>
              </label>
              <select
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                {...register("type")}
              >
                <option value="call">Gọi điện (Call)</option>
                <option value="email">Gửi Email</option>
                <option value="meeting">Gặp mặt (Meeting)</option>
                <option value="other">Khác</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Độ ưu tiên
              </label>
              <select
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                {...register("priority")}
              >
                <option value="low">Thấp</option>
                <option value="medium">Trung bình</option>
                <option value="high">Cao</option>
              </select>
            </div>
          </div>

          {/* Customer & DueDate */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Khách hàng <span className="text-red-500">*</span>
              </label>
              {/* TODO: Nên thay bằng SearchableSelect lấy data từ API Customers */}
              <select
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                {...register("customerId", { required: "Vui lòng chọn khách hàng" })}
              >
                <option value="">-- Chọn khách hàng --</option>
                <option value="1">Nguyễn Văn A</option>
                <option value="2">Trần Thị B</option>
                <option value="3">Công ty ABC</option>
              </select>
              {errors.customerId && (
                <p className="mt-1 text-xs text-red-500">{errors.customerId.message}</p>
              )}
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Hạn hoàn thành <span className="text-red-500">*</span>
              </label>
              <input
                type="datetime-local"
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                {...register("dueDate", { required: "Vui lòng chọn hạn hoàn thành" })}
              />
              {errors.dueDate && (
                <p className="mt-1 text-xs text-red-500">{errors.dueDate.message}</p>
              )}
            </div>
          </div>

          {/* Status (Only for Edit) */}
          {initialData && (
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Trạng thái
              </label>
              <select
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                {...register("status")}
              >
                <option value="pending">Chờ xử lý</option>
                <option value="in_progress">Đang thực hiện</option>
                <option value="completed">Hoàn thành</option>
                <option value="cancelled">Hủy bỏ</option>
              </select>
            </div>
          )}

          {/* Description */}
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Mô tả chi tiết
            </label>
            <textarea
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white"
              placeholder="Nội dung công việc..."
              rows={3}
              {...register("description")}
            />
          </div>
        </form>
      </div>

      {/* Footer Actions */}
      <div className="flex items-center justify-end gap-3 border-t border-gray-200 px-6 py-4 dark:border-gray-700 bg-white dark:bg-gray-800">
        <Button variant="outline" onClick={onClose} type="button" disabled={isSubmitting}>
          Hủy bỏ
        </Button>
        <Button variant="primary" type="submit" form="task-form" disabled={isSubmitting}>
          {isSubmitting ? "Đang xử lý..." : initialData ? "Cập nhật" : "Tạo mới"}
        </Button>
      </div>
    </Modal>
  );
};

export default TaskDialog;