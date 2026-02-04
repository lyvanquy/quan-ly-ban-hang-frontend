import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Modal } from "@/components/ui/modal";
import InputField from "@/components/form/input/InputField";
import TextArea from "@/components/form/input/TextArea";
import Button from "@/components/ui/button/Button";
import SearchableSelect from "@/components/ui/SearchableSelect";
import { useCustomers } from "@/hooks/api/useCustomers";
import { createTicketSchema, updateTicketSchema, CreateTicketSchema } from "@/lib/validations/ticket.schema";
import { Ticket, TicketStatus } from "@/types/crm.types";

interface TicketDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CreateTicketSchema) => void;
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
    watch,
    formState: { errors },
  } = useForm<CreateTicketSchema>({
    resolver: zodResolver(initialData ? updateTicketSchema : createTicketSchema),
    defaultValues: {
      title: "",
      description: "",
      priority: "medium",
      status: "open",
    },
  });

  // Fetch customers for the dropdown
  const { data: customersData, isLoading: isLoadingCustomers } = useCustomers({
    page: 1,
    limit: 50, 
    status: 'active'
  });

  const customerOptions =
    customersData?.data?.map((c) => ({
      value: c.id,
      label: `${c.customerCode} - ${c.customerName}`,
    })) || [];

  const watchCustomerId = watch("customerId");

  useEffect(() => {
    if (isOpen) {
        if (initialData) {
            reset({
                title: initialData.title,
                description: initialData.description,
                priority: initialData.priority,
                status: initialData.status,
                customerId: initialData.customerId,
                assignedToId: initialData.assignedToId,
            });
        } else {
            reset({
                title: "",
                description: "",
                priority: "medium",
                status: "open",
                customerId: undefined, 
            });
        }
    }
  }, [initialData, reset, isOpen]);

  const handleFormSubmit = (data: CreateTicketSchema) => {
    onSubmit(data);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      className="max-w-3xl"
    >
      <div className="p-6">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
            {initialData ? "Cập nhật phiếu hỗ trợ" : "Tạo phiếu hỗ trợ mới"}
        </h2>

        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
        {/* Title */}
        <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Tiêu đề <span className="text-red-500">*</span>
            </label>
            <InputField
            placeholder="Nhập tiêu đề phiếu..."
            error={errors.title?.message}
            required
            {...register("title")}
            />
        </div>

        {/* Customer & Priority Row */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {/* Customer Select */}
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Khách hàng <span className="text-red-500">*</span>
            </label>
            <SearchableSelect
              options={customerOptions}
              value={watchCustomerId || ""}
              onChange={(val) => setValue("customerId", Number(val), { shouldValidate: true })}
              placeholder="Chọn khách hàng..."
              isLoading={isLoadingCustomers}
              isDisabled={!!initialData} // Disable changing customer on edit if desired, or allow it
            />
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
      </div>
    </Modal>
  );
};

export default TicketDialog;
