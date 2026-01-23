"use client";

import Axios from "@/utils/axios";
import Button from "@/components/Customized/Button";
import Spinner from "@/components/Customized/Spinner";
import NewsTable from "@/components/Tables/NewsTable";
import Pagination from "@/components/Customized/Pagination";
import NewsModal from "@/components/Modals/Others/NewsModal";

import { Input } from "antd";
import { useTranslations } from "next-intl";
import { useEffect, useState, useCallback } from "react";
import { PlusOutlined, SearchOutlined } from "@ant-design/icons";

import { ISort } from "@/types/sort";
import { useMessage } from "@/hooks/useMessage";
import { formatCommas } from "@/utils/functions";

export interface INewsItem {
    id: string;
    created_at: string;
    updated_at: string;
    type: "blog" | "news";
    title: string;
    description: string;
    published_at: string | undefined;
    author_name: string;
    author_avatar?: string;
    thumbnail?: string;
    url: string;
}

export default function AdminNewsPage() {
    const t = useTranslations("AdminNews");
    const message = useMessage();

    const [news, setNews] = useState<INewsItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [publishLoading, setPublishLoading] = useState<Record<string, boolean>>({});

    const [modalOpen, setModalOpen] = useState(false);
    const [selectedNews, setSelectedNews] = useState<INewsItem | null>(null);

    const [search, setSearch] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");

    const [sortColumn, setSortColumn] =
        useState<"created_at" | "published_at">("created_at");
    const [sortDirection, setSortDirection] = useState<ISort>("DSC");

    const [pageSize] = useState(10);
    const [page, setPage] = useState(1);
    const [pageCount, setPageCount] = useState(0);
    const [count, setCount] = useState(0);

    useEffect(() => {
        const timeout = setTimeout(() => {
            setDebouncedSearch(search);
            setPage(1);
        }, 500);

        return () => clearTimeout(timeout);
    }, [search]);

    const fetchNews = useCallback(async () => {
        try {
            setLoading(true);

            const res = await Axios.get("/api/admin/news/get", {
                params: {
                    page,
                    pageSize,
                    search: debouncedSearch || undefined,
                    sortColumn,
                    sortDirection,
                },
            });

            setNews(res.data.data || []);
            setCount(res.data.count || 0);
            setPageCount(Math.ceil((res.data.count || 0) / pageSize));
        } catch (err: any) {
            message.error(err.message || "Failed to load news");
        } finally {
            setLoading(false);
        }
    }, [page, pageSize, debouncedSearch, sortColumn, sortDirection]);

    useEffect(() => {
        fetchNews();
    }, [fetchNews]);

    const handleDelete = async (id: string) => {
        try {
            await Axios.delete("/api/admin/news/delete", {
                data: { id },
            });
            message.success(t("deleted"));
            fetchNews();
        } catch (err: any) {
            message.error(err.message);
        }
    };

    const handlePublishToggle = async (id: string, publish: boolean) => {
        try {
            setPublishLoading((prev) => ({ ...prev, [id]: true }));

            await Axios.post("/api/admin/news/toggle-publish", {
                id,
                publish,
            });

            setNews((prev) =>
                prev.map((item) =>
                    item.id === id
                        ? {
                            ...item,
                            published_at: publish ? new Date().toISOString() : undefined,
                        }
                        : item
                )
            );

            message.success(publish ? t("published") : t("unpublished"));
        } catch (err: any) {
            message.error(err.message || "Failed to update status");
        } finally {
            setPublishLoading((prev) => ({ ...prev, [id]: false }));
        }
    };


    const handleModalSuccess = async (
        payload: Partial<INewsItem>,
        isEdit: boolean
    ) => {
        try {
            if (isEdit) {
                await Axios.put("/api/admin/news/update", {
                    id: payload.id,
                    ...payload,
                });
                message.success(t("updated") || "News updated successfully");
            } else {
                await Axios.post("/api/admin/news/create", payload);
                message.success(t("created") || "News created successfully");
            }

            setModalOpen(false);
            setSelectedNews(null);
            fetchNews();
        } catch (err: any) {
            message.error(
                err.response?.data?.message ||
                err.message ||
                (isEdit ? "Failed to update news" : "Failed to create news")
            );
        }
    };

    const handleSort = (column: string) => {
        if (column !== "created_at" && column !== "published_at") return;

        setPage(1);

        if (sortColumn === column) {
            setSortDirection((prev) => (prev === "ASC" ? "DSC" : "ASC"));
        } else {
            setSortColumn(column);
            setSortDirection("DSC");
        }
    };

    return (
        <>
            {modalOpen && (
                <NewsModal
                    open={modalOpen}
                    news={selectedNews}
                    onCancel={() => setModalOpen(false)}
                    onSuccess={handleModalSuccess}
                />
            )}

            {/* Header */}
            <div className="flex justify-between items-center">
                <div className="text-content text-22 font-medium leading-[38px]">
                    {t("title")}
                </div>
                <Button
                    icon={<PlusOutlined className="stroke-content w-5" />}
                    className="!h-[40px]"
                    onClick={() => {
                        setSelectedNews(null);
                        setModalOpen(true);
                    }}
                >
                    {t("createNews")}
                </Button>
            </div>

            {/* Container */}
            <div className="border-[#DEE8F4] bg-white rounded-lg pb-5 mt-5">
                {/* Search */}
                <div className="pt-6">
                    <Input
                        allowClear
                        prefix={<SearchOutlined />}
                        placeholder={t("searchByTitleOrAuthor")}
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="max-w-[360px] h-[40px]"
                    />
                </div>

                {/* Table */}
                {loading ? (
                    <div className="h-[300px] w-full flex justify-center items-center">
                        <Spinner />
                    </div>
                ) : (
                    <div className="relative pt-3 mt-4">
                        <div className="absolute w-full z-[2] top-0 pointer-events-none">
                            <hr className="w-full absolute -top-[1px]" />
                            <hr className="w-full absolute top-[44px]" />
                        </div>

                        <NewsTable
                            news={news}
                            onEdit={(item) => {
                                setSelectedNews(item);
                                setModalOpen(true);
                            }}
                            onDelete={handleDelete}
                            onPublishToggle={handlePublishToggle}
                            onSort={handleSort}
                            activeSortColumn={sortColumn}
                            publishLoading={publishLoading}
                        />
                    </div>
                )}

                {/* Pagination */}
                <div className="px-6 pt-5 pb-2 flex justify-between items-center text-sm text-gray-600">
                    <span>
                        {count === 0
                            ? "0"
                            : `${(page - 1) * pageSize + 1}–${Math.min(
                                page * pageSize,
                                count
                            )}`}{" "}
                        {t("of")} {formatCommas(count)}
                    </span>

                    <Pagination
                        activePage={page}
                        maxPages={pageCount}
                        onPageChange={setPage}
                    />
                </div>
            </div>
        </>
    );
}
