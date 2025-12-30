import Pagination from "@/components/Customized/Pagination";
import { FilterIcon, SearchIcon } from "@/components/Icons";
import Show from "@/components/Others/Show";
import AdminProductsTableNew from "@/components/Tables/AdminProductsTableNew";
import { sortColumns } from "@/data/adminProductsSorting";
import Categories, { ExplicitCategories } from "@/data/categories";
import { CountriesFilters } from "@/data/countries";
import { LanguagesFilter } from "@/data/languages";
import { LinkTypes } from "@/data/link-types";
import Tlds from "@/data/tlds";
import { Trends } from "@/data/trends";
import {
  CustomButton,
  CustomCollapse,
  CustomSelect,
  JointInput,
} from "@/styles/ProductTableStyles";
import Axios from "@/utils/axios";
import { extractDomain } from "@/utils/functions";
import { CloseOutlined } from "@ant-design/icons";
import {
  ArrowUturnLeftIcon,
  ChevronDownIcon,
} from "@heroicons/react/24/outline";
import {
  Button,
  Collapse,
  Empty,
  Input,
  InputNumber,
  Popover,
  Spin,
  Switch,
  Tooltip,
} from "antd";
import { cn } from "@/utils/cn";
import Spinner from "@/components/Customized/Spinner";
import { useLocale, useTranslations } from "next-intl";
import React, { useEffect, useRef, useState } from "react";

const StatFiltersConfigs = [
  {
    key: "DR",
    label: "Domain Rating",
    min: 0,
    max: 100,
    step: 5,
  },
  {
    key: "DA",
    label: "Domain Authority",
    min: 0,
    max: 100,
    step: 5,
  },
  {
    key: "SI",
    label: "Visibility index",
    min: 0,
    max: 1000,
    step: 1,
  },
  {
    key: "RD",
    label: "Referring Domains",
    min: 0,
    max: 1000000,
    step: 100,
  },
  {
    key: "TRAFFIC",
    label: "Traffic",
    min: 0,
    max: 300000000,
    step: 1000,
  },
  {
    key: "LD",
    label: "Linked Domains",
    min: 0,
    max: 7000000,
    step: 1000,
  },
  {
    key: "SS",
    label: "Spam Score",
    min: 0,
    max: 100,
    step: 5,
  },
  {
    key: "RL_RATIO",
    label: "R/L Ratio",
    min: 0,
    max: 100000,
    step: 0.001,
  },
];

const getInitialStatFilters = () => [
  { key: "DR", min: null, max: null, displayMinVal: null, displayMaxVal: null },
  { key: "DA", min: null, max: null, displayMinVal: null, displayMaxVal: null },
  { key: "SI", min: null, max: null, displayMinVal: null, displayMaxVal: null },
  { key: "RD", min: null, max: null, displayMinVal: null, displayMaxVal: null },
  {
    key: "TRAFFIC",
    min: null,
    max: null,
    displayMinVal: null,
    displayMaxVal: null,
  },
  { key: "LD", min: null, max: null, displayMinVal: null, displayMaxVal: null },
  { key: "SS", min: null, max: null, displayMinVal: null, displayMaxVal: null },
  {
    key: "RL_RATIO",
    min: null,
    max: null,
    displayMinVal: null,
    displayMaxVal: null,
  },
];

