<<<<<<< HEAD
=======
/**
 * Promotions API Hooks
 * React Query hooks for promotions management
 * Updated to match Backend API 2026
 */

>>>>>>> 71ac4da (xử lý khuyến mãi, chưa test)
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/axios";
import type {
  ApiResponse,
  PaginationParams,
  PaginationMeta,
} from "@/types/common.types";
import type {
  Promotion,
  CreatePromotionDto,
  UpdatePromotionDto,
  ApprovePromotionDto,
  CancelPromotionDto,
  ApplyPromotionDto,
  ApplyPromotionResult,
  PromotionFilters,
} from "@/types/promotion.types";
import { toast } from "react-hot-toast";

// =====================================================
// QUERY KEYS
// =====================================================

export const promotionKeys = {
  all: ["promotions"] as const,
  lists: () => [...promotionKeys.all, "list"] as const,
  list: (filters?: PromotionFilters & PaginationParams) =>
    [...promotionKeys.lists(), filters] as const,
  details: () => [...promotionKeys.all, "detail"] as const,
  detail: (id: number) => [...promotionKeys.details(), id] as const,
  active: (date?: string) => [...promotionKeys.all, "active", date] as const,
  summary: (params?: { fromDate?: string; toDate?: string }) =>
    [...promotionKeys.all, "summary", params] as const,
};

// =====================================================
// QUERY HOOKS
// =====================================================

<<<<<<< HEAD
// Get promotions list with filters
=======
/**
 * Get promotions list with filters
 * API: GET /promotions
 */
>>>>>>> 71ac4da (xử lý khuyến mãi, chưa test)
export function usePromotions(
  filters?: PromotionFilters & PaginationParams 
) {
  return useQuery({
    queryKey: promotionKeys.list(filters),
    queryFn: async () => {
      // Backend mong đợi filters ở dạng query params
      const response = await api.get<
        ApiResponse<Promotion[] >
      >("/promotions", {
        params: filters,
      });
<<<<<<< HEAD
      return response;
=======
      // Backend trả về { data: { promotions: [], meta: {} } }
      // Nhưng axios trả về response.data là cái cục to đó.
      // Tùy vào interceptor của bạn, nếu interceptor đã map data, thì return response.
      // Ở đây giả sử trả về nguyên gốc response.data của axios
      return response.data;
>>>>>>> 71ac4da (xử lý khuyến mãi, chưa test)
    },
    placeholderData: (previousData) => previousData, // Giữ data cũ khi loading trang mới
  });
}

<<<<<<< HEAD
// Get single promotion by ID
=======
/**
 * Get single promotion by ID
 * API: GET /promotions/:id
 */
>>>>>>> 71ac4da (xử lý khuyến mãi, chưa test)
export function usePromotion(id: number) {
  return useQuery({
    queryKey: promotionKeys.detail(id),
    queryFn: async () => {
      const response = await api.get<ApiResponse<Promotion>>(
        `/promotions/${id}`
      );
      return response;
    },
    enabled: !!id,
  });
}

