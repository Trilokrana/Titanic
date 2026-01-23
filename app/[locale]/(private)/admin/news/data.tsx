"use client";

import Spinner from "@/components/Customized/Spinner";
import Pagination from "@/components/Customized/Pagination";
import NewsTable from "@/components/Tables/NewsTable";
import Button from "@/components/Customized/Button";
import NewsModal from "@/components/Modals/Others/NewsModal"; // ← the single modal we created

import { useEffect, useRef, useState } from "react";
import { Input } from "antd";
import { PlusOutlined, SyncOutlined, SearchOutlined } from "@ant-design/icons";
import { useTranslations } from "next-intl";

import { formatCommas } from "@/utils/functions";
import { useMessage } from "@/hooks/useMessage";
import { ISort } from "@/types/sort";
import IUProtected from "@/components/Others/IUProtected";

export interface INewsItem {
    ID: number;
    CREATED_AT: string;
    UPDATED_AT: string;
    TYPE: "blog" | "news";
    TITLE: string;
    DESCRIPTION: string;
    PUBLISHED_AT: string | null;
    AUTHOR_NAME: string;
    AUTHOR_AVATAR?: string;
    THUMBNAIL?: string;
    URL?: string;
}

const mockNews: INewsItem[] = [
    {
        ID: 1,
        CREATED_AT: "2024-01-01T10:00:00Z",
        UPDATED_AT: "2024-01-01T10:00:00Z",
        TYPE: "news",
        TITLE: "Tier I Backlinks",
        DESCRIPTION: "An underrated secret weapon in SEO.",
        PUBLISHED_AT: "2024-01-01T12:00:00Z",
        AUTHOR_NAME: "Matthias Lastowiecki",
        AUTHOR_AVATAR: "/avatar1.png",
        THUMBNAIL: "/thumbnail1.png",
        URL: "https://example.com/tier1",
    },
    {
        ID: 2,
        CREATED_AT: "2024-01-02T10:00:00Z",
        UPDATED_AT: "2024-01-02T10:00:00Z",
        TYPE: "blog",
        TITLE: "Bounce Rate",
        DESCRIPTION:
            "Stell dir vor, jemand betritt deine Website und ist sofort wieder weg.",
        PUBLISHED_AT: null,
        AUTHOR_NAME: "Simon Friedrich",
        AUTHOR_AVATAR: "/avatar2.png",
        THUMBNAIL: "/thumbnail2.png",
        URL: "https://example.com/bounce",
    },
];

