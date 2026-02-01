"use client";

import React, { useState } from "react";
import { Plus } from "lucide-react";
import Button from "@/components/ui/button/Button";
import TaskTable from "@/components/crm/TaskTable";
import TaskDialog from "@/components/crm/TaskDialog";
import { useCrmTasks, useCreateCrmTask, useUpdateCrmTask } from "@/hooks/api/useCrm";
import { CrmTask } from "@/types/crm.types";
import toast from "react-hot-toast";

export default function TaskPage() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<CrmTask | null>(null);

  // Api Hooks
  const { data: taskData, isLoading } = useCrmTasks();
  const createTask = useCreateCrmTask();
  const updateTask = useUpdateCrmTask();

  const handleOpenCreate = () => {
    setSelectedTask(null);
    setIsDialogOpen(true);
  };

  const handleOpenEdit = (task: CrmTask) => {
    setSelectedTask(task);
    setIsDialogOpen(true);
  };

  const handleSubmit = async (formData: any) => {
    try {
      if (selectedTask) {
        await updateTask.mutateAsync({ id: selectedTask.id, data: formData });
        toast.success("Cập nhật nhiệm vụ thành công");
      } else {
        await createTask.mutateAsync(formData);
        toast.success("Tạo nhiệm vụ CSKH thành công");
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
            Nhiệm vụ CSKH
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Quản lý các công việc chăm sóc khách hàng hàng ngày
          </p>
        </div>
        <Button 
            variant="primary" 
            startIcon={<Plus className="h-5 w-5" />} 
            onClick={handleOpenCreate}
        >
          Tạo nhiệm vụ mới
        </Button>
      </div>

      {/* Table Section */}
      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-900">
        <TaskTable 
            data={taskData?.data || []} 
            isLoading={isLoading} 
            onEdit={handleOpenEdit} 
        />
      </div>

      {/* Dialog */}
      <TaskDialog
        isOpen={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
        onSubmit={handleSubmit}
        initialData={selectedTask}
        isSubmitting={createTask.isPending || updateTask.isPending}
      />
    </div>
  );
}