<<<<<<< HEAD
// Get active promotions
export function useActivePromotions(filters?: {
  applicableTo?: string;
  customerId?: number;
}) {
=======
/**
 * Get active promotions
 * API: GET /promotions/active
 */
export function useActivePromotions(date?: string) {
>>>>>>> 71ac4da (xử lý khuyến mãi, chưa test)
  return useQuery({
    queryKey: promotionKeys.active(date),
    queryFn: async () => {
      const response = await api.get<ApiResponse<Promotion[]>>(
        "/promotions/active",
        {
          params: { date },
        }
      );
      return response;
    },
  });
}

<<<<<<< HEAD
// Get promotion statistics
export function usePromotionStatistics(filters?: PromotionFilters) {
=======
/**
 * Get promotion summary (statistics)
 * API: GET /promotions/summary
 */
export function usePromotionSummary(params?: { fromDate?: string; toDate?: string }) {
>>>>>>> 71ac4da (xử lý khuyến mãi, chưa test)
  return useQuery({
    queryKey: promotionKeys.summary(params),
    queryFn: async () => {
      const response = await api.get<ApiResponse<any>>( // Thay any bằng type Summary nếu có
        "/promotions/summary",
        {
          params,
        }
      );
      return response;
    },
  });
}

// =====================================================
// MUTATION HOOKS
// =====================================================

<<<<<<< HEAD
// Create new promotion
=======
/**
 * Create new promotion
 * API: POST /promotions
 */
>>>>>>> 71ac4da (xử lý khuyến mãi, chưa test)
export function useCreatePromotion() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreatePromotionDto) => {
      const response = await api.post<ApiResponse<Promotion>>(
        "/promotions",
        data
      );
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: promotionKeys.lists() });
      queryClient.invalidateQueries({ queryKey: promotionKeys.summary() });
      toast.success("Tạo chương trình khuyến mãi thành công!");
    },
    onError: (error: any) => {
      toast.error(
<<<<<<< HEAD
        error?.error?.message ||
          "Tạo chương trình khuyến mãi thất bại!"
=======
        error?.response?.data?.error?.message ||
        error?.response?.data?.message ||
        "Tạo chương trình khuyến mãi thất bại!"
>>>>>>> 71ac4da (xử lý khuyến mãi, chưa test)
      );
    },
  });
}

<<<<<<< HEAD
// Update promotion
=======
/**
 * Update promotion
 * API: PUT /promotions/:id
 */
>>>>>>> 71ac4da (xử lý khuyến mãi, chưa test)
export function useUpdatePromotion() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: number;
      data: UpdatePromotionDto;
    }) => {
      const response = await api.put<ApiResponse<Promotion>>(
        `/promotions/${id}`,
        data
      );
      return response.data;
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: promotionKeys.lists() });
      queryClient.invalidateQueries({ queryKey: promotionKeys.detail(variables.id) });
      queryClient.invalidateQueries({ queryKey: promotionKeys.summary() });
      toast.success("Cập nhật chương trình khuyến mãi thành công!");
    },
    onError: (error: any) => {
      toast.error(
<<<<<<< HEAD
        error?.error?.message ||
          "Cập nhật chương trình khuyến mãi thất bại!"
=======
        error?.response?.data?.error?.message ||
        error?.response?.data?.message ||
        "Cập nhật chương trình khuyến mãi thất bại!"
>>>>>>> 71ac4da (xử lý khuyến mãi, chưa test)
      );
    },
  });
}

<<<<<<< HEAD
// Approve promotion
=======
/**
 * Approve promotion
 * API: PUT /promotions/:id/approve
 */
>>>>>>> 71ac4da (xử lý khuyến mãi, chưa test)
export function useApprovePromotion() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: number;
      data?: ApprovePromotionDto;
    }) => {
      // QUAN TRỌNG: Gửi {} nếu data undefined để tránh lỗi "expected object" của Zod
      const payload = data || {}; 
      
      const response = await api.put<ApiResponse<Promotion>>(
        `/promotions/${id}/approve`,
        payload
      );
      return response.data;
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: promotionKeys.lists() });
      queryClient.invalidateQueries({ queryKey: promotionKeys.detail(variables.id) });
      queryClient.invalidateQueries({ queryKey: promotionKeys.active() });
      queryClient.invalidateQueries({ queryKey: promotionKeys.summary() });
      toast.success("Phê duyệt chương trình khuyến mãi thành công!");
    },
    onError: (error: any) => {
      toast.error(
<<<<<<< HEAD
        error?.error?.message ||
          "Phê duyệt chương trình khuyến mãi thất bại!"
=======
        error?.response?.data?.error?.message ||
        error?.response?.data?.message ||
        "Phê duyệt thất bại!"
>>>>>>> 71ac4da (xử lý khuyến mãi, chưa test)
      );
    },
  });
}

<<<<<<< HEAD
// Cancel promotion
=======
/**
 * Cancel promotion
 * API: DELETE /promotions/:id
 * Note: Requires body { reason: string }
 */
