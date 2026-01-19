"use client";

import Axios from "@/utils/axios";
import { App, Switch } from "antd";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { useMessage } from "@/hooks/useMessage";
import { PlusOutlined } from "@ant-design/icons";
import type { IFilterOpts } from "@/types/filter";
import Button from "@/components/Customized/Button";
import Spinner from "@/components/Customized/Spinner";
import Pagination from "@/components/Customized/Pagination";
import ResourceList from "@/components/Others/ResourceList.tsx";
import AddEditResourceModal, {
  IResource,
} from "@/components/Modals/Others/AddEditResourceModal";
import PlayVideoModal from "@/components/Modals/Others/PlayVideoModal";
import ResourceHubFilters from "@/components/Others/ResourceHubFilters";
import { useDebounce } from "@/hooks/use-debounce";

export default function AdminResourceHubPage() {
  const { modal } = App.useApp();
  const t = useTranslations("ResourceHub");
  const message = useMessage();

  // Abort + dedupe
  const abortControllerRef = useRef<AbortController | null>(null);
  const lastRequestKeyRef = useRef<string>("");

  /* ---------------- STATE ---------------- */
  const [editMode, setEditMode] = useState(false);
  const [resources, setResources] = useState<IResource[]>([]);
  const [loading, setLoading] = useState(true);

  const [addEditModalOpen, setAddEditModalOpen] = useState(false);
  const [selectedResource, setSelectedResource] = useState<IResource>();

  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 400);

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

      setCategories((catList || []).map((c: string) => ({ value: c, checked: false })));

      const mappedSubs: Record<string, IFilterOpts[]> = {};
      Object.entries(subMap || {}).forEach(([cat, subs]) => {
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
  }, [fetchCategories]);

  /* ---------------- PARAMS + REQUEST KEY ---------------- */
  const resourceParams = useMemo(() => {
    return {
      page,
      pageSize,
      search: debouncedSearch?.trim() || undefined,
      category: category.length ? category.join(",") : undefined,
      subcategory: subcategory.length ? subcategory.join(",") : undefined,
    };
  }, [page, pageSize, debouncedSearch, category, subcategory]);

  const requestKey = useMemo(
    () => JSON.stringify(resourceParams),
    [resourceParams]
  );

  /* ---------------- FETCH RESOURCES (OPTIMIZED) ---------------- */
  const fetchResources = useCallback(async () => {
    // Dedupe same request (prevents double calls from effect churn)
    if (lastRequestKeyRef.current === requestKey) return;
    lastRequestKeyRef.current = requestKey;

    // Cancel previous request
    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setLoading(true);

    try {
      const res = await Axios.get("/api/admin/resource-hub/get-resources", {
        params: resourceParams,
        signal: controller.signal,
      });

      const total = res.data.count || 0;

      setResources(res.data.data || []);
      setCount(total);
      setPageCount(Math.ceil(total / pageSize));
    } catch (err: any) {
      if (err?.name !== "AbortError" && err?.name !== "CanceledError") {
        message.error(err?.message ?? t("somethingWentWrong"));
        // allow retry if a real error happened
        lastRequestKeyRef.current = "";
      }
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }, [requestKey, resourceParams, pageSize, message, t]);

  useEffect(() => {
    setPage(1);
    lastRequestKeyRef.current = "";
  }, [debouncedSearch, category, subcategory]);

  /* ---------------- UNIFIED FETCH EFFECT ---------------- */
  useEffect(() => {
    fetchResources();
    return () => {
      abortControllerRef.current?.abort();
    };
  }, [fetchResources]);

  /* ---------------- CLEANUP ON UNMOUNT ---------------- */
  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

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

      // Refresh both categories + resources
      lastRequestKeyRef.current = ""; // Force refetch
      await Promise.all([fetchCategories(), fetchResources()]);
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
            <Button
              icon={<PlusOutlined />}
              onClick={openAddModal}
              className="!h-[40px]"
            >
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
