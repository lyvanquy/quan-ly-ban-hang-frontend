"use client";

import React, { useState } from "react";
import AppHeader from "@/layout/AppHeader"; 
// Note: AppHeader is often in layout, but sometimes we need page title. 
// Actually current layout seems to handle header. We just need content.
// Checking existing pages... Users Page usually has a header section.

import { Plus } from "lucide-react";
import Button from "@/components/ui/button/Button";
import TicketTable from "@/components/crm/TicketTable";
import TicketDialog from "@/components/crm/TicketDialog";
import { useTickets, useCreateTicket, useUpdateTicket } from "@/hooks/api/useCrm";
import { Ticket, CreateTicketDto } from "@/types/crm.types";
import toast from "react-hot-toast";

export default function TicketPage() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);

  // Api Hooks
  const { data: ticketData, isLoading } = useTickets();
  const createTicket = useCreateTicket();
  const updateTicket = useUpdateTicket();

  const handleOpenCreate = () => {
    setSelectedTicket(null);
    setIsDialogOpen(true);
  };

  const handleOpenEdit = (ticket: Ticket) => {
    setSelectedTicket(ticket);
    setIsDialogOpen(true);
  };

  const handleSubmit = async (formData: any) => {
    try {
      if (selectedTicket) {
        await updateTicket.mutateAsync({ id: selectedTicket.id, data: formData });
        toast.success("Cập nhật phiếu hỗ trợ thành công");
      } else {
        await createTicket.mutateAsync(formData);
        toast.success("Tạo phiếu hỗ trợ thành công");
      }
      setIsDialogOpen(false);
    } catch (error) {
      toast.error("Có lỗi xảy ra, vui lòng thử lại");
      console.error(error);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Phiếu hỗ trợ (Tickets)
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Quản lý các yêu cầu hỗ trợ từ khách hàng
          </p>
        </div>
        <Button 
            variant="primary" 
            startIcon={<Plus className="h-5 w-5" />} 
            onClick={handleOpenCreate}
        >
          Tạo phiếu mới
        </Button>
      </div>

      {/* Stats Cards (Optional - can add later) */}

      {/* Filter Section (Optional - can add later) */}

      {/* Table Section */}
      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-900">
        <TicketTable 
            data={ticketData?.data || []} 
            isLoading={isLoading} 
            onEdit={handleOpenEdit} 
        />
      </div>

      {/* Dialog */}
      <TicketDialog
        isOpen={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
        onSubmit={handleSubmit}
        initialData={selectedTicket}
        isSubmitting={createTicket.isPending || updateTicket.isPending}
      />
    </div>
  );
}
