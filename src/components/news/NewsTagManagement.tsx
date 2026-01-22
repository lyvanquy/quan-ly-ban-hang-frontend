"use client";

import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
    useNewsTags,
    useCreateNewsTag,
    useDeleteNewsTag,
    type NewsTag,
} from "@/hooks/api";
import { newsTagSchema, type NewsTagFormData } from "@/lib/validations";
import Button from "@/components/ui/button/Button";
import ConfirmDialog from "@/components/ui/modal/ConfirmDialog";
import { Plus, Trash2, Loader2, Tag } from "lucide-react";
import { generateSlug } from "@/lib/utils";

export default function NewsTagManagement() {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [deletingTag, setDeletingTag] = useState<NewsTag | null>(null);

    const { data: response, isLoading } = useNewsTags({ page: 1, limit: 100 });
    const tags = response?.data || [];

    const createTag = useCreateNewsTag();
    const deleteTag = useDeleteNewsTag();

    const {
        register,
        handleSubmit,
        watch,
        setValue,
        reset,
        formState: { errors, isSubmitting },
    } = useForm<NewsTagFormData>({
        resolver: zodResolver(newsTagSchema),
        defaultValues: {
            tagName: "",
            slug: "",
        },
    });

    const tagName = watch("tagName");

    useEffect(() => {
        if (tagName) {
            setValue("slug", generateSlug(tagName));
        }
    }, [tagName, setValue]);

    const openCreateModal = () => {
        reset({
            tagName: "",
            slug: "",
        });
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        reset();
    };

    const onSubmit = async (data: NewsTagFormData) => {
        try {
            await createTag.mutateAsync(data);
            closeModal();
        } catch (error) {
            console.error("Submit error:", error);
        }
    };

    const openDeleteDialog = (tag: NewsTag) => {
        setDeletingTag(tag);
        setIsDeleteDialogOpen(true);
    };

    const closeDeleteDialog = () => {
        setIsDeleteDialogOpen(false);
        setDeletingTag(null);
    };

    const handleConfirmDelete = async () => {
        if (!deletingTag) return;
        try {
            await deleteTag.mutateAsync(deletingTag.id);
            closeDeleteDialog();
        } catch (error) {
            console.error("Delete error:", error);
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white">Tags tin tức</h2>
                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                        Quản lý tags để gắn thẻ cho tin tức
                    </p>
                </div>
                <Button variant="primary" size="smm" onClick={openCreateModal}>
                    <Plus className="mr-2 h-5 w-5" />
                    Thêm tag
                </Button>
            </div>

            {/* Tags Display */}
            <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
                {isLoading ? (
                    <div className="flex h-64 items-center justify-center">
                        <Loader2 className="h-8 w-8 animate-spin text-brand-600" />
                    </div>
                ) : tags.length === 0 ? (
                    <div className="flex h-64 flex-col items-center justify-center text-gray-500">
                        <Tag className="h-12 w-12 mb-4 text-gray-400" />
                        <p>Chưa có tag nào</p>
                        <p className="text-sm">Hãy tạo tag đầu tiên!</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        <div className="flex flex-wrap gap-3">
                            {tags.map((tag) => (
                                <div
                                    key={tag.id}
                                    className="group relative inline-flex items-center gap-2 rounded-full border border-gray-300 bg-gray-50 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
                                >
                                    <Tag className="h-4 w-4" />
                                    <span>{tag.tagName}</span>
                                    {tag._count?.newsTagRelations !== undefined && (
                                        <span className="ml-1 rounded-full bg-brand-100 px-2 py-0.5 text-xs text-brand-700 dark:bg-brand-900 dark:text-brand-300">
                                            {tag._count.newsTagRelations}
                                        </span>
                                    )}
                                    <button
                                        onClick={() => openDeleteDialog(tag)}
                                        className="ml-2 rounded-full p-1 text-red-600 opacity-0 hover:bg-red-50 group-hover:opacity-100 dark:hover:bg-red-900"
                                        title="Xóa tag"
                                        disabled={(tag._count?.newsTagRelations || 0) > 0}
                                    >
                                        <Trash2 className="h-3 w-3" />
                                    </button>
                                </div>
                            ))}
                        </div>

                        {/* Table View (Alternative) */}
                        <div className="mt-8">
                            <h3 className="mb-4 text-sm font-medium text-gray-700 dark:text-gray-300">
                                Danh sách chi tiết
                            </h3>
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                                    <thead className="bg-gray-50 dark:bg-gray-800">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                                Tên tag
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                                Slug
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                                Số tin tức
                                            </th>
                                            <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                                Thao tác
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200 bg-white dark:divide-gray-700 dark:bg-gray-900">
                                        {tags.map((tag) => (
                                            <tr key={tag.id} className="hover:bg-gray-50 dark:hover:bg-gray-800">
                                                <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-gray-900 dark:text-white">
                                                    {tag.tagName}
                                                </td>
                                                <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500 dark:text-gray-400">
                                                    {tag.slug}
                                                </td>
                                                <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500 dark:text-gray-400">
                                                    {tag._count?.newsTagRelations || 0}
                                                </td>
                                                <td className="whitespace-nowrap px-6 py-4 text-right text-sm font-medium">
                                                    <button
                                                        onClick={() => openDeleteDialog(tag)}
                                                        className="rounded p-1 text-red-600 hover:bg-red-50 dark:hover:bg-red-900"
                                                        title="Xóa"
                                                        disabled={(tag._count?.newsTagRelations || 0) > 0}
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Create Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 overflow-y-auto">
                    <div className="flex min-h-screen items-center justify-center px-4">
                        <div className="fixed inset-0 bg-black opacity-30" onClick={closeModal}></div>
                        <div className="relative z-50 w-full max-w-md rounded-lg bg-white p-6 shadow-xl dark:bg-gray-800">
                            <h2 className="mb-4 text-xl font-bold text-gray-900 dark:text-white">
                                Thêm tag mới
                            </h2>
                            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                                <div>
                                    <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                        Tên tag *
                                    </label>
                                    <input
                                        {...register("tagName")}
                                        className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                                        placeholder="Ví dụ: Làm vườn"
                                    />
                                    {errors.tagName && (
                                        <p className="mt-1 text-xs text-red-600">{errors.tagName.message}</p>
                                    )}
                                </div>

                                <div>
                                    <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                        Slug *
                                    </label>
                                    <input
                                        {...register("slug")}
                                        className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                                        placeholder="lam-vuon"
                                    />
                                    {errors.slug && (
                                        <p className="mt-1 text-xs text-red-600">{errors.slug.message}</p>
                                    )}
                                    <p className="mt-1 text-xs text-gray-500">
                                        Slug sẽ tự động tạo từ tên tag
                                    </p>
                                </div>

                                <div className="flex justify-end gap-2 pt-4">
                                    <Button type="button" variant="outline" onClick={closeModal}>
                                        Hủy
                                    </Button>
                                    <Button type="submit" variant="primary" disabled={isSubmitting}>
                                        {isSubmitting ? "Đang tạo..." : "Tạo tag"}
                                    </Button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}

            {/* Delete Confirmation */}
            <ConfirmDialog
                isOpen={isDeleteDialogOpen}
                onClose={closeDeleteDialog}
                onConfirm={handleConfirmDelete}
                title="Xóa tag"
                message={`Bạn có chắc chắn muốn xóa tag "${deletingTag?.tagName}"?`}
                confirmText="Xóa"
                cancelText="Hủy"
            />
        </div>
    );
}