>>>>>>> 71ac4da (xử lý khuyến mãi, chưa test)
export function useCancelPromotion() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: number;
      data: CancelPromotionDto;
    }) => {
      // Axios delete with body syntax: delete(url, { data: body })
      const response = await api.delete<ApiResponse<Promotion>>(
        `/promotions/${id}`,
        {
          data: data, // Body nằm ở đây
        }
      );
      return response.data;
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: promotionKeys.lists() });
      queryClient.invalidateQueries({ queryKey: promotionKeys.detail(variables.id) });
      queryClient.invalidateQueries({ queryKey: promotionKeys.active() });
      queryClient.invalidateQueries({ queryKey: promotionKeys.summary() });
      toast.success("Hủy chương trình khuyến mãi thành công!");
    },
    onError: (error: any) => {
      toast.error(
<<<<<<< HEAD
        error?.error?.message ||
          "Hủy chương trình khuyến mãi thất bại!"
=======
        error?.response?.data?.error?.message ||
        error?.response?.data?.message ||
        "Hủy chương trình thất bại!"
>>>>>>> 71ac4da (xử lý khuyến mãi, chưa test)
      );
    },
  });
}

<<<<<<< HEAD
// Delete promotion (hard delete)
export function useDeletePromotion() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: number) => {
      const response = await api.delete<ApiResponse<void>>(
        `/promotions/${id}`
      );
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: promotionKeys.lists(),
      });
      queryClient.invalidateQueries({
        queryKey: promotionKeys.statistics(),
      });
      toast.success("Xóa chương trình khuyến mãi thành công!");
    },
    onError: (error: any) => {
      toast.error(
        error?.error?.message ||
          "Xóa chương trình khuyến mãi thất bại!"
      );
    },
  });
}

// Apply promotion to order
=======
/**
 * Apply promotion to order (Test/Calculate)
 * API: POST /promotions/:id/apply
 */
>>>>>>> 71ac4da (xử lý khuyến mãi, chưa test)
export function useApplyPromotion() {
  return useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: number;
      data: ApplyPromotionDto;
    }) => {
      const response = await api.post<ApiResponse<ApplyPromotionResult>>(
        `/promotions/${id}/apply`,
        data
      );
      return response.data;
    },
    // Không cần invalidate queries vì đây chỉ là tính toán
    onError: (error: any) => {
<<<<<<< HEAD
      toast.error(
        error?.error?.message || "Áp dụng khuyến mãi thất bại!"
      );
=======
      // Không toast error ở đây để UI tự xử lý hiển thị lý do
      console.error("Apply promotion error:", error);
>>>>>>> 71ac4da (xử lý khuyến mãi, chưa test)
    },
  });
}

<<<<<<< HEAD
// Auto-expire promotions
=======
/**
 * Auto-expire promotions
 * API: POST /promotions/auto-expire
 */
>>>>>>> 71ac4da (xử lý khuyến mãi, chưa test)
export function useAutoExpirePromotions() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const response = await api.post<
        ApiResponse<{ expiredCount: number }>
      >("/promotions/auto-expire");
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: promotionKeys.lists() });
      queryClient.invalidateQueries({ queryKey: promotionKeys.active() });
      toast.success(
        `Đã cập nhật: ${data.data?.expiredCount || 0} chương trình hết hạn`
      );
    },
    onError: (error: any) => {
<<<<<<< HEAD
      toast.error(
        error?.error?.message || "Cập nhật trạng thái thất bại!"
      );
    },
  });
}

// Refresh promotions cache
export function useRefreshPromotions() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      // Invalidate all promotion queries to force refetch
      await queryClient.invalidateQueries({
        queryKey: promotionKeys.lists(),
      });
      await queryClient.invalidateQueries({
        queryKey: promotionKeys.statistics(),
      });
      return { success: true };
    },
    onSuccess: () => {
      toast.success("Dữ liệu đã được làm mới!");
    },
    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message || "Không thể làm mới dữ liệu!"
      );
=======
      toast.error("Cập nhật trạng thái thất bại!");
>>>>>>> 71ac4da (xử lý khuyến mãi, chưa test)
    },
  });
}