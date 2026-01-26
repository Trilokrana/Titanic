import Spinner from "@/components/Customized/Spinner";
import { useRouter } from "@/i18n/routing";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import { IProduct } from "@/types/product";

import Pagination from "@/components/Customized/Pagination";
import { IFilter, IStateRange } from "@/types/filter";
import { ISort } from "@/types/sort";
import Axios from "@/utils/axios";
import { formatCommas } from "@/utils/functions";
import { cn } from "@/utils/cn";
import AdminProductsTable from "../Tables/AdminProductsTable";
import AdminProductFilters from "./AdminProductFilters";
import { ClientPageRoot } from "next/dist/client/components/client-page";

interface AdminProductsViewProsp {
  onSettings: (product: IProduct) => void;
  onRatings: (product: IProduct) => void;
  onBuyingPriceUpdateClick: (product: IProduct) => void;
  setRefreshProducts: any;
}

export default function AdminProductsView({
  onSettings,
  onRatings,
  onBuyingPriceUpdateClick,
  setRefreshProducts,
}: AdminProductsViewProsp) {
  const router = useRouter();
  const searchParams = useSearchParams();

  // general
  const [loading, setLoading] = useState(true);
  const [enableFilters, setEnableFilters] = useState(false);
  const [products, setProducts] = useState<IProduct[]>([]);

  // pagination
  const [pageSize] = useState(50);
  const [page, setPage] = useState(1);
  const [pageCount, setPageCount] = useState(0);
  const [count, setCount] = useState(0);

  // filters & sortings
  const [filtersApplied, setFiltersApplied] = useState(false);
  const [search, setSearch] = useState("");
  const [sortColumn, setSortColumn] = useState("INDEX");
  const [sortDirection, setSortDirection] = useState<ISort>("ASC");
  const [filters, setFilters] = useState<IFilter[]>([]);
  const [statFilters, setStatFilters] = useState<IStateRange[]>([]);
  const [showFavorites, setShowFavorites] = useState(false);
  const [showLowTrafficProducts, setShowLowTrafficProducts] = useState(false);
  const [priceRange, setPriceRange] = useState({
    min: 0,
    max: 99999,
  });

  const handleReset = () => {
    setSortColumn("INDEX");
    setSortDirection("ASC");
    setSearch("");
    setShowFavorites(false);
    setShowLowTrafficProducts(false);
  };

  const handleSort = (column: string) => {
    if (sortColumn !== column) {
      setSortColumn(column);
      setSortDirection("ASC");
    } else if (sortDirection === "DSC") {
      setSortColumn("INDEX");
      setSortDirection("ASC");
    } else if (sortColumn === column) {
      setSortDirection("DSC");
    }
  };

  const fetchInitialData = async () => {
    let dataToSend = {
      page,
      pageSize,
      search,
      filters,
      statFilters,
      priceRange,
      sortColumn,
      sortDirection,
      showLowTrafficProducts,
    };

    if (search) {
      dataToSend.search = search;
    } else if (searchParams.get("search")) {
      dataToSend.search = searchParams.get("search") || "";
    }

    let { data, error, count } = await Axios.post(
      "/api/admin/get-products",
      dataToSend
    ).then((res) => res.data);

    setProducts(data);
    setCount(count ?? 0);
    setPageCount(Math.ceil(count / pageSize) ?? 0);
    setLoading(false);

    if (!enableFilters) {
      setTimeout(() => {
        setEnableFilters(true);
      }, 1000);
    }

    if (filters.length || search.length) {
      setFiltersApplied(true);
    }
  };

  // useEffect
  // ---------
  useEffect(() => {
    setLoading(true);
  }, [page]);

  useEffect(() => {
    if (!loading && enableFilters) {
      setPage(1);
      setLoading(true);
    }
  }, [
    filters,
    showFavorites,
    priceRange,
    sortColumn,
    sortDirection,
    showLowTrafficProducts,
  ]);

  useEffect(() => {
    if (!loading) setTimeout(() => setLoading(true), 1000);
  }, [search]);

  useEffect(() => {
    if (loading) fetchInitialData();
  }, [loading]);

  useEffect(() => {
    setRefreshProducts(() => () => {
      setPage(1);
      setLoading(true);
    });
  }, []);

  return (
    <div>
      <div className="pt-6">
        <AdminProductFilters
          onSearch={setSearch}
          onFiltersChange={setFilters}
          onStatFavorites={setStatFilters}
          onPriceFilter={setPriceRange}
          onShowFavorites={setShowFavorites}
          filtersApplied={filtersApplied}
          onReset={handleReset}
          onToggleShowLowTrafficProducts={() => {
            setShowLowTrafficProducts(!showLowTrafficProducts);
          }}
        />
      </div>

      <div>
        {loading ? (
          <div
            className={cn("-full flex h-[80vh] items-center justify-center", {
              "h-[80vh]": true,
              "h-[calc(100vh-350px)!important]": false,
            })}
          >
            <Spinner />
          </div>
        ) : (
          <div className="relative pt-3">
            <div className="absolute top-0 z-[2] w-full">
              <hr className="absolute -top-[1px] w-full border-gray-100" />
              <hr className="absolute top-[44px] w-full border-gray-100" />
            </div>
            <AdminProductsTable
              products={products}
              onSetting={onSettings}
              onRatings={onRatings}
              onSort={handleSort}
              activeSortColumn={sortColumn}
              onBuyingPriceUpdateClick={onBuyingPriceUpdateClick}
            />
          </div>
        )}
        <hr />
      </div>

      <div className="flex items-center justify-between px-6 pt-6 pb-2 font-medium text-[#6b7280]">
        <span>
          {count < pageSize ? count : pageSize} of {formatCommas(count)}
        </span>

        <div className="flex items-center justify-end">
          <Pagination
            activePage={page}
            maxPages={pageCount}
            onPageChange={setPage}
          />
        </div>
      </div>
    </div>
  );
}
