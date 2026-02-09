"use client";

import React, { useState } from "react";
import { Plus } from "lucide-react";
import Button from "@/components/ui/button/Button";
import toast from "react-hot-toast";

// Import Components
import TaskTable from "@/components/crm/TaskTable";
import TaskDialog from "@/components/crm/TaskDialog";

// Import Hooks & Types (Giữ nguyên như bạn muốn)
import { 
  useCrmTasks, 
  useCreateCrmTask, 
  useUpdateCrmTask 
} from "@/hooks/api/useCrm";
import { CrmTask, CreateTaskDto } from "@/types/crm.types";

import { ApiResponse } from "@/types";

export default function TaskPage() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<CrmTask | null>(null);

  // API Hooks
  const { data: response, isLoading } = useCrmTasks();
  const createTask = useCreateCrmTask();
  const updateTask = useUpdateCrmTask();

  // Lấy danh sách task
  const tasks = (response as unknown as ApiResponse<CrmTask[]>)?.data || [];

  const handleOpenCreate = () => {
    setSelectedTask(null);
    setIsDialogOpen(true);
  };

  const handleOpenEdit = (task: CrmTask) => {
    setSelectedTask(task);
    setIsDialogOpen(true);
  };

  // Hàm xử lý placeholder cho Delete (để không lỗi Table)
  const handleFakeDelete = (id: number) => {
    toast("Chức năng xóa đang bị tắt", { icon: "🔒" });
  };

  const handleSubmit = async (formData: CreateTaskDto | Partial<CrmTask>) => {
    try {
      if (selectedTask) {
        await updateTask.mutateAsync({ 
            id: selectedTask.id, 
            data: formData as Partial<CreateTaskDto> 
        });
        toast.success("Cập nhật nhiệm vụ thành công");
      } else {
        await createTask.mutateAsync(formData as CreateTaskDto);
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
      {/* Header */}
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
            size="sm" 
            onClick={handleOpenCreate}
        >
          <Plus className="mr-2 h-4 w-4" />
          Tạo nhiệm vụ mới
        </Button>
      </div>

      {/* Table */}
      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-900">
        <TaskTable 
            tasks={tasks} 
            isLoading={isLoading} 
            onEdit={handleOpenEdit} 
            onDelete={handleFakeDelete} // Truyền hàm giả để không lỗi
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