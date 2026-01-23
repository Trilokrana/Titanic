"use client";

import Axios from "@/utils/axios";
import Button from "@/components/Customized/Button";
import Spinner from "@/components/Customized/Spinner";
import NewsTable from "@/components/Tables/NewsTable";
import Pagination from "@/components/Customized/Pagination";
import NewsModal from "@/components/Modals/Others/NewsModal";

import { Input } from "antd";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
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
    author_avatar?: string | undefined;
    thumbnail?: string | undefined;
    url: string;
}

export default function AdminNewsPage() {
    const t = useTranslations("AdminNews");
    const message = useMessage();
    const isFilterChanged = useRef(false);

    const [news, setNews] = useState<INewsItem[]>([]);
    const [loading, setLoading] = useState(true);

    const [modalOpen, setModalOpen] = useState(false);
    const [selectedNews, setSelectedNews] = useState<INewsItem | null>(null);

    const [search, setSearch] = useState("");
    const [sortColumn, setSortColumn] = useState<"created_at" | "published_at">("created_at");
    const [sortDirection, setSortDirection] = useState<ISort>("DSC");

    const [pageSize] = useState(10);
    const [page, setPage] = useState(1);
    const [pageCount, setPageCount] = useState(0);
    const [count, setCount] = useState(0);

    const fetchNews = async () => {
        try {
            setLoading(true);

            const res = await Axios.get("/api/admin/news/get", {
                params: {
                    page,
                    pageSize,
                    search: search || undefined,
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
    };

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
            await Axios.post("/api/admin/news/toggle-publish", {
                id,
                publish,
            });

            message.success(publish ? t("published") : t("unpublished"));
            fetchNews();
        } catch (err: any) {
            message.error(err.message);
        }
    };

    const handleModalSuccess = async (payload: Partial<INewsItem>, isEdit: boolean) => {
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

        if (sortColumn === column) {
            setSortDirection((prev) => (prev === "ASC" ? "DSC" : "ASC"));
        } else {
            setSortColumn(column);
            setSortDirection("DSC");
        }
        isFilterChanged.current = true;
    };

    useEffect(() => {
        fetchNews();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [page, sortColumn, sortDirection]);

    useEffect(() => {
        if (isFilterChanged.current) {
            setPage(1);
            isFilterChanged.current = false;
        }
        fetchNews();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [search]);

    return (
        <>
            {modalOpen && (
                <NewsModal
                    open={modalOpen}
                    news={selectedNews}
                    onCancel={() => setModalOpen(false)}
                    onSuccess={async (newsData, isEdit: boolean) => {
                        await handleModalSuccess(newsData, isEdit);
                    }}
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
                <div className="pt-6 px-6">
                    <Input
                        allowClear
                        prefix={<SearchOutlined />}
                        placeholder={t("searchByTitleOrAuthor")}
                        value={search}
                        onChange={(e) => {
                            setSearch(e.target.value);
                            isFilterChanged.current = true;
                        }}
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
                        />
                    </div>
                )}

                {/* Pagination */}
                <div className="px-6 pt-5 pb-2 flex justify-between items-center text-sm text-gray-600">
                    <span>
                        {count === 0
                            ? "0"
                            : `${(page - 1) * pageSize + 1}–${Math.min(page * pageSize, count)}`}{" "}
                        {t("of")} {formatCommas(count)}
                    </span>

                    <Pagination
                        activePage={page}
                        maxPages={pageCount}
                        onPageChange={(val) => {
                            setPage(val);
                            isFilterChanged.current = false;
                        }}
                    />
                </div>
            </div>
        </>
    );
}