import { useRouter } from "next/router";
import { useEffect, useState } from "react";

import { IProduct } from "@/types/product";

import Pagination from "@/components/Customized/Pagination";
import ProductFilters from "@/components/Others/ProductFilters";
import { useShared } from "@/context/SharedContext";
import { IFilter, IStateRange } from "@/types/filter";
import { ISort } from "@/types/sort";
import Axios from "@/utils/axios";
import { formatCommas } from "@/utils/functions";
import useTranslation from "next-translate/useTranslation";
import { usePathname } from "next/navigation";
import OldProductsTable from "../Tables/OldProductsTable";

interface ProductsViewProsp {
  previewMode?: boolean;
  apiUrl?: string;
  apiParams?: any;
  noPagination?: boolean;
  showFavoriteRemove?: boolean;
}

export default function ProductsView({
  apiUrl,
  noPagination = false,
  apiParams = {},
  showFavoriteRemove = false,
}: ProductsViewProsp) {
  const { t, lang } = useTranslation("global");
  const router = useRouter();
  const pathname = usePathname();
  const { customer, updateCart } = useShared();

  const [initialRender, setInitialRender] = useState(true);

  // general
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState<IProduct[]>([]);
  const [loadingCount, setLoadingCount] = useState<number | null>(null);

  // pagination
  const [pageSize] = useState(noPagination ? 1000 : 20);
  const [page, setPage] = useState(1);
  const [pageCount, setPageCount] = useState(0);
  const [count, setCount] = useState(0);

  // filters & sortings
  const [search, setSearch] = useState("");
  const [sortColumn, setSortColumn] = useState("DEFAULT");
  const [sortDirection, setSortDirection] = useState<ISort>("ASC");
  const [filters, setFilters] = useState<IFilter[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [statFilters, setStatFilters] = useState<IStateRange[]>([]);
  const [showFavorites, setShowFavorites] = useState(false);
  const [priceRange, setPriceRange] = useState({
    min: 0,
    max: 99999,
  });

  const handleReset = () => {
    setSortColumn("DEFAULT");
    setSortDirection("ASC");
    setSearch("");
    setStatFilters([]);
    setShowFavorites(false);
  };

  const handleSort = (column: string) => {
    if (sortColumn !== column) {
      setSortColumn(column);
      setSortDirection("ASC");
    } else if (sortDirection === "DSC") {
      setSortColumn("DEFAULT");
      setSortDirection("ASC");
    } else if (sortColumn === column) {
      setSortDirection("DSC");
    }
  };

  const handleBuy = (index: number) => async () => {
    let product = products[index];
    updateCart("ADD", [{ PRODUCT: product.DOMAIN }]);
  };

  const fetchData = async () => {
    setLoadingCount((prev) => (prev ? prev + 1 : 1));
    setLoading(true);

    console.log("Loading...");

    let jsonString = sessionStorage.getItem("products_view_filters") ?? "";
    let sessionData;

    if (jsonString?.length) {
      sessionData = await JSON.parse(jsonString);
    }

    let dataToSend = {
      pageSize,
      lang,
      page: sessionData?.page ?? page,
      search: sessionData?.search ?? search,
      filters: sessionData?.filters ?? filters,
      statFilters: sessionData?.statFilters ?? statFilters,
      priceRange: sessionData?.priceRange ?? priceRange,
      sortColumn: sessionData?.sortColumn ?? sortColumn,
      sortDirection: sessionData?.sortDirection ?? sortDirection,
      showFavorites: sessionData?.showFavorites ?? showFavorites,
      categories: sessionData?.categories ?? categories,
      ...apiParams,
    };

    if (search) {
      dataToSend.search = search;
    } else if (!!router.query?.search) {
      // @ts-ignore
      dataToSend.search = router.query?.search;
    }

    if (!!router.query?.page) {
      // @ts-ignore
      dataToSend.page = router.query?.page;
    } else if (page) {
      dataToSend.page = page;
    }

    router.replace(pathname);

    let { data, error, count } = await Axios.post(
      apiUrl ?? "/api/contentlinks/get",
      dataToSend
    ).then((res) => res.data);

    if (!!error) {
      setPage(1);
    }

    setProducts(data);
    setCount(count ?? 0);
    setPageCount(Math.ceil(count / pageSize) ?? 0);
    setLoadingCount((prev) => (prev ? prev - 1 : 0));
  };

  // useEffects --->

  useEffect(() => {
    if (loadingCount === 0) setLoading(false);
  }, [loadingCount]);

  useEffect(() => {
    if (initialRender) return;
    fetchData();
  }, [page, lang]);

  // Filters --->
  useEffect(() => {
    if (initialRender) return;

    const handler = setTimeout(() => {
      setPage(1);
      fetchData();
    }, 300);

    return () => {
      clearTimeout(handler);
    };
  }, [
    showFavorites,
    sortColumn,
    sortDirection,
    JSON.stringify(filters),
    JSON.stringify(statFilters),
    JSON.stringify(priceRange),
    JSON.stringify(categories),
  ]);
  //

  // Initial --->
  useEffect(() => {
    if (customer?.ID && initialRender) {
      let jsonString = sessionStorage.getItem("products_view_filters") ?? "";

      let sessionData;

      if (jsonString?.length) {
        sessionData = JSON.parse(jsonString);
      }

      if (sessionData?.search !== undefined) setSearch(sessionData.search);
      if (sessionData?.page !== undefined) setPage(sessionData.page);
      if (sessionData?.filters?.length) setFilters(sessionData.filters);
      if (sessionData?.statFilters?.length)
        setStatFilters(sessionData.statFilters);
      if (sessionData?.showFavorites !== undefined)
        setShowFavorites(sessionData.showFavorites);
      if (sessionData?.priceRange !== undefined)
        setPriceRange(sessionData.priceRange);
      if (sessionData?.sortColumn !== undefined)
        setSortColumn(sessionData.sortColumn);
      if (sessionData?.sortDirection !== undefined)
        setSortDirection(sessionData.sortDirection);
      if (sessionData?.categories?.length)
        setCategories(sessionData.categories);

      setTimeout(() => {
        fetchData();
        setInitialRender(false);
      }, 500);
    }
  }, [customer]);
  //

  // Search --->
  useEffect(() => {
    if (initialRender) return;

    const handler = setTimeout(() => {
      setPage(1);
      fetchData();
    }, 500);

    return () => {
      clearTimeout(handler);
    };
  }, [search]);
  //

  useEffect(() => {
    let { page }: any = router.query;

    if (!!page) {
      setPage(+page);
    }
  }, [router.query]);

  // Set Session --->
  useEffect(() => {
    if (initialRender) return;
    sessionStorage.setItem(
      "products_view_filters",
      JSON.stringify({
        search,
        page,
        filters,
        statFilters,
        showFavorites,
        priceRange,
        sortColumn,
        sortDirection,
        categories,
      })
    );
  }, [
    JSON.stringify(filters),
    JSON.stringify(statFilters),
    JSON.stringify(priceRange),
    JSON.stringify(categories),
    showFavorites,
    sortColumn,
    sortDirection,
    search,
    page,
  ]);
  //

  return (
    <div>
      <div className="px-[24px] pb-[24px] pt-[10px]">
        <ProductFilters
          search={search}
          onSearch={setSearch}
          onCategoriesChange={setCategories}
          onFiltersChange={setFilters}
          onStatFavorites={setStatFilters}
          onPriceFilter={setPriceRange}
          onShowFavorites={setShowFavorites}
          onReset={handleReset}
        />
      </div>

      <div>
        <div className="relative">
          <div className="absolute w-full z-[2] top-0">
            <hr className="w-full absolute -top-[1px] border-outline-2" />
            <hr className="w-full absolute top-[42px] border-outline-2" />
          </div>
          {/* <div className="overflow-x-hidden w-[calc(100vw-345px)] min-[1920px]:w-[calc(100vw-380px)]  max-w-[1380px]"> */}
          <div className="overflow-x-auto w-full">
            <OldProductsTable
              backUrl={`${pathname}?page=${page}&search=${search}`}
              loading={loading}
              products={products}
              onBuy={handleBuy}
              onSort={handleSort}
              activeSortColumn={sortColumn}
              showFavoriteRemove={showFavoriteRemove}
              project={apiParams?.project}
              onFavRemove={() => fetchData()}
            />
          </div>
        </div>
        <hr />
      </div>

      {!noPagination && (
        <div className="text-[#6b7280] font-medium px-7 py-6 flex justify-between items-center">
          <span>
            {count < pageSize ? count : pageSize} of {formatCommas(count)}
          </span>

          <div className="flex justify-end items-center">
            <Pagination
              activePage={page}
              maxPages={pageCount}
              onPageChange={setPage}
            />
          </div>
        </div>
      )}
    </div>
  );
}
