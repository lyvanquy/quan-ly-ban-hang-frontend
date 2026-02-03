import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { Modal } from "@/components/ui/modal";
import InputField from "@/components/form/input/InputField";
import TextArea from "@/components/form/input/TextArea";
import Button from "@/components/ui/button/Button";
import { CreateTicketDto, Ticket, TicketPriority, TicketStatus } from "@/types/crm.types"; // Ensure paths are correct

interface TicketDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CreateTicketDto | Partial<Ticket>) => void;
  initialData?: Ticket | null;
  isSubmitting?: boolean;
}

const TicketDialog: React.FC<TicketDialogProps> = ({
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
  } = useForm<CreateTicketDto & { status?: TicketStatus }>({
    defaultValues: {
      title: "",
      description: "",
      priority: "medium",
      customerId: 0, 
    },
  });

  useEffect(() => {
    if (initialData) {
      setValue("title", initialData.title);
      setValue("description", initialData.description);
      setValue("priority", initialData.priority);
      setValue("status", initialData.status);
      setValue("customerId", initialData.customerId);
      // Set assignedToId if you implement that field
    } else {
        reset({
            title: "",
            description: "",
            priority: "medium",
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
      title={initialData ? "Cập nhật phiếu hỗ trợ" : "Tạo phiếu hỗ trợ mới"}
      size="lg"
    >
      <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
        {/* Title */}
        <InputField
          label="Tiêu đề"
          placeholder="Nhập tiêu đề phiếu..."
          error={errors.title?.message}
          required
          {...register("title", { required: "Vui lòng nhập tiêu đề" })}
        />

        {/* Customer & Priority Row */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {/* Mock Customer Select - Replace with true Select later */}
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
              <option value="urgent">Khẩn cấp</option>
            </select>
          </div>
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
              <option value="open">Mới</option>
              <option value="in_progress">Đang xử lý</option>
              <option value="resolved">Đã giải quyết</option>
              <option value="closed">Đóng</option>
            </select>
          </div>
        )}

        {/* Description */}
        <TextArea
          label="Mô tả chi tiết"
          placeholder="Mô tả vấn đề..."
          rows={4}
          error={errors.description?.message}
          {...register("description", { required: "Vui lòng nhập mô tả" })}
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

export default TicketDialog;
