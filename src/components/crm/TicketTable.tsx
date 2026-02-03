
import React from "react";
import { Ticket, TicketPriority, TicketStatus } from "@/types/crm.types";
import { 
    Table, 
    TableHeader, 
    TableBody, 
    TableRow, 
    TableCell 
} from "@/components/ui/table";
import Badge from "@/components/ui/badge/Badge"; // Corrected import
import { Edit2, Eye, Trash2 } from "lucide-react";
import Button from "@/components/ui/button/Button";

interface TicketTableProps {
  tickets: Ticket[];
  isLoading: boolean;
  onEdit: (ticket: Ticket) => void;
  onDelete: (id: number) => void;
  onView?: (ticket: Ticket) => void;
}

const statusColors: Record<TicketStatus, "default" | "brand" | "green" | "red" | "yellow" | "gray"> = {
  open: "brand",
  in_progress: "yellow",
  resolved: "green",
  closed: "gray",
};

const priorityColors: Record<TicketPriority, "default" | "brand" | "green" | "red" | "yellow" | "gray"> = {
  low: "gray",
  medium: "brand",
  high: "yellow",
  urgent: "red",
};

export const TicketTable: React.FC<TicketTableProps> = ({
  tickets,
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

  if (!tickets || tickets.length === 0) {
      return (
        <div className="flex h-64 flex-col items-center justify-center text-gray-500 dark:text-gray-400 border rounded-lg">
          <p className="text-sm">Không tìm thấy phiếu hỗ trợ nào</p>
        </div>
      );
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800">
      <Table className="min-w-full">
        <TableHeader className="bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
          <TableRow>
            <TableCell isHeader className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Mã phiếu</TableCell>
            <TableCell isHeader className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Tiêu đề</TableCell>
            <TableCell isHeader className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Khách hàng</TableCell>
            <TableCell isHeader className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Độ ưu tiên</TableCell>
            <TableCell isHeader className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Trạng thái</TableCell>
            <TableCell isHeader className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Ngày tạo</TableCell>
            <TableCell isHeader className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">Thao tác</TableCell>
          </TableRow>
        </TableHeader>
        <TableBody className="divide-y divide-gray-200 dark:divide-gray-700">
          {tickets.map((ticket) => (
            <TableRow key={ticket.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
              <TableCell className="px-6 py-4 text-sm font-medium text-gray-900 dark:text-white">
                {ticket.ticketCode}
              </TableCell>
              <TableCell className="px-6 py-4">
                <div className="max-w-xs truncate text-sm font-medium text-gray-900 dark:text-white" title={ticket.title}>{ticket.title}</div>
              </TableCell>
              <TableCell className="px-6 py-4 text-sm text-gray-700 dark:text-gray-300">
                {ticket.customer?.customerName || "N/A"}
              </TableCell>
              <TableCell className="px-6 py-4">
                 <Badge color={priorityColors[ticket.priority] as any}>
                  {ticket.priority === 'urgent' ? 'Khẩn cấp' : ticket.priority === 'high' ? 'Cao' : ticket.priority === 'medium' ? 'Trung bình' : 'Thấp'}
                </Badge>
              </TableCell>
              <TableCell className="px-6 py-4">
                <Badge color={statusColors[ticket.status] as any}>
                  {ticket.status === 'open' ? 'Mới' : ticket.status === 'in_progress' ? 'Đang xử lý' : ticket.status === 'resolved' ? 'Đã giải quyết' : 'Đóng'}
                </Badge>
              </TableCell>
              <TableCell className="px-6 py-4 text-sm text-gray-500 dark:text-gray-400">
                {new Date(ticket.createdAt).toLocaleDateString("vi-VN")}
              </TableCell>
              <TableCell className="px-6 py-4 text-right">
                <div className="flex justify-end gap-2">
                 {onView && (
                    <Button 
                        variant="ghost" 
                        size="sss" 
                        onClick={() => onView(ticket)}
                        title="Xem chi tiết"
                    >
                        <Eye className="w-4 h-4" />
                    </Button>
                )}
                  <Button variant="ghost" size="sss" onClick={() => onEdit(ticket)} title="Chỉnh sửa">
                    <Edit2 className="w-4 h-4" />
                  </Button>
                   <Button variant="ghost" size="sss" onClick={() => onDelete(ticket.id)} title="Xóa" className="text-red-500 hover:text-red-700 hover:bg-red-50">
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

export default TicketTable;
