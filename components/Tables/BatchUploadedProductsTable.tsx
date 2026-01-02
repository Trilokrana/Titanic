import { BatchUploadProductsTableColumns } from "@/data/columns";
import { Currencies } from "@/data/currencies";
import { IAB_Categories } from "@/data/iab-cats";
import { IBatchProduct } from "@/types/portfolio";
import Axios from "@/utils/axios";
import {
  debounce,
  formatCommas,
  formatNumber,
  generateUniqueCode,
  getCurrencySymbol,
} from "@/utils/functions";
import { SettingOutlined } from "@ant-design/icons";
import { Button, Checkbox, Spin, Tooltip } from "antd";
import { cn } from "@/utils/cn";
import { Inter } from "next/font/google";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import styled from "styled-components";
import EditableText from "../Customized/EditableText";
import Input from "../Customized/Input";
import Pagination from "../Customized/Pagination";
import { SearchIcon, StarEmptyIcon, StarIcon, StarPlusIcon } from "../Icons";
import { useMessage } from "@/hooks/useMessage";

const calculateWidth = (email: string): string => {
  const baseFontSize = 14;
  const baseWidth = baseFontSize * 0.55; // Base width for most characters
  const adjustments = {
    "@": 0.15, // Extra width for '@' symbol
    ".": -0.05, // Reduced width for '.' symbol
  };

  let totalWidth = 0;
  for (let char of email) {
    // @ts-ignore
    if (adjustments[char]) {
      // @ts-ignore
      totalWidth += baseWidth + baseFontSize * adjustments[char];
    } else {
      totalWidth += baseWidth;
    }
  }

  return `${Math.ceil(totalWidth)}px`; // Rounding up to avoid cutting off any characters
};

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

const inter = Inter({ subsets: ["latin"] });