const AdminProductsTableView = ({ section = "ALL" }) => {
  const t = useTranslations("AdminProducts");
  const lang = useLocale();
  const priceDebounceTimer = useRef<NodeJS.Timeout | null>(null);
  const marginDebounceTimer = useRef<NodeJS.Timeout | null>(null);
  const isRestoringRef = useRef(true);
  const storageKey = `adminProductsTable:${section}`;
  const mountedRef = useRef(false);
  const lastPayloadKeyRef = useRef<string | null>(null);
  const lastFetchTimeRef = useRef<number | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const requestCounterRef = useRef(0);
  const inFlightRef = useRef(false);
  const [isRestoringState, setIsRestoringState] = useState(true);
  const loadingStartRef = useRef<number | null>(null);
  const MIN_SPINNER_MS = 200;

  const [loading, setLoading] = useState(false);
  const [initialLoad, setInitialLoad] = useState(true);
  const [products, setProducts] = useState([]);
  const [selectedRowIds, setSelectedRowIds] = useState<any[]>([]);
  const [selectAllRows, setSelectAllRows] = useState(false);

  // Consolidated filter/UI state via reducer to allow atomic restore
  const initialState = {
    searchInput: "",
    showStatFilters: false,
    sortColumn: undefined as string | undefined,
    sortOrder: undefined as "ASC" | "DESC" | undefined,
    statFilters: getInitialStatFilters(),
    includedInPackages: undefined as boolean | undefined,
    deliveredOnly: false,
    buyingPriceAvailable: false,
    project: { PROJECT: undefined, INCLUDE: false },
    publisherPackageId: undefined as string | undefined,
    priceRange: { min: null as number | null, max: null as number | null },
    marginPercentageRange: {
      min: null as number | null,
      max: null as number | null,
    },
    filters: {
      CATEGORY: [] as string[],
      LANGUAGE: [] as string[],
      COUNTRY: [] as string[],
      TREND: [] as string[],
      TYPE: [] as string[],
      TLD: [] as string[],
      EXPLICIT_CATEGORY: [] as string[],
      AVAILABLE: true,
    },
    page: 1,
  };

  type Action =
    | { type: "INIT_RESTORE"; payload: Partial<typeof initialState> }
    | { type: "SET_FIELD"; key: keyof typeof initialState; value: any }
    | { type: "SET_FILTERS"; value: typeof initialState.filters }
    | { type: "SET_STAT_FILTER"; index: number; value: any }
    | { type: "SET_PAGE"; value: number }
    | { type: "RESET" };

  const reducer = (state: typeof initialState, action: Action) => {
    switch (action.type) {
      case "INIT_RESTORE":
        return { ...state, ...action.payload };
      case "SET_FIELD":
        return { ...state, [action.key]: action.value };
      case "SET_FILTERS":
        return { ...state, filters: action.value };
      case "SET_STAT_FILTER": {
        const next = state.statFilters.map((s, i) =>
          i === action.index ? { ...s, ...action.value } : s,
        );
        return { ...state, statFilters: next };
      }
      case "SET_PAGE":
        return { ...state, page: action.value };
      case "RESET":
        return initialState;
      default:
        return state;
    }
  };

  const [state, dispatch] = React.useReducer(reducer, initialState);

  const {
    searchInput,
    showStatFilters,
    sortColumn,
    sortOrder,
    statFilters,
    includedInPackages,
    deliveredOnly,
    buyingPriceAvailable,
    project,
    publisherPackageId,
    priceRange,
    marginPercentageRange,
    filters,
    page: currentPage,
  } = state;
  const [loadingProjects, setLoadingProjects] = useState(false);
  const [projects, setProjects] = useState<any[]>([]);
  const projectSearchDebounceTimer = useRef<NodeJS.Timeout | null>(null);

  const [loadingPublisherPackages, setLoadingPublisherPackages] =
    useState(false);
  const [publisherPackages, setPublisherPackages] = useState<any[]>([]);
  const packageSearchDebounceTimer = useRef<NodeJS.Timeout | null>(null);

  // pagination
  const pageSize = 10;
  const [pageCount, setPageCount] = useState(0);

  const fetchProducts = async (overrideDataToSend?: any) => {
    setInitialLoad(false);

    // increment request counter for ordering guard
    const requestId = ++requestCounterRef.current;

    // Debug: starting fetchProducts
    let restoredApiPayload: any = null;
    try {
      // eslint-disable-next-line no-console
      console.debug("fetchProducts start:", {
        requestId,
        section,
        isRestoring: isRestoringRef.current,
        mounted: mountedRef.current,
      });
    } catch (e) {}

    try {
      const basePayload = {
        page: currentPage,
        limit: pageSize,
        search: extractDomain(searchInput),
        categories: filters.CATEGORY,
        explicitCategories: filters.EXPLICIT_CATEGORY,
        countries: filters.COUNTRY,
        languages: filters.LANGUAGE,
        trends: filters.TREND,
        types: filters.TYPE,
        tlds: filters.TLD,
        statFilters,
        priceRange,
        marginPercentageRange,
        sortColumn,
        sortOrder,
        section,
        project,
        publisherPackageId,
        available: filters.AVAILABLE,
        includedInPackages,
        deliveredOnly,
        buyingPriceAvailable,
      };

      const dataToSend = overrideDataToSend
        ? { ...basePayload, ...overrideDataToSend }
        : basePayload;

      // if caller provided an explicit override, clear last payload so dedupe doesn't skip
      if (overrideDataToSend) {
        lastPayloadKeyRef.current = null;
        lastFetchTimeRef.current = null;
      }

      // Support an internal override flag __skipDedupe which forces sending the request
      const skipDedupeFlag = !!(dataToSend && (dataToSend as any).__skipDedupe);

      // debug: show outgoing payload for tracing
      try {
        // eslint-disable-next-line no-console
        console.debug(
          "fetchProducts payload (requestId=",
          requestId,
          "):",
          dataToSend,
        );
      } catch (e) {}

      // dedupe: skip if identical request was sent very recently
      try {
        // build dedupe key ignoring internal flags
        const keyObj: any = { ...(dataToSend as any) };
        if (keyObj.__skipDedupe !== undefined) delete keyObj.__skipDedupe;
        const key = JSON.stringify(keyObj);
        const now = Date.now();
        if (
          lastPayloadKeyRef.current === key &&
          lastFetchTimeRef.current &&
          now - lastFetchTimeRef.current < 1000
        ) {
          try {
            // eslint-disable-next-line no-console
            console.debug("fetchProducts dedupe skip:", { requestId, section });
          } catch (e) {}
          // if caller asked to skip dedupe, continue
          if (!skipDedupeFlag) return;
        }
        lastPayloadKeyRef.current = key;
        lastFetchTimeRef.current = now;
      } catch (err) {
        // ignore stringify errors
      }

      // Cancel previous request if still running
      try {
        if (abortControllerRef.current) {
          abortControllerRef.current.abort();
        }
      } catch (e) {
        // ignore
      }
      const controller = new AbortController();
      abortControllerRef.current = controller;

      // mark request in-flight and show loader
      inFlightRef.current = true;
      loadingStartRef.current = Date.now();
      setLoading(true);

      // strip internal-only flags before sending
      const sendPayload: any = { ...(dataToSend as any) };
      if (sendPayload.__skipDedupe !== undefined)
        delete sendPayload.__skipDedupe;

      const { data } = await Axios.post(
        "/api/admin/product-management/get-products",
        sendPayload,
        { signal: controller.signal },
      );

      // Only apply response if this is still the latest request
      if (requestId === requestCounterRef.current) {
        setProducts(data?.products);
        setPageCount(Math.ceil(data?.totalCount / pageSize));
      }
    } catch (error: any) {
      // Ignore aborted requests
      if (error?.name === "CanceledError" || error?.code === "ERR_CANCELED") {
        // aborted - expected in some races
      } else {
        console.error("Error fetching products:", error);
      }
    } finally {
      try {
        // eslint-disable-next-line no-console
        console.debug("fetchProducts end:", { requestId, section });
      } catch (e) {}
      inFlightRef.current = false;
      try {
        const start = loadingStartRef.current;
        const now = Date.now();
        if (start && now - start < MIN_SPINNER_MS) {
          const wait = MIN_SPINNER_MS - (now - start);
          setTimeout(() => {
            loadingStartRef.current = null;
            setLoading(false);
          }, wait);
        } else {
          loadingStartRef.current = null;
          setLoading(false);
        }
      } catch (e) {
        loadingStartRef.current = null;
        setLoading(false);
      }
    }
  };

  // Save current reducer state to localStorage (guarded while restoring)
  const saveStateToStorage = (overrides: any = {}) => {
    if (isRestoringRef.current) return;
    try {
      const payload = {
        searchInput,
        sortColumn,
        sortOrder,
        statFilters,
        priceRange,
        marginPercentageRange,
        filters,
        includedInPackages,
        deliveredOnly,
        buyingPriceAvailable,
        project,
        publisherPackageId,
        page: currentPage,
        ...overrides,
      };
      localStorage.setItem(storageKey, JSON.stringify(payload));
    } catch (err) {
      console.error("Failed to save admin products filters to storage:", err);
    }
  };

  const handleSearchProjects = (value: string) => {
    if (projectSearchDebounceTimer.current) {
      clearTimeout(projectSearchDebounceTimer.current);
    }
    projectSearchDebounceTimer.current = setTimeout(async () => {
      setLoadingProjects(true);
      try {
        const { data } = await Axios.post(
          "/api/admin/product-management/search-projects",
          { search: value },
        );
        setProjects(data?.data || []);
      } catch (error) {
        console.error("Error searching projects:", error);
      } finally {
        setLoadingProjects(false);
      }
    }, 400);
  };

  const handleSearchPublisherPackages = (value: string) => {
    if (packageSearchDebounceTimer.current) {
      clearTimeout(packageSearchDebounceTimer.current);
    }
    packageSearchDebounceTimer.current = setTimeout(async () => {
      setLoadingPublisherPackages(true);
      try {
        const { data } = await Axios.post(
          "/api/admin/product-management/search-packages",
          { search: value },
        );
        setPublisherPackages(data?.data || []);
      } catch (error) {
        console.error("Error searching packages:", error);
      } finally {
        setLoadingPublisherPackages(false);
      }
    }, 400);
  };

  const handleSelectAll = () => {
    const allIds = selectAllRows ? [] : products?.map((item: any) => item?.ID);
    setSelectedRowIds(allIds);
    setSelectAllRows(!selectAllRows);
  };

  const handleSelectRow = (id: string) => {
    setSelectedRowIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleSearchChange = (e: any) => {
    dispatch({ type: "SET_PAGE", value: 1 });
    dispatch({
      type: "SET_FIELD",
      key: "searchInput",
      value: e.currentTarget.value,
    });
  };

  const handleReset = () => {
    // Clear persisted state for this section and reset local state.
    try {
      localStorage.removeItem(storageKey);
    } catch (err) {
      console.error("Failed to remove admin products storage on reset:", err);
    }

    // Prevent immediate persistence while resetting
    isRestoringRef.current = true;
    setIsRestoringState(true);

    // Reset reducer state atomically
    dispatch({ type: "RESET" });

    // allow saving again after reset and fetch with defaults
    // build explicit default payload so we don't rely on updated state values
    const defaultPayload = {
      page: 1,
      limit: pageSize,
      search: "",
      categories: [],
      explicitCategories: [],
      countries: [],
      languages: [],
      trends: [],
      types: [],
      tlds: [],
      statFilters: getInitialStatFilters(),
      priceRange: { min: null, max: null },
      marginPercentageRange: { min: null, max: null },
      sortColumn: undefined,
      sortOrder: undefined,
      section,
      project: { PROJECT: undefined, INCLUDE: false },
      publisherPackageId: undefined,
      available: true,
      includedInPackages: undefined,
      deliveredOnly: false,
      buyingPriceAvailable: false,
    };

    setTimeout(() => {
      // keep restoring flag until the reset fetch completes so spinner remains
      dispatch({ type: "SET_PAGE", value: 1 });
      fetchProducts(defaultPayload).finally(() => {
        isRestoringRef.current = false;
        setIsRestoringState(false);
      });
    }, 200);
  };

  const handleFiltersChange = (field: string) => (values: any) => {
    const _newFilters = { ...filters, [field]: values };
    dispatch({ type: "SET_FILTERS", value: _newFilters });
    dispatch({ type: "SET_PAGE", value: 1 });
  };

  const handlePriceFilterChange = (type: "min" | "max") => (value: any) => {
    const range = { ...priceRange };
    range[type] = value === "" || Number.isNaN(+value) ? null : +value;

    if (range.min === priceRange.min && range.max === priceRange.max) return;

    if (priceDebounceTimer.current) {
      clearTimeout(priceDebounceTimer.current);
    }

    priceDebounceTimer.current = setTimeout(() => {
      dispatch({ type: "SET_FIELD", key: "priceRange", value: range });
      dispatch({ type: "SET_PAGE", value: 1 });
    }, 500);
  };

  const handleMarginFilterChange = (type: "min" | "max") => (value: any) => {
    const range = { ...marginPercentageRange };
    range[type] = value === "" || Number.isNaN(+value) ? null : +value;

    if (
      range.min === marginPercentageRange.min &&
      range.max === marginPercentageRange.max
    )
      return;

    if (marginDebounceTimer.current) {
      clearTimeout(marginDebounceTimer.current);
    }

    marginDebounceTimer.current = setTimeout(() => {
      dispatch({
        type: "SET_FIELD",
        key: "marginPercentageRange",
        value: range,
      });
      dispatch({ type: "SET_PAGE", value: 1 });
    }, 500);
  };

  const handleStatInputChange =
    (index: number, type: "min" | "max") => (value: any) => {
      const cleaned = typeof value === "string" ? value.trim() : value;

      if (cleaned === "" || cleaned === null || cleaned === undefined) {
        // User cleared input: set null
        dispatch({ type: "SET_STAT_FILTER", index, value: { [type]: null } });
        return;
      }

      const numericValue = Number(cleaned);

      // Skip if not a number
      if (isNaN(numericValue)) return;

      // Prevent unnecessary updates
      if (numericValue === statFilters[index][type]) return;

      // Clamp to range
      if (
        (type === "min" && numericValue > StatFiltersConfigs[index].max) ||
        (type === "max" && numericValue < StatFiltersConfigs[index].min)
      ) {
        return;
      }

      dispatch({
        type: "SET_STAT_FILTER",
        index,
        value: { [type]: numericValue },
      });
    };

  const handleSetDisplayMinValue = (
    index: number,
    value: string | number | null,
  ) => {
    dispatch({
      type: "SET_STAT_FILTER",
      index,
      value: { displayMinVal: value },
    });
  };

  const handleSetDisplayMaxValue = (
    index: number,
    value: string | number | null,
  ) => {
    dispatch({
      type: "SET_STAT_FILTER",
      index,
      value: { displayMaxVal: value },
    });
  };

  const handleSetSortColumn = (value: string) => {
    dispatch({ type: "SET_FIELD", key: "sortColumn", value });
    dispatch({ type: "SET_PAGE", value: 1 });
  };

  // Load saved filters/sort from localStorage for this section
  useEffect(() => {
    // mark restoring so fetch effects don't run with defaults
    let restoredApiPayload: any = null;
    isRestoringRef.current = true;
    setIsRestoringState(true);
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        // Dispatch INIT_RESTORE with parsed values (defensive)
        const payload: any = {};
        if (parsed.searchInput !== undefined)
          payload.searchInput = parsed.searchInput;
        if (parsed.sortColumn !== undefined)
          payload.sortColumn = parsed.sortColumn;
        if (parsed.sortOrder !== undefined)
          payload.sortOrder = parsed.sortOrder;
        if (
          parsed.statFilters !== undefined &&
          Array.isArray(parsed.statFilters)
        )
          payload.statFilters = parsed.statFilters;
        if (parsed.priceRange !== undefined)
          payload.priceRange = parsed.priceRange;
        if (parsed.marginPercentageRange !== undefined)
          payload.marginPercentageRange = parsed.marginPercentageRange;
        if (parsed.filters !== undefined) payload.filters = parsed.filters;
        if (parsed.includedInPackages !== undefined)
          payload.includedInPackages = parsed.includedInPackages;
        if (parsed.deliveredOnly !== undefined)
          payload.deliveredOnly = parsed.deliveredOnly;
        if (parsed.buyingPriceAvailable !== undefined)
          payload.buyingPriceAvailable = parsed.buyingPriceAvailable;
        if (parsed.project !== undefined) payload.project = parsed.project;
        if (parsed.publisherPackageId !== undefined)
          payload.publisherPackageId = parsed.publisherPackageId;
        if (parsed.page !== undefined) payload.page = parsed.page;

        // Debug: log that we're restoring from storage
        try {
          // eslint-disable-next-line no-console
          console.debug(
            "Restoring admin products from storage for section:",
            section,
            payload,
          );
        } catch (e) {}
        dispatch({ type: "INIT_RESTORE", payload });
        // build explicit API payload from restored values so we don't race with state updates
        restoredApiPayload = {
          page: payload.page ?? 1,
          limit: pageSize,
          search: payload.searchInput ? extractDomain(payload.searchInput) : "",
          categories: (payload.filters && payload.filters.CATEGORY) || [],
          explicitCategories:
            (payload.filters && payload.filters.EXPLICIT_CATEGORY) || [],
          countries: (payload.filters && payload.filters.COUNTRY) || [],
          languages: (payload.filters && payload.filters.LANGUAGE) || [],
          trends: (payload.filters && payload.filters.TREND) || [],
          types: (payload.filters && payload.filters.TYPE) || [],
          tlds: (payload.filters && payload.filters.TLD) || [],
          statFilters: payload.statFilters ?? getInitialStatFilters(),
          priceRange: payload.priceRange ?? { min: null, max: null },
          marginPercentageRange: payload.marginPercentageRange ?? {
            min: null,
            max: null,
          },
          sortColumn: payload.sortColumn,
          sortOrder: payload.sortOrder,
          section,
          project: payload.project ?? { PROJECT: undefined, INCLUDE: false },
          publisherPackageId: payload.publisherPackageId,
          available:
            (payload.filters && payload.filters.AVAILABLE) !== undefined
              ? payload.filters.AVAILABLE
              : true,
          includedInPackages: payload.includedInPackages,
          deliveredOnly: payload.deliveredOnly,
          buyingPriceAvailable: payload.buyingPriceAvailable,
        };
      }
    } catch (err) {
      console.error(
        "Failed to restore admin products filters from storage:",
        err,
      );
    } finally {
      // use a small timeout to ensure state updates flush, then run the
      // initial fetch once and mark mounted so other effects don't duplicate it.
      setTimeout(() => {
        // perform initial fetch once after restore (or if nothing to restore)
        // Keep isRestoringRef true until the initial fetch completes so
        // other effects don't run and the spinner remains visible.
        try {
          // eslint-disable-next-line no-console
          console.debug(
            "Restore complete, will run initial fetch for section:",
            section,
          );
        } catch (e) {}

        if (!mountedRef.current) {
          mountedRef.current = true;
          // start fetch (prefer explicit restored payload to avoid racing with state)
          fetchProducts(restoredApiPayload ?? undefined).finally(() => {
            try {
              // eslint-disable-next-line no-console
              console.debug(
                "Initial fetch after restore finished, clearing restore flags for section:",
                section,
              );
            } catch (e) {}
            isRestoringRef.current = false;
            setIsRestoringState(false);
          });
        } else {
          // nothing to fetch, clear restoring flags
          isRestoringRef.current = false;
          setIsRestoringState(false);
        }
      }, 0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [section]);

  // Persist filters/sort to localStorage when relevant states change
  useEffect(() => {
    if (isRestoringRef.current) return;
    try {
      const payload = {
        searchInput,
        sortColumn,
        sortOrder,
        statFilters,
        priceRange,
        marginPercentageRange,
        filters,
        includedInPackages,
        deliveredOnly,
        buyingPriceAvailable,
        project,
        publisherPackageId,
      };
      localStorage.setItem(storageKey, JSON.stringify(payload));
    } catch (err) {
      console.error("Failed to save admin products filters to storage:", err);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    storageKey,
    searchInput,
    sortColumn,
    sortOrder,
    statFilters,
    priceRange,
    marginPercentageRange,
    filters,
    includedInPackages,
    deliveredOnly,
    buyingPriceAvailable,
    project,
    publisherPackageId,
  ]);

  useEffect(() => {
    if (isRestoringRef.current || !mountedRef.current) return;

    // set page to 1 in reducer and fetch immediately with explicit page override
    dispatch({ type: "SET_PAGE", value: 1 });
    fetchProducts({ page: 1 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    filters,
    priceRange,
    marginPercentageRange,
    sortColumn,
    sortOrder,
    section,
    project,
    publisherPackageId,
    includedInPackages,
    deliveredOnly,
    buyingPriceAvailable,
  ]);

  useEffect(() => {
    if (!initialLoad) {
      const delayDebounce = setTimeout(() => {
        dispatch({ type: "SET_PAGE", value: 1 });
        fetchProducts({ page: 1 });
      }, 500);

      return () => clearTimeout(delayDebounce);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput]);

  return (
    <div className="bg-white py-4 mb-6 border">
      <div className="px-6 space-y-6">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-x-[16px]">
            <Input
              variant="filled"
              prefix={<SearchIcon />}
              placeholder={t("Search")}
              className="h-[40px]"
              value={searchInput}
              style={{ width: 298 }}
              onChange={handleSearchChange}
              allowClear={true}
            />

            <CustomSelect
              allowClear
              variant="filled"
              showSearch
              placeholder={t("Sort by")}
              style={{ height: 40, width: 180 }}
              options={sortColumns.map((c) => ({
                value: c.value,
                label: t(c.label),
              }))}
              suffixIcon={
                <ChevronDownIcon className="w-[20px] fill-[#667085]" />
              }
              maxTagCount="responsive"
              value={sortColumn}
              onChange={(value: any) => {
                handleSetSortColumn(value);
              }}
              filterOption={(input, option) =>
                option?.label.toLowerCase().includes(input.toLowerCase())
              }
            />

            <CustomSelect
              allowClear
              variant="filled"
              placeholder={t("Sort order")}
              style={{ height: 40, width: 180 }}
              options={[
                { value: "ASC", label: "Aufsteigend (ASC)" },
                { value: "DESC", label: "Absteigend (DESC)" },
              ]}
              suffixIcon={
                <ChevronDownIcon className="w-[20px] fill-[#667085]" />
              }
              maxTagCount="responsive"
              value={sortOrder}
              onChange={(value: any) => {
                dispatch({ type: "SET_FIELD", key: "sortOrder", value });
                dispatch({ type: "SET_PAGE", value: 1 });
              }}
              filterOption={(input, option) =>
                option?.label.toLowerCase().includes(input.toLowerCase())
              }
              filterSort={(optionA, optionB) =>
                (optionA?.label ?? "")
                  .toLowerCase()
                  .localeCompare((optionB?.label ?? "").toLowerCase())
              }
            />

            <CustomSelect
              allowClear
              variant="filled"
              placeholder={t("Status")}
              style={{ height: 40, width: 120 }}
              options={[
                { value: true, label: "Active" },
                { value: false, label: "Inactive" },
              ]}
              suffixIcon={
                <ChevronDownIcon className="w-[20px] fill-[#667085]" />
              }
              maxTagCount="responsive"
              value={filters.AVAILABLE}
              onChange={(value: any) => handleFiltersChange("AVAILABLE")(value)}
            />

            {/* Project Select */}
            <Tooltip title="Filters the products that don't have backlinks to the selected project.">
              <CustomSelect
                allowClear
                variant="filled"
                showSearch
                placeholder={t("Project")}
                style={{ height: 40, width: 180 }}
                options={projects.map((p) => ({
                  value: p.PROJECT,
                  label: p.PROJECT,
                }))}
                suffixIcon={
                  <ChevronDownIcon className="w-[20px] fill-[#667085]" />
                }
                maxTagCount="responsive"
                value={project.PROJECT}
                onSearch={handleSearchProjects}
                loading={loadingProjects}
                onChange={(value: any) => {
                  dispatch({
                    type: "SET_FIELD",
                    key: "project",
                    value: { PROJECT: value, INCLUDE: false },
                  });
                  dispatch({
                    type: "SET_FIELD",
                    key: "deliveredOnly",
                    value: false,
                  });
                  dispatch({ type: "SET_PAGE", value: 1 });
                }}
                filterOption={(input, option) =>
                  option?.label.toLowerCase().includes(input.toLowerCase())
                }
                notFoundContent={
                  loadingProjects ? (
                    <div className="flex justify-center py-2 items-center">
                      <Spin size="small" />
                    </div>
                  ) : (
                    <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
                  )
                }
              />
            </Tooltip>
            {/* Margin filter */}
            <Popover
              placement="bottom"
              arrow={false}
              trigger={["click"]}
              overlayStyle={{ border: "none" }}
              content={
                <div className="flex items-center gap-[12px]">
                  <InputNumber
                    min={0}
                    step={100}
                    type="number"
                    placeholder={t("Min %")}
                    value={marginPercentageRange?.min}
                    onChange={(value) => handleMarginFilterChange("min")(value)}
                  />
                  <InputNumber
                    min={0}
                    step={100}
                    type="number"
                    placeholder={t("Max %")}
                    value={marginPercentageRange?.max}
                    onChange={(value) => handleMarginFilterChange("max")(value)}
                  />
                </div>
              }
            >
              <CustomButton
                iconPosition="end"
                icon={<ChevronDownIcon className="w-[20px] fill-[#667085]" />}
                style={{ height: 40, minWidth: 90 }}
                className={cn(
                  "!bg-[#F5F8FA] !text-[#00000040] border border-[#F5F8FA] focus:!border focus:!border-[#1677ff] focus:!shadow-none",
                  {
                    "!pl-[3px]":
                      !!marginPercentageRange.min ||
                      !!marginPercentageRange.max,
                  },
                )}
              >
                <div
                  className={cn({
                    "bg-white border border-[rgba(5,5,5,0.06)] ps-[8px] pe-[4px] rounded-[4px] flex items-center gap-[5px]":
                      !!marginPercentageRange.min ||
                      !!marginPercentageRange.max,
                  })}
                >
                  <div className="text-14">
                    {!!marginPercentageRange.min && !!marginPercentageRange.max
                      ? `${marginPercentageRange.min} - ${marginPercentageRange.max}`
                      : !!marginPercentageRange?.min
                        ? `Min: ${marginPercentageRange?.min}`
                        : !!marginPercentageRange?.max
                          ? `Max: ${marginPercentageRange?.max}`
                          : t("Margin %")}
                  </div>

                  {(!!marginPercentageRange.min ||
                    !!marginPercentageRange.max) && (
                    <CloseOutlined
                      className="h-[10px] w-[10px] cursor-pointer hover:opacity-80"
                      onClick={() =>
                        dispatch({
                          type: "SET_FIELD",
                          key: "marginPercentageRange",
                          value: { min: null, max: null },
                        })
                      }
                    />
                  )}
                </div>
              </CustomButton>
            </Popover>
          </div>
          <div className="flex gap-4 items-center">
            {/* Toggle Switch for Products with publisher buying price */}
            <Tooltip title="Show only products with buying price available from publisher.">
              <Switch
                checked={!!buyingPriceAvailable}
                onChange={(checked) => {
                  dispatch({
                    type: "SET_FIELD",
                    key: "buyingPriceAvailable",
                    value: checked,
                  });
                  dispatch({ type: "SET_PAGE", value: 1 });
                }}
                style={{
                  backgroundColor: buyingPriceAvailable ? undefined : "#d9d9d9",
                }}
              />
            </Tooltip>
            {/* Toggle Switch for Delivered Only Products */}
            <Tooltip title="Show only products with at least one delivered order.">
              <Switch
                checked={deliveredOnly}
                onChange={(checked) => {
                  dispatch({
                    type: "SET_FIELD",
                    key: "deliveredOnly",
                    value: checked,
                  });
                  dispatch({
                    type: "SET_FIELD",
                    key: "project",
                    value: { PROJECT: undefined, INCLUDE: false },
                  });
                  dispatch({ type: "SET_PAGE", value: 1 });
                }}
                style={{
                  backgroundColor: deliveredOnly ? undefined : "#d9d9d9",
                }}
              />
            </Tooltip>
            <Tooltip title="Stats filters">
              <Button
                iconPosition="end"
                className="border-0 h-[40px] min-w-[40px] text-[#475467]"
                icon={
                  <FilterIcon className="h-[20px] w-[20px] stroke-[#475467] stroke-1" />
                }
                onClick={() =>
                  dispatch({
                    type: "SET_FIELD",
                    key: "showStatFilters",
                    value: !showStatFilters,
                  })
                }
              />
            </Tooltip>

            <Tooltip title="Reset all filters">
              <Button
                iconPosition="end"
                className="border-0 h-[40px] min-w-[40px] text-[#475467]"
                onClick={handleReset}
                icon={
                  <ArrowUturnLeftIcon className="h-[22px] w-[22px] stroke-[#475467] stroke-[1.2px]" />
                }
              />
            </Tooltip>
          </div>
        </div>
        {/* Filters */}
        <div
          className={cn(
            "!font-medium flex items-center gap-x-[8px] gap-y-[12px] flex-wrap",
          )}
        >
          <Show IF={!section.startsWith("EXPLICIT")}>
            <CustomSelect
              allowClear
              mode="multiple"
              variant="filled"
              placeholder={t("Categories")}
              style={{ height: 40, width: 180 }}
              options={Categories.map((c) => ({
                value: c.CATEGORY,
                label: t(c.CATEGORY),
              }))}
              suffixIcon={
                <ChevronDownIcon className="w-[20px] fill-[#667085]" />
              }
              maxTagCount="responsive"
              value={filters.CATEGORY}
              onChange={handleFiltersChange("CATEGORY")}
              filterOption={(input, option) =>
                option?.label.toLowerCase().includes(input.toLowerCase())
              }
              filterSort={(optionA, optionB) =>
                (optionA?.label ?? "")
                  .toLowerCase()
                  .localeCompare((optionB?.label ?? "").toLowerCase())
              }
            />
          </Show>

          <Show IF={section.startsWith("EXPLICIT")}>
            <CustomSelect
              allowClear
              mode="multiple"
              variant="filled"
              placeholder={t("Explicit Categories")}
              style={{ height: 40, width: 200 }}
              options={ExplicitCategories.map((c) => ({
                value: c.value,
                label: t(c.label),
              }))}
              suffixIcon={
                <ChevronDownIcon className="w-[20px] fill-[#667085]" />
              }
              maxTagCount="responsive"
              value={filters.EXPLICIT_CATEGORY}
              onChange={handleFiltersChange("EXPLICIT_CATEGORY")}
              filterOption={(input, option) =>
                option?.label.toLowerCase().includes(input.toLowerCase())
              }
              filterSort={(optionA, optionB) =>
                (optionA?.label ?? "")
                  .toLowerCase()
                  .localeCompare((optionB?.label ?? "").toLowerCase())
              }
            />
          </Show>

          <CustomSelect
            allowClear
            mode="multiple"
            variant="filled"
            placeholder={t("Country")}
            style={{ height: 40, width: 170 }}
            options={CountriesFilters.map((c) => ({
              value: c,
              label: t(c),
            }))}
            suffixIcon={<ChevronDownIcon className="w-[20px] fill-[#667085]" />}
            maxTagCount="responsive"
            value={filters.COUNTRY}
            onChange={handleFiltersChange("COUNTRY")}
            filterOption={(input, option) =>
              option?.label.toLowerCase().includes(input.toLowerCase())
            }
            filterSort={(optionA, optionB) =>
              (optionA?.label ?? "")
                .toLowerCase()
                .localeCompare((optionB?.label ?? "").toLowerCase())
            }
          />

          <CustomSelect
            allowClear
            mode="multiple"
            variant="filled"
            placeholder={t("Language")}
            style={{ height: 40, width: 170 }}
            options={LanguagesFilter.map((l) => ({
              value: l,
              label: t(l),
            }))}
            suffixIcon={<ChevronDownIcon className="w-[20px] fill-[#667085]" />}
            maxTagCount="responsive"
            value={filters.LANGUAGE}
            onChange={handleFiltersChange("LANGUAGE")}
            filterOption={(input, option) =>
              option?.label.toLowerCase().includes(input.toLowerCase())
            }
            filterSort={(optionA, optionB) =>
              (optionA?.label ?? "")
                .toLowerCase()
                .localeCompare((optionB?.label ?? "").toLowerCase())
            }
          />

          <CustomSelect
            allowClear
            mode="multiple"
            variant="filled"
            placeholder="TLD"
            style={{ height: 40, width: 120 }}
            options={Tlds.map((t) => ({ value: t, label: t }))}
            suffixIcon={<ChevronDownIcon className="w-[20px] fill-[#667085]" />}
            value={filters.TLD}
            onChange={handleFiltersChange("TLD")}
            maxTagCount="responsive"
            filterOption={(input, option) =>
              option?.label.toLowerCase().includes(input.toLowerCase())
            }
            filterSort={(optionA, optionB) =>
              (optionA?.label ?? "")
                .toLowerCase()
                .localeCompare((optionB?.label ?? "").toLowerCase())
            }
          />

          <CustomSelect
            allowClear
            mode="multiple"
            variant="filled"
            placeholder="Trend"
            style={{ height: 40, width: 120 }}
            options={Trends.map((l) => ({ value: l, label: t(l) }))}
            suffixIcon={<ChevronDownIcon className="w-[20px] fill-[#667085]" />}
            maxTagCount="responsive"
            value={filters.TREND}
            onChange={handleFiltersChange("TREND")}
            filterOption={(input, option) =>
              option?.label.toLowerCase().includes(input.toLowerCase())
            }
          />

          {section != "NOFOLLOW" && (
            <CustomSelect
              allowClear
              variant="filled"
              placeholder="Type"
              style={{ height: 40, width: 120 }}
              options={LinkTypes.map((l) => ({ value: l, label: t(l) }))}
              suffixIcon={
                <ChevronDownIcon className="w-[20px] fill-[#667085]" />
              }
              maxTagCount="responsive"
              value={filters.TYPE}
              onChange={handleFiltersChange("TYPE")}
              filterOption={(input, option) =>
                option?.label.toLowerCase().includes(input.toLowerCase())
              }
            />
          )}

          <Popover
            placement="bottom"
            arrow={false}
            trigger={["click"]}
            overlayStyle={{ border: "none" }}
            content={
              <div className="flex items-center gap-[12px]">
                <InputNumber
                  min={0}
                  step={100}
                  type="number"
                  placeholder={t("Min")}
                  value={priceRange?.min}
                  onChange={(value) => handlePriceFilterChange("min")(value)}
                />
                <InputNumber
                  min={0}
                  step={100}
                  type="number"
                  placeholder={t("Max")}
                  value={priceRange?.max}
                  onChange={(value) => handlePriceFilterChange("max")(value)}
                />
              </div>
            }
          >
            <CustomButton
              iconPosition="end"
              icon={<ChevronDownIcon className="w-[20px] fill-[#667085]" />}
              style={{ height: 40, minWidth: 90 }}
              className={cn(
                "!bg-[#F5F8FA] !text-[#00000040] border border-[#F5F8FA] focus:!border focus:!border-[#1677ff] focus:!shadow-none",
                {
                  "!pl-[3px]": !!priceRange.min || !!priceRange.max,
                },
              )}
            >
              <div
                className={cn({
                  "bg-white border border-[rgba(5,5,5,0.06)] ps-[8px] pe-[4px] rounded-[4px] flex items-center gap-[5px]":
                    !!priceRange.min || !!priceRange.max,
                })}
              >
                <div className="text-14">
                  {!!priceRange.min && !!priceRange.max
                    ? `${priceRange.min} - ${priceRange.max}`
                    : !!priceRange?.min
                      ? `Min: ${priceRange?.min}`
                      : !!priceRange?.max
                        ? `Max: ${priceRange?.max}`
                        : t("Price")}
                </div>

                {(!!priceRange.min || !!priceRange.max) && (
                  <CloseOutlined
                    className="h-[10px] w-[10px] cursor-pointer hover:opacity-80"
                    onClick={() =>
                      dispatch({
                        type: "SET_FIELD",
                        key: "priceRange",
                        value: { min: null, max: null },
                      })
                    }
                  />
                )}
              </div>
            </CustomButton>
          </Popover>

          {/* Package Select */}
          <Tooltip title="Filters the products that belongs to the selected package only.">
            <CustomSelect
              allowClear
              variant="filled"
              showSearch
              placeholder={t("Publisher Package")}
              style={{ height: 40, width: 180 }}
              options={publisherPackages.map((p) => ({
                value: p.ID,
                label: p.PACKAGE_NAME,
              }))}
              suffixIcon={
                <ChevronDownIcon className="w-[20px] fill-[#667085]" />
              }
              maxTagCount="responsive"
              value={publisherPackageId}
              onSearch={handleSearchPublisherPackages}
              loading={loadingPublisherPackages}
              onChange={(value: any) => {
                dispatch({
                  type: "SET_FIELD",
                  key: "publisherPackageId",
                  value,
                });
                dispatch({ type: "SET_PAGE", value: 1 });
              }}
              filterOption={(input, option) =>
                option?.label.toLowerCase().includes(input.toLowerCase())
              }
              notFoundContent={
                loadingPublisherPackages ? (
                  <div className="flex justify-center py-2 items-center">
                    <Spin size="small" />
                  </div>
                ) : (
                  <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
                )
              }
            />
          </Tooltip>

          {/* Only Included in Packages */}
          <Tooltip title="Filters the products that belongs to atleast one package.">
            <CustomSelect
              disabled={!!publisherPackageId}
              allowClear
              variant="filled"
              showSearch
              placeholder={t("In Packages")}
              style={{ height: 40, width: 180 }}
              options={[
                { value: true, label: "Included in Packages" },
                { value: false, label: "Not Included in Packages" },
              ]}
              suffixIcon={
                <ChevronDownIcon className="w-[20px] fill-[#667085]" />
              }
              maxTagCount="responsive"
              value={includedInPackages}
              onChange={(value: any) => {
                dispatch({
                  type: "SET_FIELD",
                  key: "includedInPackages",
                  value,
                });
                dispatch({ type: "SET_PAGE", value: 1 });
              }}
            />
          </Tooltip>
        </div>
        {/* Stats filter */}
        <CustomCollapse ghost activeKey={showStatFilters + ""}>
          <Collapse.Panel key="true" header={false}>
            <div className="mt-[22px] grid grid-cols-4 gap-x-[40px] gap-y-[30px] px-[28px] py-[24px] rounded-[4px] border border-outline-2">
              {StatFiltersConfigs.map((item, index) => (
                <div key={index}>
                  <div className="pb-[10px]">
                    <div className="text-content text-12 text-[#475467]">
                      {t(item.label)}
                    </div>
                  </div>

                  <JointInput>
                    <Input
                      placeholder={t("Min")}
                      value={statFilters[index]?.displayMinVal ?? ""}
                      onKeyDown={(e) => {
                        const allowedKeys = [
                          "Backspace",
                          "Delete",
                          "ArrowLeft",
                          "ArrowRight",
                          "Tab",
                          ".",
                          ",", // allow dot and comma
                        ];

                        const isNumber = /^[0-9]$/.test(e.key);

                        if (!isNumber && !allowedKeys.includes(e.key)) {
                          e.preventDefault(); // block all other keys
                        }

                        // Prevent multiple commas or dots
                        const current = e.currentTarget.value;
                        if (
                          (e.key === "." &&
                            (current.includes(".") || current.includes(","))) ||
                          (e.key === "," &&
                            (current.includes(",") || current.includes(".")))
                        ) {
                          e.preventDefault();
                        }
                      }}
                      onChange={(e: any) => {
                        const raw = e.target.value;
                        handleSetDisplayMinValue(index, raw);

                        // Allow only digits, . or ,
                        const allowed = /^(\d+)?([.,]\d*)?$/;
                        if (!allowed.test(raw) && raw !== "") return;

                        const cleaned = raw.trim();
                        const parsed = Number(cleaned.replace(",", "."));

                        if (cleaned === "" || isNaN(parsed)) {
                          handleStatInputChange(index, "min")(null);
                        } else {
                          handleStatInputChange(index, "min")(parsed);
                        }
                      }}
                    />

                    <Input
                      placeholder={t("Max")}
                      value={statFilters[index]?.displayMaxVal ?? undefined}
                      onKeyDown={(e) => {
                        const allowedKeys = [
                          "Backspace",
                          "Delete",
                          "ArrowLeft",
                          "ArrowRight",
                          "Tab",
                          ".",
                          ",", // allow dot and comma
                        ];

                        const isNumber = /^[0-9]$/.test(e.key);

                        if (!isNumber && !allowedKeys.includes(e.key)) {
                          e.preventDefault(); // block all other keys
                        }

                        // Prevent multiple commas or dots
                        const current = e.currentTarget.value;
                        if (
                          (e.key === "." &&
                            (current.includes(".") || current.includes(","))) ||
                          (e.key === "," &&
                            (current.includes(",") || current.includes(".")))
                        ) {
                          e.preventDefault();
                        }
                      }}
                      onChange={(e: any) => {
                        const raw = e.target.value;
                        handleSetDisplayMaxValue(index, raw);

                        // Allow only digits, . or ,
                        const allowed = /^(\d+)?([.,]\d*)?$/;
                        if (!allowed.test(raw) && raw !== "") return;

                        const cleaned = raw.trim();
                        const parsed = Number(cleaned.replace(",", "."));

                        if (cleaned === "" || isNaN(parsed)) {
                          handleStatInputChange(index, "max")(null);
                        } else {
                          handleStatInputChange(index, "max")(parsed);
                        }
                      }}
                    />
                  </JointInput>
                </div>
              ))}

              <div className="flex justify-end col-span-4">
                <Button
                  variant="filled"
                  className={cn(
                    "group border h-[40px] w-[130px] text-14 border-[#3D50EA] text-[#3D50EA] hover:!bg-[#3D50EA] hover:!text-white",
                  )}
                  onClick={() => {
                    dispatch({ type: "SET_PAGE", value: 1 });
                    fetchProducts({ page: 1 });
                  }}
                >
                  {t("Apply Filters")}
                </Button>
              </div>
            </div>
          </Collapse.Panel>
        </CustomCollapse>
      </div>

      <Show IF={loading || isRestoringState}>
        <div className="h-[200px] flex justify-center items-center">
          <Spinner />
        </div>
      </Show>

      <Show IF={!loading && products?.length > 0}>
        <div className="pt-10">
          <AdminProductsTableNew
            products={products}
            onSelectRow={(id: string) => handleSelectRow(id)}
            onSelectAllRows={handleSelectAll}
            selectAllRows={selectAllRows}
            selectedRowIds={selectedRowIds}
            section={section}
            sortColumn={sortColumn}
            sortOrder={sortOrder}
            onSortChange={(
              column: string,
              order: "ASC" | "DESC" | undefined,
            ) => {
              dispatch({
                type: "SET_FIELD",
                key: "sortColumn",
                value: order ? column : undefined,
              });
              dispatch({ type: "SET_FIELD", key: "sortOrder", value: order });
              dispatch({ type: "SET_PAGE", value: 1 });
              fetchProducts({ page: 1 });
            }}
          />

          {/* Pagination starts */}
          <div className="px-6 pt-6 pb-2 flex justify-end items-center">
            <div className="flex justify-end items-center">
              <Pagination
                activePage={currentPage}
                maxPages={pageCount}
                onPageChange={(newPage) => {
                  dispatch({ type: "SET_PAGE", value: newPage });
                  saveStateToStorage();
                  fetchProducts({ page: newPage });
                }}
              />
            </div>
          </div>
          {/* Pagination ends*/}
        </div>
      </Show>
    </div>
  );
};

export default AdminProductsTableView;
