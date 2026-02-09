"use client";

import React from "react";
import { Modal } from "@/components/ui/modal";
// SỬA: Import từ cùng thư mục
import CustomerForm from "./CustomerForm"; 
import { useCreateCustomer, useUpdateCustomer } from "@/hooks/api";
import { Customer } from "@/types";
import { CreateCustomerInput, UpdateCustomerInput } from "@/lib/validations";
import { toast } from "react-hot-toast";

interface CustomerDialogProps {
  isOpen: boolean;
  onClose: () => void;
  customer?: Customer | null; // Nếu null là mode Create, có dữ liệu là mode Edit
}

export function CustomerDialog({
  isOpen,
  onClose,
  customer,
}: CustomerDialogProps) {
  const createCustomer = useCreateCustomer();
  const updateCustomer = useUpdateCustomer();

  const isEdit = !!customer;
  const isLoading = createCustomer.isPending || updateCustomer.isPending;

  const handleSubmit = async (data: CreateCustomerInput | UpdateCustomerInput) => {
    try {
      if (isEdit && customer) {
        await updateCustomer.mutateAsync({
          id: customer.id,
          data: data as UpdateCustomerInput,
        });
        toast.success("Cập nhật khách hàng thành công");
      } else {
        await createCustomer.mutateAsync(data as CreateCustomerInput);
        toast.success("Thêm khách hàng mới thành công");
      }
      onClose();
    } catch (error: any) {
      console.error("Failed to save customer:", error);
      // Toast lỗi thường được handle trong hooks, nếu chưa thì uncomment dòng dưới:
      // toast.error(error?.message || "Có lỗi xảy ra");
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      // Điều chỉnh kích thước modal phù hợp với form dài
      className="!max-w-4xl w-full h-[90vh] flex flex-col p-0 overflow-hidden"
    >
      <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4 dark:border-gray-700 bg-white dark:bg-gray-800">
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            {isEdit ? "Cập nhật thông tin khách hàng" : "Thêm khách hàng mới"}
          </h2>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            {isEdit
              ? `Cập nhật thông tin cho khách hàng: ${customer.customerName}`
              : "Điền thông tin bên dưới để tạo khách hàng mới"}
          </p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto bg-gray-50 dark:bg-gray-900/50 p-4 sm:p-6">
        <CustomerForm
          customer={customer || undefined}
          isEdit={isEdit}
          onSubmit={handleSubmit}
          onCancel={onClose}
          isLoading={isLoading}
        />
      </div>
    </Modal>
  );
}