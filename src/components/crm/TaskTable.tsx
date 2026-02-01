
import React from "react";
import { CrmTask, TaskPriority, TaskStatus, TaskType } from "@/types/crm.types";
import { 
    Table, 
    TableHeader, 
    TableBody, 
    TableRow, 
    TableCell 
} from "@/components/ui/table";
import Badge from "@/components/ui/badge/Badge"; // Corrected import
import { Edit2, Eye, Phone, Mail, Users, Calendar, Trash2 } from "lucide-react";
import Button from "@/components/ui/button/Button";

interface TaskTableProps {
  tasks: CrmTask[];
  isLoading: boolean;
  onEdit: (task: CrmTask) => void;
  onDelete: (id: number) => void;
  onView?: (task: CrmTask) => void;
}

const statusColors: Record<TaskStatus, "default" | "brand" | "green" | "red" | "yellow" | "gray"> = {
  pending: "brand",
  in_progress: "yellow",
  completed: "green",
  cancelled: "gray",
};

const priorityColors: Record<TaskPriority, "default" | "brand" | "green" | "red" | "yellow" | "gray"> = {
  low: "gray",
  medium: "brand",
  high: "red",
};

const TaskTypeIcon = ({ type }: { type: TaskType }) => {
    switch (type) {
        case 'call': return <Phone className="w-4 h-4 text-blue-500" />;
        case 'email': return <Mail className="w-4 h-4 text-orange-500" />;
        case 'meeting': return <Users className="w-4 h-4 text-purple-500" />;
        default: return <Calendar className="w-4 h-4 text-gray-500" />;
    }
  };

export const TaskTable: React.FC<TaskTableProps> = ({
  tasks,
  isLoading,
  onEdit,
  onDelete,
  onView
}) => {
    if (isLoading) {
      return (
        <div className="flex h-64 items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-300 border-t-blue-600"></div>
        </div>
      );
  }

  if (!tasks || tasks.length === 0) {
      return (
        <div className="flex h-64 flex-col items-center justify-center text-gray-500 dark:text-gray-400 border rounded-lg">
          <p className="text-sm">Không tìm thấy nhiệm vụ nào</p>
        </div>
      );
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800">
      <Table className="min-w-full">
        <TableHeader className="bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
           <TableRow>
            <TableCell isHeader className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Tiêu đề</TableCell>
            <TableCell isHeader className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Khách hàng</TableCell>
            <TableCell isHeader className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Hạn chót</TableCell>
            <TableCell isHeader className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Độ ưu tiên</TableCell>
            <TableCell isHeader className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Trạng thái</TableCell>
            <TableCell isHeader className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Người thực hiện</TableCell>
            <TableCell isHeader className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">Thao tác</TableCell>
          </TableRow>
        </TableHeader>
        <TableBody className="divide-y divide-gray-200 dark:divide-gray-700">
             {tasks.map((task) => (
            <TableRow key={task.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
              <TableCell className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <TaskTypeIcon type={task.type} />
                    <span className="font-medium text-gray-900 dark:text-white max-w-[200px] truncate" title={task.title}>{task.title}</span>
                  </div>
              </TableCell>
              <TableCell className="px-6 py-4 text-sm text-gray-700 dark:text-gray-300">
                {task.customer?.customerName || "N/A"}
              </TableCell>
              <TableCell className="px-6 py-4 text-sm text-gray-500 dark:text-gray-400">
                {new Date(task.dueDate).toLocaleString("vi-VN")}
              </TableCell>
              <TableCell className="px-6 py-4">
                 <Badge color={priorityColors[task.priority] as any}>
                  {task.priority === 'high' ? 'Cao' : task.priority === 'medium' ? 'Trung bình' : 'Thấp'}
                </Badge>
              </TableCell>
              <TableCell className="px-6 py-4">
                <Badge color={statusColors[task.status] as any}>
                  {task.status === 'pending' ? 'Chờ xử lý' : task.status === 'in_progress' ? 'Đang thực hiện' : task.status === 'completed' ? 'Hoàn thành' : 'Hủy'}
                </Badge>
              </TableCell>
               <TableCell className="px-6 py-4 text-sm text-gray-700 dark:text-gray-300">
                   {task.assignedTo?.fullName || <span className="text-gray-400 italic">Chưa phân công</span>}
               </TableCell>
              <TableCell className="px-6 py-4 text-right">
                <div className="flex justify-end gap-2">
                 {onView && (
                    <Button 
                        variant="ghost" 
                        size="sss" 
                        onClick={() => onView(task)}
                        title="Xem chi tiết"
                    >
                        <Eye className="w-4 h-4" />
                    </Button>
                )}
                  <Button variant="ghost" size="sss" onClick={() => onEdit(task)} title="Chỉnh sửa">
                    <Edit2 className="w-4 h-4" />
                  </Button>
                   <Button variant="ghost" size="sss" onClick={() => onDelete(task.id)} title="Xóa" className="text-red-500 hover:text-red-700 hover:bg-red-50">
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};

export default TaskTable;
