import { BatchExplicitProductsTableColumns } from "@/data/columns";
import { Currencies } from "@/data/currencies";
import { IBatchProduct } from "@/types/portfolio";
import Axios from "@/utils/axios";
import {
  debounce,
  formatCommas,
  formatNumber,
  generateUniqueCode,
  getCurrencySymbol,
} from "@/utils/functions";
import { Checkbox, Popover, Spin, Tooltip, message } from "antd";
import { cn } from "@/utils/cn";
import { Inter } from "next/font/google";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import styled from "styled-components";
import EditableText from "../Customized/EditableText";
import Pagination from "../Customized/Pagination";
import { SearchIcon } from "../Icons";
import Button from "../Customized/Button";
import Input from "../Customized/Input";
import { SettingOutlined, WarningOutlined } from "@ant-design/icons";
import { ArrowUturnLeftIcon } from "@heroicons/react/24/outline";

const inter = Inter({ subsets: ["latin"] });

const Table = styled.table`
  th,
  td {
    padding: 12px 18px;
    text-align: left;
    border-bottom: 1px solid #eaecf0;
  }

  input:focus {
    border: none !important;
    outline: none !important;
    box-shadow: none !important;
  }

  & .no-border .ant-select-selector {
    border: none !important;
  }
`;

export default function BatchExplicitProductsTable({
  forcedLoad,
  onCheckedChange,
  onUncheckedChange,
  onFiltersChange,
  onSelectedCountChange,
  onSingleEdit,
}: {
  forcedLoad: boolean;
  onCheckedChange: (checked: string[]) => void;
  onUncheckedChange: (unchecked: string[]) => void;
  onFiltersChange: (data: any) => void;
  onSelectedCountChange: (count: any) => void;
  onSingleEdit: (record: IBatchProduct) => void;
}) {
  const { batchId } = useParams();

  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState<IBatchProduct[]>([]);
  const [checkedProducts, setCheckedProducts] = useState<string[]>([]);
  const [uncheckedProducts, setUncheckedProducts] = useState<string[]>([]);
  const [checkedAll, setCheckedAll] = useState(false);

  const [missingPrice, setMissingPrice] = useState(false);
  const [duplicates, setDuplicates] = useState(false);
  const [newProducts, setNewProducts] = useState(false);
  const [needsReview, setNeedsReview] = useState(false);
  const [cheaperEk, setCheaperEK] = useState(false);
  const [withPrice, setWithPrice] = useState(false);
  const [lowMargin, setLowMargin] = useState(false);
  const [enoughMargin, setEnoughMargin] = useState(false);
  const [marginUnavailable, setMarginUnavailable] = useState(false);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [count, setCount] = useState(0);
  const [pageCount, setPageCount] = useState(0);

  const toggleProductCheck = (product: IBatchProduct) => () => {
    if (
      checkedProducts.includes(product.ID) ||
      (checkedAll &&
        uncheckedProducts.findIndex((id) => id === product.ID) === -1)
    ) {
      // Unchecks it
      setCheckedProducts((curr) => [...curr.filter((c) => c !== product.ID)]);
      if (checkedAll) {
        setUncheckedProducts((curr) => [...curr, product.ID]);
      }
    } else {
      setUncheckedProducts((curr) => [...curr.filter((c) => c !== product.ID)]);
      setCheckedProducts((curr) => [...curr, product.ID]);
    }
  };

  const onProductUpdate = (product: IBatchProduct) => {
    setProducts((curr) => {
      let index = curr.findIndex((c) => c.ID === product.ID);
      if (index > -1) {
        curr[index] = { ...curr[index], ...product };
      }
      return [...curr];
    });
  };

  const handleSearchChange = (e: any) => {
    setSearch(e.target.value);
    debouncedFetchBatchProducts(e.target.value);
  };

  const debouncedFetchBatchProducts = useCallback(
    debounce((searchValue) => {
      fetchBatchProducts(searchValue);
    }, 500),
    [],
  );
  const getCompetitorsAverage = (product: IBatchProduct) => {
    if (!product.COMPETITOR_PRICES?.length) return 0;

    let count = product.COMPETITOR_PRICES.length;
    let sum = product.COMPETITOR_PRICES.reduce(
      (prev, curr) => prev + curr.PRICE,
      0,
    );

    return Math.ceil(sum / count);
  };

  const getProducts = () => {
    let _products: any[] = [...products];

    for (let i = 0; i < _products.length; i++) {
      const p = _products[i];
      if (
        !p.EMAIL?.length ||
        !p.PHONE?.length ||
        !p.LANGUAGE?.length ||
        !p.GUARANTEED_ONLINE_FOR?.length ||
        !p.EXPLICIT_BUYING_PRICE
      ) {
        _products[i] = { ..._products[i], MISSING_INFO: true };
      } else {
        _products[i] = { ..._products[i], MISSING_INFO: false };
      }

      if (
        (checkedProducts.includes(p.ID) && !uncheckedProducts.includes(p.ID)) ||
        (checkedAll && !uncheckedProducts.includes(p.ID))
      ) {
        _products[i] = { ..._products[i], CHECKED: true };
      }

      if (p.COMPETITOR_PRICES?.length) {
        let sortedPrices = p.COMPETITOR_PRICES.sort(
          (a: any, b: any) => a.PRICE - b.PRICE,
        ).reverse();

        _products[i] = {
          ..._products[i],
          COMPETITOR_PRICES: sortedPrices,
        };
      }

      if (p.BUYING_PRICE_EUR_CONVERSION_RATE) {
        _products[i] = {
          ..._products[i],
          BUYING_PRICE_EUR_CONVERTED: Math.round(
            p.EXPLICIT_BUYING_PRICE * p.BUYING_PRICE_EUR_CONVERSION_RATE,
          ),
        };
      }
    }

    return _products;
  };

  const handleUpdate =
    (key: string, product: IBatchProduct) => async (value: any) => {
      let msgId = generateUniqueCode();

      message.open({
        content: "Saving...",
        key: msgId,
        type: "loading",
        duration: 0,
      });

      let data = { ID: product.ID };

      //   @ts-ignore
      data[key] = typeof value == "string" ? value?.trim() : value;

      if (key === "BUYING_PRICE_CURRENCY" && value?.length === 1) {
        //   @ts-ignore
        data.BUYING_PRICE_CURRENCY =
          Currencies.find((c) => c.symbol === value)?.code ?? value;
      }

      let resp = await Axios.post(
        "/api/admin/portfolio/update-batch-product",
        data,
      );

      message.destroy(msgId);

      if (!!resp.data?.error) {
        return message.error("Something went wrong!");
      } else if (resp.data?.data?.ID) {
        onProductUpdate(resp.data.data);
        return message.success("Saved successfully!");
      }

      // return message.error("Something went wrong!");
    };

  const fetchBatchProducts = async (_search = null) => {
    let filters = [];

    if (duplicates) filters.push("DUPLICATES");
    if (newProducts) filters.push("NEW_PRODUCTS");
    if (needsReview) filters.push("NEEDS_REVIEW");
    if (cheaperEk) filters.push("CHEAPER_EK_AVAILABLE");
    if (missingPrice) filters.push("MISSING_PRICE");
    if (withPrice) filters.push("WITH_PRICE");
    if (lowMargin) filters.push("LOW_MARGIN");
    if (enoughMargin) filters.push("ENOUGH_MARGIN");
    if (marginUnavailable) filters.push("MARGIN_UNAVAILABLE");

    await Axios.post("/api/admin/portfolio/get-batch-products", {
      batchId: batchId as string,
      stage: "EXPLICIT",
      page,
      pageSize,
      filters: filters,
      search: _search ?? search,
    }).then((res) => {
      setCount(res.data?.count ?? 0);
      setPageCount(Math.ceil((res.data?.count ?? 0) / pageSize) ?? 0);
      setLoading(false);
      if (res.data.error === null) {
        setProducts([...res.data?.data]);
      } else {
        console.log(res.data.error);
      }

      if (!!_search) {
        setPage(1);
        setCheckedAll(false);
        setCheckedProducts([]);
        setUncheckedProducts([]);
      }
    });
  };

  useEffect(() => {
    if (checkedAll) {
      onCheckedChange(["ALL"]);
      onUncheckedChange(uncheckedProducts);
      onSelectedCountChange(count - uncheckedProducts?.length);
    } else {
      if (uncheckedProducts?.length > 0) {
        setUncheckedProducts([]);
      }
      onUncheckedChange([]);
      onCheckedChange(checkedProducts);
      onSelectedCountChange(checkedProducts.length);
    }
  }, [checkedProducts, uncheckedProducts, checkedAll]);

  useEffect(() => {
    if (loading) {
      fetchBatchProducts();
    }
  }, [loading]);

  useEffect(() => {
    setLoading(true);
  }, [
    page,
    missingPrice,
    duplicates,
    newProducts,
    needsReview,
    cheaperEk,
    withPrice,
    lowMargin,
    enoughMargin,
    marginUnavailable,
  ]);

  useEffect(() => {
    setLoading(true);
    setPage(1);
  }, [
    missingPrice,
    duplicates,
    newProducts,
    needsReview,
    cheaperEk,
    withPrice,
    lowMargin,
    enoughMargin,
    marginUnavailable,
  ]);

  useEffect(() => {
    if (forcedLoad && !loading) {
      setPage(1);
      setLoading(true);
      setCheckedAll(false);
      setCheckedProducts([]);
      setUncheckedProducts([]);
    }
  }, [forcedLoad]);

  useEffect(() => {
    let filters = [];
    if (duplicates) filters.push("DUPLICATES");
    if (newProducts) filters.push("NEW_PRODUCTS");
    if (needsReview) filters.push("NEEDS_REVIEW");
    if (cheaperEk) filters.push("CHEAPER_EK_AVAILABLE");
    if (missingPrice) filters.push("MISSING_PRICE");
    if (withPrice) filters.push("WITH_PRICE");
    if (lowMargin) filters.push("LOW_MARGIN");
    if (enoughMargin) filters.push("ENOUGH_MARGIN");
    if (marginUnavailable) filters.push("MARGIN_UNAVAILABLE");

    onFiltersChange({
      search,
      filters,
    });
  }, [
    search,
    missingPrice,
    duplicates,
    newProducts,
    needsReview,
    cheaperEk,
    withPrice,
    lowMargin,
    enoughMargin,
    marginUnavailable,
  ]);

  return (
    <div>
      <div className="px-6 pb-3 border-b">
        <div className="flex items-center gap-[8px]">
          <Input
            allowClear
            $height="40px"
            value={search}
            placeholder={"Search"}
            onChange={handleSearchChange}
            className="w-[210px] px-[16px]"
            prefix={<SearchIcon className="h-[15px] w-[15px]" />}
          />
          {/* <Button
            className={cn("h-[40px]", {
              "border-primary text-primary": missingPrice,
            })}
            onClick={() => {
              setMissingPrice(!missingPrice);

              if (!missingPrice) {
                setWithPrice(false);
              }
            }}
          >
            Missing Price
          </Button>
          <Button
            className={cn("h-[40px]", {
              "border-primary text-primary": withPrice,
            })}
            onClick={() => {
              if (!withPrice) {
                setMissingPrice(false);
              }
              setWithPrice(!withPrice);
            }}
          >
            With Price
          </Button>
          <Button
            className={cn("h-[40px]", {
              "border-primary text-primary": lowMargin,
            })}
            onClick={() => {
              setLowMargin(!lowMargin);
              if (!lowMargin) {
                setEnoughMargin(false);
              }
            }}
          >
            Low Margin
          </Button>
          <Button
            className={cn("h-[40px]", {
              "border-primary text-primary": enoughMargin,
            })}
            onClick={() => {
              setEnoughMargin(!enoughMargin);
              if (!enoughMargin) {
                setLowMargin(false);
              }
            }}
          >
            Enough Margin
          </Button> */}
          {/* <Button
            className={cn("h-[40px]", {
              "border-primary text-primary": marginUnavailable,
            })}
            onClick={() => {
              setMarginUnavailable(!marginUnavailable);
            }}
          >
            Margin Unavailable
          </Button> */}
          <Button
            className={cn("h-[40px]", {
              "border-primary text-primary": duplicates,
            })}
            onClick={() => {
              setDuplicates(!duplicates);
              setNewProducts(!!duplicates);
            }}
          >
            Duplicates
          </Button>
          <Button
            className={cn("h-[40px]", {
              "border-primary text-primary": newProducts,
            })}
            onClick={() => {
              setNewProducts(!newProducts);
              setDuplicates(!!newProducts);
            }}
          >
            New Products
          </Button>
          <Button
            className={cn("h-[40px]", {
              "border-primary text-primary": needsReview,
            })}
            onClick={() => setNeedsReview(!needsReview)}
          >
            Needs Review
          </Button>
          {/* <Button
            className={cn("h-[40px]", {
              "border-primary text-primary": cheaperEk,
            })}
            onClick={() => setCheaperEK(!cheaperEk)}
          >
            Cheaper Ek Available
          </Button> */}
        </div>
      </div>

      {!loading ? (
        <div
          className={cn(
            "overflow-x-auto scrollbar-always text-[#475467]",
            inter.className,
          )}
        >
          <Table className="table-auto w-full">
            <colgroup>
              <col style={{ width: "50px" }}></col>
              {BatchExplicitProductsTableColumns.map((col, index) => (
                <col key={index} style={{ width: col?.width ?? "auto" }} />
              ))}
            </colgroup>

            <thead>
              <th>
                <Checkbox
                  disabled={!products.length}
                  indeterminate={
                    (checkedProducts?.length > 0 && !checkedAll) ||
                    (checkedAll && uncheckedProducts.length > 0)
                  }
                  checked={checkedAll && uncheckedProducts.length === 0}
                  onChange={(e) => {
                    console.log(checkedProducts, checkedAll);
                    if (!checkedProducts?.length && !checkedAll) {
                      return setCheckedProducts(products.map((p) => p?.ID));
                    }
                    setCheckedAll(e.target.checked);
                    if (e.target.checked) {
                      setUncheckedProducts([]);
                      setCheckedProducts([]);
                    }
                  }}
                />
              </th>

              {BatchExplicitProductsTableColumns.map((col: any, index) => (
                <th
                  key={index}
                  className={cn("text-12 font-medium whitespace-nowrap", {
                    "!text-center": col.center,
                    "!text-right": col.right,
                  })}
                >
                  {col.name}
                </th>
              ))}
            </thead>

            <tbody>
              {products.length ? (
                getProducts().map((p, i) => (
                  <tr key={p.ID}>
                    <td>
                      <Checkbox
                        checked={p.CHECKED}
                        onClick={toggleProductCheck(p)}
                      />
                    </td>
                    <td>
                      <EditableText
                        onUpdate={handleUpdate("DOMAIN", p)}
                        value={p.DOMAIN}
                        className="text-14"
                      />
                    </td>
                    <td>
                      {p?.DUPLICATE_DATA?.OFFERS?.[0]?.EXPLICIT_BUYING_PRICE ? (
                        <Popover
                          placement="left"
                          open={
                            !(p?.DUPLICATE_DATA?.OFFERS?.length > 1)
                              ? false
                              : undefined
                          }
                          content={p?.DUPLICATE_DATA?.OFFERS.map(
                            (o: any, i: any) => (
                              <div
                                key={i}
                                className={cn(
                                  "flex justify-between gap-[25px]",
                                )}
                              >
                                <div className="flex items-center gap-1 text-14 leading-20 font-medium">
                                  <div className="max-w-[50px] text-right text-14 leading-20 font-medium">
                                    {o?.EXPLICIT_BUYING_PRICE}
                                  </div>
                                  <div className="max-w-[10px] text-right text-14 leading-20 font-medium">
                                    {o?.BUYING_PRICE_CURRENCY
                                      ? getCurrencySymbol(
                                          o?.BUYING_PRICE_CURRENCY ?? "",
                                        )
                                      : " -"}
                                  </div>
                                </div>
                                <span>{o.GUARANTEED_ONLINE_FOR}</span>
                              </div>
                            ),
                          )}
                        >
                          <div className="flex flex-col items-end">
                            <span className="flex items-center gap-1 text-14 leading-20 font-medium">
                              {p?.DUPLICATE_DATA?.OFFERS?.length > 1 && (
                                <div
                                  className={cn(
                                    "mr-1 h-[8px] w-[8px] rounded-full bg-[#34A853]",
                                  )}
                                />
                              )}
                              <div className="max-w-[50px] text-right text-14 leading-20 font-medium">
                                {
                                  p.DUPLICATE_DATA?.OFFERS?.[0]
                                    ?.EXPLICIT_BUYING_PRICE
                                }
                              </div>
                              <div className="max-w-[10px] text-right text-14 leading-20 font-medium">
                                {p.DUPLICATE_DATA?.OFFERS?.[0]
                                  ?.BUYING_PRICE_CURRENCY
                                  ? getCurrencySymbol(
                                      p.DUPLICATE_DATA?.OFFERS?.[0]
                                        ?.BUYING_PRICE_CURRENCY ?? "",
                                    )
                                  : " -"}
                              </div>
                            </span>
                            <div className="text-[11px] leading-20 text-right">
                              {
                                p.DUPLICATE_DATA?.OFFERS?.[0]
                                  ?.GUARANTEED_ONLINE_FOR
                              }
                            </div>
                          </div>
                        </Popover>
                      ) : (
                        <div className="flex justify-end">{" -"}</div>
                      )}
                    </td>
                    <td>
                      <div className="flex flex-col items-end">
                        <span className="flex items-center gap-1 text-14 leading-20 font-medium">
                          <EditableText
                            htmlType="number"
                            onUpdate={handleUpdate("EXPLICIT_BUYING_PRICE", p)}
                            value={p.EXPLICIT_BUYING_PRICE}
                            className="max-w-[50px] text-right text-14 leading-20 font-medium"
                          />
                          <div className="max-w-[10px] text-right text-14 leading-20 font-medium">
                            {p?.BUYING_PRICE_CURRENCY
                              ? getCurrencySymbol(
                                  p?.BUYING_PRICE_CURRENCY ?? "",
                                )
                              : " -"}
                          </div>
                        </span>
                        <EditableText
                          onUpdate={handleUpdate("GUARANTEED_ONLINE_FOR", p)}
                          className="text-[11px] leading-20 text-right"
                          value={
                            p.GUARANTEED_ONLINE_FOR
                              ? +p.GUARANTEED_ONLINE_FOR > 0
                                ? `${p.GUARANTEED_ONLINE_FOR} mo.`
                                : p.GUARANTEED_ONLINE_FOR
                              : ""
                          }
                        />
                      </div>
                    </td>
                    <td>
                      {p.DUPLICATE_DATA?.EXPLICIT_SELLING_PRICE ? (
                        <div className="flex flex-col items-end text-14 leading-20">
                          <div className="flex items-center gap-1 text-14 leading-20 font-medium">
                            <div className="max-w-[50px] text-right text-14 leading-20 font-medium">
                              {formatNumber(
                                Math.round(
                                  p.DUPLICATE_DATA?.EXPLICIT_SELLING_PRICE,
                                ),
                                "en",
                              )}
                            </div>
                            <div className="max-w-[10px] text-right text-14 leading-20 font-medium">
                              €
                            </div>
                          </div>

                          <div
                            hidden={
                              !!!p.DUPLICATE_DATA?.OFFERS?.[0]
                                ?.BUYING_PRICE_EUR_CONVERSION_RATE ||
                              !(
                                p.DUPLICATE_DATA?.EXPLICIT_SELLING_PRICE &&
                                p.DUPLICATE_DATA?.OFFERS?.[0]
                                  ?.EXPLICIT_BUYING_PRICE
                              )
                            }
                            className="whitespace-nowrap text-right text-[11px] text-[#34A853] leading-20 font-medium"
                          >
                            {p.DUPLICATE_DATA?.EXPLICIT_SELLING_PRICE &&
                            p.DUPLICATE_DATA?.OFFERS?.[0]
                              ?.BUYING_PRICE_EUR_CONVERTED
                              ? `${Math.round(
                                  p.DUPLICATE_DATA?.EXPLICIT_SELLING_PRICE -
                                    p.DUPLICATE_DATA?.OFFERS?.[0]
                                      ?.BUYING_PRICE_EUR_CONVERTED,
                                )} €`
                              : ""}
                            ,{" "}
                            {p.DUPLICATE_DATA?.EXPLICIT_SELLING_PRICE &&
                            p.DUPLICATE_DATA?.OFFERS?.[0]
                              ?.BUYING_PRICE_EUR_CONVERTED
                              ? `${Math.round(
                                  ((p.DUPLICATE_DATA?.EXPLICIT_SELLING_PRICE -
                                    p.DUPLICATE_DATA?.OFFERS?.[0]
                                      ?.BUYING_PRICE_EUR_CONVERTED) /
                                    p.DUPLICATE_DATA?.OFFERS?.[0]
                                      ?.BUYING_PRICE_EUR_CONVERTED) *
                                    100,
                                )} %`
                              : ""}
                          </div>
                        </div>
                      ) : (
                        <div className="flex justify-end">{" -"}</div>
                      )}
                    </td>
                    <td>
                      <div className="flex flex-col items-end text-14 leading-20">
                        <div className="flex items-center gap-1">
                          <EditableText
                            suffix="€"
                            htmlType="number"
                            onUpdate={handleUpdate("EXPLICIT_SELLING_PRICE", p)}
                            value={p.EXPLICIT_SELLING_PRICE}
                            className="max-w-[50px] text-right text-14 leading-20 font-medium"
                          />
                        </div>

                        <div className="flex items-center gap-[5px]">
                          {!!p.EXPLICIT_SELLING_PRICE &&
                            !!p?.DUPLICATE_DATA?.EXPLICIT_SELLING_PRICE &&
                            p.EXPLICIT_SELLING_PRICE !=
                              p?.DUPLICATE_DATA?.EXPLICIT_SELLING_PRICE && (
                              <Tooltip
                                placement="bottom"
                                title={"Revert to old selling price"}
                              >
                                <div
                                  className="cursor-pointer hover:opacity-60"
                                  onClick={() => {
                                    handleUpdate(
                                      "EXPLICIT_SELLING_PRICE",
                                      p,
                                    )(
                                      Math.round(
                                        p.DUPLICATE_DATA
                                          ?.EXPLICIT_SELLING_PRICE,
                                      ),
                                    );
                                  }}
                                >
                                  <ArrowUturnLeftIcon className="h-[10px] w-[10px]" />
                                </div>
                              </Tooltip>
                            )}

                          {p?.NEED_MANUAL_PRICE_CHECK &&
                            !p?.IS_MANUAL_PRICE_CHECKED && (
                              <Tooltip
                                placement="bottom"
                                title={"Need Manual Review"}
                              >
                                <WarningOutlined className="h-[10px] w-[10px]" />
                              </Tooltip>
                            )}

                          {!p.EXPLICIT_BUYING_PRICE &&
                            p?.DUPLICATE_DATA?.OFFERS?.[0]
                              ?.EXPLICIT_BUYING_PRICE && (
                              <Tooltip
                                placement="bottom"
                                title={"Based on existing buying price"}
                              >
                                <div
                                  className={cn(
                                    "cursor-pointer h-[6px] w-[6px] rounded-full bg-[#FF8800]",
                                  )}
                                />
                              </Tooltip>
                            )}

                          <div
                            hidden={
                              !!!p.BUYING_PRICE_EUR_CONVERSION_RATE ||
                              !(
                                p.EXPLICIT_SELLING_PRICE &&
                                p.BUYING_PRICE_EUR_CONVERTED
                              )
                            }
                            className="whitespace-nowrap text-right text-[11px] text-[#34A853] leading-20 font-medium"
                          >
                            {p.EXPLICIT_SELLING_PRICE &&
                            p.BUYING_PRICE_EUR_CONVERTED
                              ? `${Math.round(
                                  p?.EXPLICIT_SELLING_PRICE -
                                    p?.BUYING_PRICE_EUR_CONVERTED,
                                )} €`
                              : ""}
                            ,{" "}
                            {p.EXPLICIT_SELLING_PRICE &&
                            p.BUYING_PRICE_EUR_CONVERTED
                              ? `${Math.round(
                                  ((p?.EXPLICIT_SELLING_PRICE -
                                    p?.BUYING_PRICE_EUR_CONVERTED) /
                                    p?.BUYING_PRICE_EUR_CONVERTED) *
                                    100,
                                )} %`
                              : ""}
                          </div>

                          <div
                            hidden={
                              !(
                                !!!p.BUYING_PRICE_EUR_CONVERSION_RATE ||
                                !(
                                  p.EXPLICIT_SELLING_PRICE &&
                                  p.BUYING_PRICE_EUR_CONVERTED
                                )
                              ) ||
                              (!!p.EXPLICIT_SELLING_PRICE &&
                                (!!!p.DUPLICATE_DATA?.OFFERS?.[0]
                                  ?.BUYING_PRICE_EUR_CONVERSION_RATE ||
                                  !(
                                    p.DUPLICATE_DATA?.EXPLICIT_SELLING_PRICE &&
                                    p.DUPLICATE_DATA?.OFFERS?.[0]
                                      ?.EXPLICIT_BUYING_PRICE
                                  )))
                            }
                            className="whitespace-nowrap text-right text-[11px] text-[#34A853] leading-20 font-medium"
                          >
                            {p?.EXPLICIT_SELLING_PRICE &&
                            p.DUPLICATE_DATA?.OFFERS?.[0]
                              ?.BUYING_PRICE_EUR_CONVERTED
                              ? `${Math.round(
                                  p?.EXPLICIT_SELLING_PRICE -
                                    p.DUPLICATE_DATA?.OFFERS?.[0]
                                      ?.BUYING_PRICE_EUR_CONVERTED,
                                )} €`
                              : ""}
                            ,{" "}
                            {p?.EXPLICIT_SELLING_PRICE &&
                            p.DUPLICATE_DATA?.OFFERS?.[0]
                              ?.BUYING_PRICE_EUR_CONVERTED
                              ? `${Math.round(
                                  ((p?.EXPLICIT_SELLING_PRICE -
                                    p.DUPLICATE_DATA?.OFFERS?.[0]
                                      ?.BUYING_PRICE_EUR_CONVERTED) /
                                    p.DUPLICATE_DATA?.OFFERS?.[0]
                                      ?.BUYING_PRICE_EUR_CONVERTED) *
                                    100,
                                )} %`
                              : ""}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>
                      {p.DUPLICATE_DATA?.EXPLICIT_SELLING_PRICE &&
                      p?.EXPLICIT_SELLING_PRICE ? (
                        <div className="flex flex-col items-end text-14 leading-20">
                          <div className="flex items-center gap-1 text-14 leading-20 font-medium">
                            <div className="max-w-[50px] text-right text-14 leading-20 font-medium">
                              {p.EXPLICIT_SELLING_PRICE -
                                p.DUPLICATE_DATA?.EXPLICIT_SELLING_PRICE >
                              0
                                ? "+"
                                : ""}
                              {formatNumber(
                                Math.round(
                                  p.EXPLICIT_SELLING_PRICE -
                                    p.DUPLICATE_DATA?.EXPLICIT_SELLING_PRICE,
                                ),
                                "en",
                              )}
                            </div>
                            <div className="max-w-[10px] text-right text-14 leading-20 font-medium">
                              €
                            </div>
                          </div>

                          <div
                            hidden={
                              !!!p.DUPLICATE_DATA?.OFFERS?.[0]
                                ?.BUYING_PRICE_EUR_CONVERTED
                            }
                            className="whitespace-nowrap text-right text-[11px] text-[#34A853] leading-20 font-medium"
                          >
                            {`${Math.round(
                              p?.EXPLICIT_SELLING_PRICE -
                                (p?.BUYING_PRICE_EUR_CONVERTED
                                  ? p?.BUYING_PRICE_EUR_CONVERTED
                                  : p.DUPLICATE_DATA?.OFFERS?.[0]
                                      ?.BUYING_PRICE_EUR_CONVERTED) -
                                (p.DUPLICATE_DATA?.EXPLICIT_SELLING_PRICE -
                                  p.DUPLICATE_DATA?.OFFERS?.[0]
                                    ?.BUYING_PRICE_EUR_CONVERTED),
                            )} €`}
                            ,{" "}
                            {`${Math.round(
                              ((p?.EXPLICIT_SELLING_PRICE -
                                (p?.BUYING_PRICE_EUR_CONVERTED
                                  ? p?.BUYING_PRICE_EUR_CONVERTED
                                  : p.DUPLICATE_DATA?.OFFERS?.[0]
                                      ?.BUYING_PRICE_EUR_CONVERTED)) /
                                (p?.BUYING_PRICE_EUR_CONVERTED
                                  ? p?.BUYING_PRICE_EUR_CONVERTED
                                  : p.DUPLICATE_DATA?.OFFERS?.[0]
                                      ?.BUYING_PRICE_EUR_CONVERTED)) *
                                100 -
                                ((p.DUPLICATE_DATA?.EXPLICIT_SELLING_PRICE -
                                  p.DUPLICATE_DATA?.OFFERS?.[0]
                                    ?.BUYING_PRICE_EUR_CONVERTED) /
                                  p.DUPLICATE_DATA?.OFFERS?.[0]
                                    ?.BUYING_PRICE_EUR_CONVERTED) *
                                  100,
                            )} %`}
                          </div>
                        </div>
                      ) : (
                        <div className="flex justify-end">{" -"}</div>
                      )}
                    </td>
                    <td>
                      <div className="flex flex-col items-end text-14 leading-20">
                        <div className="flex items-center gap-1">
                          <EditableText
                            suffix="€"
                            htmlType="number"
                            onUpdate={handleUpdate("SELLING_PRICE", p)}
                            value={p.SELLING_PRICE}
                            className="max-w-[50px] text-right text-14 leading-20 font-medium"
                          />
                        </div>

                        <div className="flex items-center gap-[5px]">
                          {!!p.SELLING_PRICE &&
                            !!p?.DUPLICATE_DATA?.SELLING_PRICE &&
                            p.SELLING_PRICE !=
                              p?.DUPLICATE_DATA?.SELLING_PRICE && (
                              <Tooltip
                                placement="bottom"
                                title={"Revert to old selling price"}
                              >
                                <div
                                  className="cursor-pointer hover:opacity-60"
                                  onClick={() => {
                                    handleUpdate(
                                      "SELLING_PRICE",
                                      p,
                                    )(
                                      Math.round(
                                        p.DUPLICATE_DATA?.SELLING_PRICE,
                                      ),
                                    );
                                  }}
                                >
                                  <ArrowUturnLeftIcon className="h-[10px] w-[10px]" />
                                </div>
                              </Tooltip>
                            )}

                          {p?.NEED_MANUAL_PRICE_CHECK &&
                            !p?.IS_MANUAL_PRICE_CHECKED && (
                              <Tooltip
                                placement="bottom"
                                title={"Need Manual Review"}
                              >
                                <WarningOutlined className="h-[10px] w-[10px]" />
                              </Tooltip>
                            )}

                          {!p.BUYING_PRICE &&
                            p?.DUPLICATE_DATA?.OFFERS?.[0]?.BUYING_PRICE && (
                              <Tooltip
                                placement="bottom"
                                title={"Based on existing buying price"}
                              >
                                <div
                                  className={cn(
                                    "cursor-pointer h-[6px] w-[6px] rounded-full bg-[#FF8800]",
                                  )}
                                />
                              </Tooltip>
                            )}

                          <div
                            hidden={
                              !!!p.BUYING_PRICE_EUR_CONVERSION_RATE ||
                              !(p.SELLING_PRICE && p.BUYING_PRICE_EUR_CONVERTED)
                            }
                            className="whitespace-nowrap text-right text-[11px] text-[#34A853] leading-20 font-medium"
                          >
                            {p.SELLING_PRICE && p.BUYING_PRICE_EUR_CONVERTED
                              ? `${Math.round(
                                  p?.SELLING_PRICE -
                                    p?.BUYING_PRICE_EUR_CONVERTED,
                                )} €`
                              : ""}
                            ,{" "}
                            {p.SELLING_PRICE && p.BUYING_PRICE_EUR_CONVERTED
                              ? `${Math.round(
                                  ((p?.SELLING_PRICE -
                                    p?.BUYING_PRICE_EUR_CONVERTED) /
                                    p?.BUYING_PRICE_EUR_CONVERTED) *
                                    100,
                                )} %`
                              : ""}
                          </div>

                          <div
                            hidden={
                              !(
                                !!!p.BUYING_PRICE_EUR_CONVERSION_RATE ||
                                !(
                                  p.SELLING_PRICE &&
                                  p.BUYING_PRICE_EUR_CONVERTED
                                )
                              ) ||
                              (!!p.SELLING_PRICE &&
                                (!!!p.DUPLICATE_DATA?.OFFERS?.[0]
                                  ?.BUYING_PRICE_EUR_CONVERSION_RATE ||
                                  !(
                                    p.DUPLICATE_DATA?.SELLING_PRICE &&
                                    p.DUPLICATE_DATA?.OFFERS?.[0]?.BUYING_PRICE
                                  )))
                            }
                            className="whitespace-nowrap text-right text-[11px] text-[#34A853] leading-20 font-medium"
                          >
                            {p?.SELLING_PRICE &&
                            p.DUPLICATE_DATA?.OFFERS?.[0]
                              ?.BUYING_PRICE_EUR_CONVERTED
                              ? `${Math.round(
                                  p?.SELLING_PRICE -
                                    p.DUPLICATE_DATA?.OFFERS?.[0]
                                      ?.BUYING_PRICE_EUR_CONVERTED,
                                )} €`
                              : ""}
                            ,{" "}
                            {p?.SELLING_PRICE &&
                            p.DUPLICATE_DATA?.OFFERS?.[0]
                              ?.BUYING_PRICE_EUR_CONVERTED
                              ? `${Math.round(
                                  ((p?.SELLING_PRICE -
                                    p.DUPLICATE_DATA?.OFFERS?.[0]
                                      ?.BUYING_PRICE_EUR_CONVERTED) /
                                    p.DUPLICATE_DATA?.OFFERS?.[0]
                                      ?.BUYING_PRICE_EUR_CONVERTED) *
                                    100,
                                )} %`
                              : ""}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td>
                      <EditableText
                        onUpdate={handleUpdate("EXPLICIT_CONTENT", p)}
                        value={p.EXPLICIT_CONTENT ?? ""}
                        className="text-14 font-medium"
                        type="yes_no"
                      />
                    </td>
                    <td>
                      <div className="">
                        <EditableText
                          type="multiselect"
                          options={[
                            "CBD/Cannabis",
                            "Tobacco/Vape",
                            "Gambling/Casino",
                            "Adult/Dating",
                            "Crypto/Forex",
                            "Other",
                          ]}
                          onUpdate={handleUpdate("EXPLICIT_SUBJECTS", p)}
                          value={p.EXPLICIT_SUBJECTS ?? ""}
                          className="text-12 text-center"
                        />
                      </div>
                    </td>

                    <td>
                      <div className="flex justify-center items-center">
                        <Button
                          type="text"
                          icon={<SettingOutlined />}
                          onClick={() => onSingleEdit(p)}
                        />
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={BatchExplicitProductsTableColumns.length + 1}>
                    <div className="flex items-center justify-center h-[200px]">
                      No Records.
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </Table>
        </div>
      ) : (
        <div className="h-[200px] flex justify-center items-center">
          <Spin />
        </div>
      )}
      <div className="px-7 py-6 flex justify-between items-center">
        <span>
          {count < pageSize ? count : pageSize} of {formatCommas(count)}
        </span>

        <div className="flex justify-end items-center">
          <Pagination
            showJumper
            activePage={page}
            maxPages={pageCount}
            onPageChange={setPage}
          />
        </div>
      </div>
    </div>
  );
}