export default function AdminNewsPage() {
    const t = useTranslations("AdminNews");
    const message = useMessage();
    const isFilterChanged = useRef(false);

    const [news, setNews] = useState<INewsItem[]>(mockNews);
    const [loading] = useState(false);
    const [modalOpen, setModalOpen] = useState(false);
    const [selectedNews, setSelectedNews] = useState<INewsItem | null>(null);

    const [search, setSearch] = useState<string>("");
    const [sortColumn, setSortColumn] = useState<keyof INewsItem>("CREATED_AT");
    const [sortDirection, setSortDirection] = useState<ISort>(() => "DESC"); // most recent first

    const [pageSize] = useState<number>(10);
    const [page, setPage] = useState<number>(1);
    const [pageCount, setPageCount] = useState<number>(0);
    const [count, setCount] = useState(0);

    // ────────────────────────────────────────────────
    //  CRUD Handlers
    // ────────────────────────────────────────────────
    const handleModalSuccess = (updatedItem: any, isEdit: boolean) => {
        setNews((prev) => {
            if (isEdit) {
                return prev.map((item) =>
                    item.ID === updatedItem.ID ? { ...item, ...updatedItem } : item
                );
            } else {
                // Create → add new item at the beginning
                const newId = Math.max(...prev.map((i) => i.ID), 0) + 1;
                return [
                    {
                        ...updatedItem,
                        ID: newId,
                        CREATED_AT: new Date().toISOString(),
                        UPDATED_AT: new Date().toISOString(),
                    },
                    ...prev,
                ];
            }
        });

        message.success(isEdit ? t("updated") : t("created"));
        setModalOpen(false);
        setSelectedNews(null);
    };

    const handleDelete = (id: number) => {
        setNews((prev) => prev.filter((item) => item.ID !== id));
        message.success(t("deleted"));
    };

    const handlePublishToggle = (id: number, shouldPublish: boolean) => {
        setNews((prev) =>
            prev.map((item) =>
                item.ID === id
                    ? {
                        ...item,
                        PUBLISHED_AT: shouldPublish ? new Date().toISOString() : null,
                        UPDATED_AT: new Date().toISOString(),
                    }
                    : item
            )
        );
        message.success(shouldPublish ? t("published") : t("unpublished"));
    };

    // ────────────────────────────────────────────────
    //  Filtering & Sorting & Pagination
    // ────────────────────────────────────────────────
    const applyFiltersAndSort = (items: INewsItem[]) => {
        let result = [...items];

        // Search
        if (search.trim()) {
            const q = search.toLowerCase();
            result = result.filter(
                (item) =>
                    item.TITLE.toLowerCase().includes(q) ||
                    item.AUTHOR_NAME.toLowerCase().includes(q)
            );
        }

        // Sort
        result.sort((a, b) => {
            let aVal = a[sortColumn];
            let bVal = b[sortColumn];

            // Handle null/undefined safely
            if (aVal == null) aVal = "";
            if (bVal == null) bVal = "";

            if (typeof aVal === "string" && typeof bVal === "string") {
                return sortDirection === "ASC"
                    ? aVal.localeCompare(bVal)
                    : bVal.localeCompare(aVal);
            }

            if (sortDirection === "ASC") {
                return aVal > bVal ? 1 : aVal < bVal ? -1 : 0;
            }
            return aVal < bVal ? 1 : aVal > bVal ? -1 : 0;
        });

        return result;
    };

    const paginatedNews = () => {
        const filteredAndSorted = applyFiltersAndSort(news);
        const start = (page - 1) * pageSize;
        return filteredAndSorted.slice(start, start + pageSize);
    };

    const updatePaginationInfo = () => {
        const filtered = applyFiltersAndSort(news);
        setCount(filtered.length);
        setPageCount(Math.ceil(filtered.length / pageSize));
    };

    // ────────────────────────────────────────────────
    //  Effects
    // ────────────────────────────────────────────────
    useEffect(() => {
        updatePaginationInfo();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [news, search, sortColumn, sortDirection]);

    useEffect(() => {
        if (isFilterChanged.current) {
            setPage(1);
            isFilterChanged.current = false;
        }
    }, [search]);

    // ────────────────────────────────────────────────
    //  Render
    // ────────────────────────────────────────────────
    return (
        <>
            {modalOpen && (
                <NewsModal
                    open={modalOpen}
                    news={selectedNews ?? undefined}
                    onCancel={() => {
                        setModalOpen(false);
                        setSelectedNews(null);
                    }}
                    onSuccess={(news, isEdit) => handleModalSuccess(news as INewsItem, isEdit)}
                />
            )}

            <div className="flex justify-between items-center mb-6">
                <div className="text-content text-22 font-medium leading-[38px]">
                    {t("title")}
                </div>

                <div className="flex gap-3">



                    <Button
                        icon={<PlusOutlined className="stroke-content w-5" />}
                        className="!h-[40px] !text-content !border-content !opacity-60 !hover:opacity-100"
                        onClick={() => {
                            setSelectedNews(null);
                            setModalOpen(true);
                        }}
                    >
                        {t("createNews")}
                    </Button>

                </div>
            </div>

            <div className="border-[#DEE8F4] bg-white rounded-lg pb-5 mt-5">
                {/* Filters / Search */}
                <div className="pt-6 px-6">
                    <Input
                        allowClear
                        prefix={<SearchOutlined className="opacity-60" />}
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
                    <div className="relative mt-2">
                        <div className="absolute w-full z-[2] top-0 pointer-events-none">
                            <hr className="w-full absolute -top-[1px]" />
                            <hr className="w-full absolute top-[44px]" />
                        </div>

                        <NewsTable
                            news={paginatedNews()}
                            onEdit={(item) => {
                                setSelectedNews(item);
                                setModalOpen(true);
                            }}
                            onDelete={handleDelete}
                            onPublishToggle={handlePublishToggle}
                            onSort={(col) => {
                                if (sortColumn === col) {
                                    setSortDirection((prev) => (prev === "ASC" ? "DESC" : "ASC"));
                                } else {
                                    setSortColumn(col);
                                    setSortDirection("DESC");
                                }
                                isFilterChanged.current = true;
                            }}
                            activeSortColumn={sortColumn}
                        />
                    </div>
                )}

                <hr />

                {/* Pagination footer */}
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