export default function BatchUploadedProductsTable({
  forcedLoad,
}: {
  forcedLoad: boolean;
}) {
  const { batchId } = useParams();
  const message = useMessage();

  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState<IBatchProduct[]>([]);

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [count, setCount] = useState(0);
  const [pageCount, setPageCount] = useState(0);

  const handleSearchChange = (e: any) => {
    setSearch(e.target.value);
    debouncedFetchBatchProducts(e.target.value);
  };

  const debouncedFetchBatchProducts = useCallback(
    debounce((searchValue) => {
      fetchBatchProducts(searchValue);
    }, 500),
    []
  );

  const onProductUpdate = (product: IBatchProduct) => {
    setProducts((curr) => {
      let index = curr.findIndex((c) => c.ID === product.ID);
      if (index > -1) {
        curr[index] = { ...curr[index], ...product };
      }
      return [...curr];
    });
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
        !p.BUYING_PRICE
      ) {
        _products[i] = { ..._products[i], MISSING_INFO: true };
      } else {
        _products[i] = { ..._products[i], MISSING_INFO: false };
      }

      if (p.COMPETITOR_PRICES?.length) {
        let sortedPrices = p.COMPETITOR_PRICES.sort(
          (a: any, b: any) => a.PRICE - b.PRICE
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
            p.BUYING_PRICE * p.BUYING_PRICE_EUR_CONVERSION_RATE
          ),
        };
      }

      if (!!!p.PRIME || p.PRIME === "") {
        _products[i] = {
          ..._products[i],
          PRIME:
            !!p.AVERAGE_DELIVERY_DAYS && p.AVERAGE_DELIVERY_DAYS <= 3
              ? "PRIME_PLUS"
              : (!!p.DELIVERY_DAYS && p.DELIVERY_DAYS <= 5) ||
                  (!!p.AVERAGE_DELIVERY_DAYS && p.AVERAGE_DELIVERY_DAYS <= 7)
                ? "PRIME"
                : null,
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
        data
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
    await Axios.post("/api/admin/portfolio/get-batch-products", {
      batchId: batchId as string,
      stage: "PUBLISHED",
      search: _search ?? search,
      page,
      pageSize,
    }).then((res) => {
      setCount(res.data?.count);
      setPageCount(Math.ceil((res.data?.count ?? 0) / pageSize) ?? 0);
      setLoading(false);
      if (res.data?.data) {
        setProducts([...res.data?.data]);
      }

      if (!!_search) {
        setPage(1);
      }
    });
  };

  useEffect(() => {
    if (loading) {
      fetchBatchProducts();
    }
  }, [loading]);

  useEffect(() => {
    setLoading(true);
  }, [page]);

  useEffect(() => {
    if (forcedLoad && !loading) {
      setPage(1);
      setLoading(true);
    }
  }, [forcedLoad]);

  if (loading) {
    return (
      <div className="h-[200px] flex justify-center items-center">
        <Spin />
      </div>
    );
  }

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
        </div>
      </div>

      <div
        className={cn(
          "overflow-x-auto scrollbar-always text-[#475467]",
          inter.className
        )}
      >
        <Table className="table-auto w-full">
          <colgroup>
            <col style={{ width: "50px" }}></col>
            {BatchUploadProductsTableColumns.map((col, index) => (
              <col key={index} style={{ width: col?.width ?? "auto" }} />
            ))}
          </colgroup>

          <thead>
            <th></th>
            {BatchUploadProductsTableColumns.map((col, index) => (
              <th
                key={index}
                className={cn("text-12 font-medium whitespace-nowrap", {
                  "!text-center": col?.center,
                  "!text-right": col.right,
                })}
              >
                {col.name}
              </th>
            ))}
            <th></th>
          </thead>

          <tbody>
            {products.length ? (
              getProducts().map((p, i) => (
                <tr key={p.ID}>
                  <td></td>
                  <td>
                    <EditableText
                      readOnly
                      onUpdate={handleUpdate("DOMAIN", p)}
                      value={p.DOMAIN}
                      className="text-14"
                    />
                  </td>
                  <td>
                    <div className="flex flex-col items-end">
                      <span className="flex items-center gap-1 text-14 leading-20 font-medium">
                        <EditableText
                          readOnly
                          htmlType="number"
                          onUpdate={handleUpdate("BUYING_PRICE", p)}
                          value={p.BUYING_PRICE}
                          className="max-w-[50px] text-right text-14 leading-20 font-medium"
                        />
                        <EditableText
                          readOnly
                          type="custom_select"
                          onUpdate={handleUpdate("BUYING_PRICE_CURRENCY", p)}
                          value={p.BUYING_PRICE_CURRENCY ?? ""}
                          displayValue={
                            p.BUYING_PRICE_CURRENCY
                              ? getCurrencySymbol(p.BUYING_PRICE_CURRENCY ?? "")
                              : " -"
                          }
                          options={Currencies.map((c) => ({
                            value: c.code,
                            label: c.code,
                          }))}
                          className="text-14 leading-20 font-medium no-border no-padding"
                        />
                      </span>
                      <EditableText
                        readOnly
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
                    <div className="flex flex-col items-end text-14 leading-20">
                      <div className="flex items-center gap-1">
                        <EditableText
                          readOnly
                          suffix="€"
                          htmlType="number"
                          onUpdate={handleUpdate("SELLING_PRICE", p)}
                          value={p.SELLING_PRICE}
                          className="max-w-[50px] text-right text-14 leading-20 font-medium"
                        />
                      </div>

                      <div
                        hidden={
                          !!!p.BUYING_PRICE_EUR_CONVERSION_RATE ||
                          !(p.SELLING_PRICE && p.BUYING_PRICE)
                        }
                        className="whitespace-nowrap text-right text-[11px] text-[#34A853] leading-20 font-medium"
                      >
                        {p.SELLING_PRICE && p.BUYING_PRICE_EUR_CONVERTED
                          ? `${
                              p?.SELLING_PRICE - p?.BUYING_PRICE_EUR_CONVERTED
                            } €`
                          : ""}
                        ,{" "}
                        {p.SELLING_PRICE && p.BUYING_PRICE_EUR_CONVERTED
                          ? `${Math.round(
                              ((p?.SELLING_PRICE -
                                p?.BUYING_PRICE_EUR_CONVERTED) /
                                p?.BUYING_PRICE_EUR_CONVERTED) *
                                100
                            )} %`
                          : ""}
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className="flex flex-col gap-1">
                      <EditableText
                        readOnly
                        placeholder="Email"
                        type="text_array"
                        onUpdate={handleUpdate("EMAILS", p)}
                        value={p.EMAILS}
                        className="text-left text-14 leading-20 font-medium"
                        style={{
                          width: calculateWidth(p.EMAILS?.[0] ?? " -"),
                        }}
                      />
                      <EditableText
                        readOnly
                        placeholder="Phone"
                        onUpdate={handleUpdate("PHONES", p)}
                        type="text_array"
                        className="text-[10px] leading-[15px]"
                        value={p.PHONES}
                      />
                    </div>
                  </td>
                  <td>
                    <div className="flex justify-center items-center gap-0.5">
                      <EditableText
                        readOnly
                        onUpdate={handleUpdate("IS_OWNER", p)}
                        value={p.IS_OWNER ?? ""}
                        className="text-14 font-medium"
                        type="boolean"
                      />

                      {p.IS_OWNER_SOURCE?.length && (
                        <Tooltip
                          placement="left"
                          title={
                            p.IS_OWNER_SOURCE === "MATCHING"
                              ? "Domain and publisher email match"
                              : "Info from upload"
                          }
                        >
                          <div
                            className={cn(
                              "cursor-pointer h-[8px] w-[8px] rounded-full",
                              {
                                "bg-[#34A853]":
                                  p.IS_OWNER_SOURCE === "MATCHING",
                                "bg-[#FDB022]": p.IS_OWNER_SOURCE === "UPLOAD",
                              }
                            )}
                          />
                        </Tooltip>
                      )}
                    </div>
                  </td>

                  {/* <td>
                    {!!p.AVERAGE_DELIVERY_DAYS &&
                    p.AVERAGE_DELIVERY_DAYS <= 3 ? (
                      <StarPlusIcon />
                    ) : (!!p.DELIVERY_DAYS && p.DELIVERY_DAYS <= 5) ||
                      (!!p.AVERAGE_DELIVERY_DAYS &&
                        p.AVERAGE_DELIVERY_DAYS <= 7) ? (
                      <StarIcon />
                    ) : (
                      <StarEmptyIcon />
                    )}
                  </td> */}
                  <td>
                    <div className="flex justify-content">
                      <EditableText
                        readOnly
                        type="custom_select"
                        onUpdate={handleUpdate("PRIME", p)}
                        value={p.PRIME ?? ""}
                        options={[
                          {
                            label: <StarIcon />,
                            value: "PRIME",
                          },
                          {
                            label: <StarPlusIcon />,
                            value: "PRIME_PLUS",
                          },
                          {
                            label: <StarEmptyIcon />,
                            value: "",
                          },
                        ]}
                        className="max-w-[50px] text-14 text-center"
                      />
                    </div>
                  </td>
                  <td>
                    <div className="">
                      <EditableText
                        readOnly
                        type="multiselect"
                        options={IAB_Categories}
                        onUpdate={handleUpdate("CATEGORIES", p)}
                        value={p.CATEGORIES ?? ""}
                        className="text-12 text-center"
                      />
                    </div>
                  </td>
                  <td>
                    <div className="">
                      <EditableText
                        readOnly
                        type="multiselect"
                        options={IAB_Categories}
                        onUpdate={handleUpdate("TAGS", p)}
                        value={p.TAGS ?? ""}
                        className="text-12 text-center"
                      />
                    </div>
                  </td>
                  <td>
                    <div className="flex justify-end">
                      <EditableText
                        readOnly
                        type="text"
                        htmlType="number"
                        onUpdate={handleUpdate("TRAFFIC", p)}
                        value={p.TRAFFIC ?? ""}
                        className="max-w-[85px] text-14 text-right"
                      />
                    </div>
                  </td>
                  <td>
                    <div className="flex justify-end">
                      <EditableText
                        readOnly
                        type="text"
                        htmlType="number"
                        onUpdate={handleUpdate("DA", p)}
                        value={p.DA ?? ""}
                        className="max-w-[50px] text-14 text-right"
                      />
                    </div>
                  </td>
                  <td>
                    <div className="flex justify-end">
                      <EditableText
                        readOnly
                        type="text"
                        htmlType="number"
                        onUpdate={handleUpdate("DR", p)}
                        value={p.DR ?? ""}
                        className="max-w-[50px] text-14 text-right"
                      />
                    </div>
                  </td>
                  <td>
                    <div className="flex justify-end">
                      <EditableText
                        readOnly
                        type="text"
                        htmlType="number"
                        onUpdate={handleUpdate("SI", p)}
                        value={p.SI ?? ""}
                        className="max-w-[60px] text-14 text-right"
                      />
                    </div>
                  </td>
                  <td></td>
                  {/* <td>
                    <div className="flex justify-center">
                      <EditableText
                      readOnly
                        onUpdate={handleUpdate("PRIME", p)}
                        type="star"
                        className="w-[125px] text-[11px] leading-[15px]"
                        value={p.PRIME}
                      />
                    </div>
                  </td> */}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={BatchUploadProductsTableColumns.length + 2}>
                  <div className="flex items-center justify-center h-[200px]">
                    No Records.
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </Table>
      </div>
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
