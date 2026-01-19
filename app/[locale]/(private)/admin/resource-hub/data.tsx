"use client";

import Axios from "@/utils/axios";
import { App, Switch } from "antd";
import { useTranslations } from "next-intl";
import { useMessage } from "@/hooks/useMessage";
import { PlusOutlined } from "@ant-design/icons";
import type { IFilterOpts } from "@/types/filter";
import Button from "@/components/Customized/Button";
import Spinner from "@/components/Customized/Spinner";
import Pagination from "@/components/Customized/Pagination";
import ResourceList from "@/components/Others/ResourceList.tsx";
import { useCallback, useEffect, useRef, useState } from "react";
import AddEditResourceModal, {
  IResource,
} from "@/components/Modals/Others/AddEditResourceModal";
import PlayVideoModal from "@/components/Modals/Others/PlayVideoModal";
import ResourceHubFilters from "@/components/Others/ResourceHubFilters";

export default function AdminResourceHubPage() {
  const { modal } = App.useApp();
  const t = useTranslations("ResourceHub");
  const message = useMessage();
  const isInitialMount = useRef(true);
  const searchDebounceRef = useRef<NodeJS.Timeout | null>(null);

  /* ---------------- STATE ---------------- */
  const [editMode, setEditMode] = useState(false);
  const [resources, setResources] = useState<IResource[]>([]);
  const [loading, setLoading] = useState(true);

  const [addEditModalOpen, setAddEditModalOpen] = useState(false);
  const [selectedResource, setSelectedResource] = useState<IResource>();

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string[]>([]);
  const [subcategory, setSubcategory] = useState<string[]>([]);

  const [videoModalOpen, setVideoModalOpen] = useState(false);
  const [activeVideoUrl, setActiveVideoUrl] = useState<string>();

  const [categories, setCategories] = useState<IFilterOpts[]>([]);
  const [subcategoryMap, setSubcategoryMap] = useState<
    Record<string, IFilterOpts[]>
  >({});

  const [pageSize] = useState(10);
  const [page, setPage] = useState(1);
  const [pageCount, setPageCount] = useState(0);
  const [count, setCount] = useState(0);

  /* ---------------- LOAD CATEGORIES ---------------- */
  const fetchCategories = useCallback(async () => {
    try {
      const res = await Axios.get("/api/admin/resource-hub/get-categories");
      const { categories: catList, subcategories: subMap } = res.data;

      setCategories(catList.map((c: string) => ({ value: c, checked: false })));

      const mappedSubs: Record<string, IFilterOpts[]> = {};
      Object.entries(subMap).forEach(([cat, subs]) => {
        mappedSubs[cat] = (subs as string[]).map((s) => ({
          value: s,
          checked: false,
        }));
      });

      setSubcategoryMap(mappedSubs);
    } catch {
      message.error(t("failedToLoadCategories"));
    }
  }, [message, t]);

  useEffect(() => {
    fetchCategories();
  }, []);

  /* ---------------- FETCH RESOURCES ---------------- */
  const fetchResources = useCallback(async () => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }
    try {
      setLoading(true);
      const res = await Axios.get("/api/admin/resource-hub/get-resources", {
        params: {
          page,
          pageSize,
          search: search || undefined,
          category: category.length ? category.join(",") : undefined,
          subcategory: subcategory.length ? subcategory.join(",") : undefined,
        },
      });

      const total = res.data.count || 0;

      setResources(res.data.data || []);
      setCount(total);
      setPageCount(Math.ceil(total / pageSize));
    } catch (err: any) {
      message.error(err?.message ?? t("somethingWentWrong"));
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, pageSize, search, category, subcategory, message, t]);

  /* ---------------- DEBOUNCED SEARCH & FILTER ---------------- */
  useEffect(() => {
    if (searchDebounceRef.current) {
      clearTimeout(searchDebounceRef.current);
    }

    searchDebounceRef.current = setTimeout(() => {
      setPage(1);
      fetchResources();
    }, 400);

    return () => {
      if (searchDebounceRef.current) {
        clearTimeout(searchDebounceRef.current);
      }
    };
  }, [search, category, subcategory]);

  /* ---------------- PAGE CHANGE ---------------- */
  useEffect(() => {
    fetchResources();
  }, [page]);

  /* ---------------- CREATE / UPDATE ---------------- */
  const handleResourceSuccess = async (
    resource: IResource,
    isEdit: boolean
  ) => {
    try {
      isEdit
        ? await Axios.put("/api/admin/resource-hub/update-resource", resource)
        : await Axios.post("/api/admin/resource-hub/create-resource", resource);

      message.success(
        isEdit
          ? t("modal.resourceUpdatedSuccess")
          : t("modal.resourceCreatedSuccess")
      );

      setAddEditModalOpen(false);
      setSelectedResource(undefined);
      fetchResources();
      fetchCategories();
    } catch {
      message.error(t("somethingWentWrong"));
    }
  };

  const handleDeleteResource = (resource: IResource) => {
    modal.confirm({
      title: t("deleteConfirmTitle"),
      content: t("deleteConfirmDesc"),
      okType: "danger",
      centered: true,
      onOk: async () => {
        try {
          await Axios.delete("/api/admin/resource-hub/delete-resource", {
            data: { id: resource.id },
          });
          message.success(t("resourceDeletedSuccess"));
          fetchResources();
          fetchCategories();
        } catch {
          message.error(t("somethingWentWrong"));
        }
      },
    });
  };

  /* ---------------- VIDEO ---------------- */
  const handlePlayVideo = (resource: IResource) => {
    if (!resource.video_url) {
      message.info(t("noVideoAvailable"));
      return;
    }
    setActiveVideoUrl(resource.video_url);
    setVideoModalOpen(true);
  };

  /* ---------------- MODALS ---------------- */
  const openAddModal = () => {
    setSelectedResource(undefined);
    setAddEditModalOpen(true);
  };

  const openEditModal = (resource: IResource) => {
    setSelectedResource(resource);
    setAddEditModalOpen(true);
  };

  useEffect(() => {
    if (!editMode) {
      setAddEditModalOpen(false);
      setSelectedResource(undefined);
    }
  }, [editMode]);

  return (
    <>
      {addEditModalOpen && (
        <AddEditResourceModal
          open
          resource={selectedResource}
          categories={categories.map((c) => c.value)}
          subcategoryMap={Object.fromEntries(
            Object.entries(subcategoryMap).map(([k, v]) => [
              k,
              v.map((o) => o.value),
            ])
          )}
          onCancel={() => {
            setAddEditModalOpen(false);
            setSelectedResource(undefined);
          }}
          onSuccess={handleResourceSuccess}
        />
      )}

      {videoModalOpen && (
        <PlayVideoModal
          open
          videoUrl={activeVideoUrl}
          onCancel={() => {
            setVideoModalOpen(false);
            setActiveVideoUrl(undefined);
          }}
        />
      )}

      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div className="text-22 font-medium">{t("title")}</div>
        <div className="flex items-center gap-4">
          <span>{t("editMode")}</span>
          <Switch checked={editMode} onChange={setEditMode} />
          {editMode && (
            <Button icon={<PlusOutlined />} onClick={openAddModal}>
              {t("addResource")}
            </Button>
          )}
        </div>
      </div>

      {/* Filters */}
      <ResourceHubFilters
        categories={categories}
        subcategoryMap={subcategoryMap}
        onSearch={setSearch}
        onCategoryChange={(cats) => {
          setCategory(cats);
          setSubcategory([]);
        }}
        onSubcategoryChange={setSubcategory}
      />

      {/* Content */}
      {loading ? (
        <div className="h-[300px] flex justify-center items-center">
          <Spinner />
        </div>
      ) : resources.length === 0 ? (
        <div className="py-16 text-center opacity-60">{t("emptyState")}</div>
      ) : (
        <ResourceList
          resources={resources}
          editable={editMode}
          onEdit={openEditModal}
          onDelete={handleDeleteResource}
          onPlayVideo={handlePlayVideo}
        />
      )}

      {!loading && resources.length > 0 && (
        <div className="px-6 pt-6 flex justify-between items-center border-t">
          <span>
            {Math.min(page * pageSize, count)} {t("of")} {count}
          </span>
          <Pagination
            activePage={page}
            maxPages={pageCount}
            onPageChange={setPage}
          />
        </div>
      )}
    </>
  );
}
