import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { Modal } from "@/components/ui/modal";
import InputField from "@/components/form/input/InputField";
import TextArea from "@/components/form/input/TextArea";
import Button from "@/components/ui/button/Button";
import { CreateTaskDto, CrmTask, TaskPriority, TaskStatus, TaskType } from "@/types/crm.types";

interface TaskDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CreateTaskDto | Partial<CrmTask>) => void;
  initialData?: CrmTask | null;
  isSubmitting?: boolean;
}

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
  } = useForm<CreateTaskDto & { status?: TaskStatus }>({
    defaultValues: {
      title: "",
      description: "",
      priority: "medium",
      type: "call",
      customerId: 0, 
    },
  });

  useEffect(() => {
    if (initialData) {
      setValue("title", initialData.title);
      setValue("description", initialData.description);
      setValue("priority", initialData.priority);
      setValue("status", initialData.status);
      setValue("type", initialData.type);
      setValue("customerId", initialData.customerId);
      // Format datetime-local string
      const date = new Date(initialData.dueDate);
      // Simplistic formatting for datetime-local input (YYYY-MM-DDTHH:mm)
      const formattedDate = date.toISOString().slice(0, 16);
      setValue("dueDate", formattedDate);

    } else {
        reset({
            title: "",
            description: "",
            priority: "medium",
            type: "call",
            customerId: 0,
        });
    }
  }, [initialData, setValue, reset, isOpen]);

  const handleFormSubmit = (data: any) => {
    onSubmit(data);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialData ? "Cập nhật nhiệm vụ" : "Tạo nhiệm vụ CSKH mới"}
      size="lg"
    >
      <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
        {/* Title */}
        <InputField
          label="Tiêu đề nhiệm vụ"
          placeholder="Ví dụ: Gọi điện xác nhận..."
          error={errors.title?.message}
          required
          {...register("title", { required: "Vui lòng nhập tiêu đề" })}
        />

        {/* Type & Priority */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Loại nhiệm vụ <span className="text-red-500">*</span>
            </label>
            <select
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-brand-500 focus:outline-none dark:border-gray-600 dark:bg-gray-800 dark:text-white"
              {...register("type")}
            >
              <option value="call">Gọi điện (Call)</option>
              <option value="email">Gửi Email</option>
              <option value="meeting">Gặp mặt (Meeting)</option>
              <option value="other">Khác</option>
            </select>
          </div>

          <div>
             <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Độ ưu tiên
            </label>
            <select
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-brand-500 focus:outline-none dark:border-gray-600 dark:bg-gray-800 dark:text-white"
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
                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Khách hàng <span className="text-red-500">*</span>
                </label>
                <select
                    className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-brand-500 focus:outline-none dark:border-gray-600 dark:bg-gray-800 dark:text-white"
                    {...register("customerId", { required: "Vui lòng chọn khách hàng" })}
                >
                    <option value="">-- Chọn khách hàng --</option>
                    <option value="101">Nguyễn Văn A</option>
                    <option value="102">Trần Thị B</option>
                    <option value="103">Lê Văn C</option>
                    <option value="105">Công ty ABC</option>
                </select>
                {errors.customerId && (
                    <p className="mt-1 text-xs text-red-500">{errors.customerId.message}</p>
                )}
            </div>

            <InputField
                label="Hạn hoàn thành"
                type="datetime-local"
                error={errors.dueDate?.message}
                required
                {...register("dueDate", { required: "Vui lòng chọn hạn hoàn thành" })}
            />
         </div>

        {/* Status (Only for Edit) */}
        {initialData && (
             <div>
             <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Trạng thái
            </label>
            <select
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-brand-500 focus:outline-none dark:border-gray-600 dark:bg-gray-800 dark:text-white"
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
        <TextArea
          label="Mô tả chi tiết"
          placeholder="Nội dung công việc..."
          rows={3}
          error={errors.description?.message}
          {...register("description")}
        />

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-4">
          <Button variant="ghost" onClick={onClose} type="button">
            Hủy bỏ
          </Button>
          <Button variant="primary" type="submit" loading={isSubmitting}>
            {initialData ? "Cập nhật" : "Tạo mới"}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default TaskDialog;
