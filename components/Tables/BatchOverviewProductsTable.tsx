import { BatchProductsTableColumns } from "@/data/columns";
import { LanguagesFilter } from "@/data/languages";
import { IBatchProduct } from "@/types/portfolio";
import Axios from "@/utils/axios";
import {
  debounce,
  formatCommas,
  formatNumber,
  generateUniqueCode,
  getCurrencySymbol,
} from "@/utils/functions";
import { Checkbox, Spin, Tooltip, message } from "antd";
import { cn } from "@/utils/cn";
import { Inter } from "next/font/google";
import styled from "styled-components";
import EditableText from "../Customized/EditableText";
import {
  CheckFilledIcon,
  CopyIcon,
  EditIcon,
  ExportIcon2,
  SearchIcon,
  XFilledIcon,
} from "../Icons";
import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Pagination from "../Customized/Pagination";
import Button from "../Customized/Button";
import Input from "../Customized/Input";
import { Currencies } from "@/data/currencies";
import { SettingOutlined } from "@ant-design/icons";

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

  /* & .no-border .ant-select-selector {
    border: none !important;
  } */
`;

const inter = Inter({ subsets: ["latin"] });

export default function BatchOverviewProductsTable({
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

  const [missingInfo, setMissingInfo] = useState(false);
  const [duplicates, setDuplicates] = useState(false);
  const [newProducts, setNewProducts] = useState(false);
  const [nofollowDomains, setNofollowDomains] = useState(false);
  const [dofollowDomains, setDofollowDomains] = useState(false);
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
    let _products = [...products];

    for (let i = 0; i < _products.length; i++) {
      const p = _products[i];
      if (
        !p.EMAILS?.length ||
        // !p.PHONES?.length ||
        !p.LANGUAGE?.length ||
        !p.DOMAIN?.length ||
        // !p.GUARANTEED_ONLINE_FOR?.length ||
        !p.BUYING_PRICE ||
        !["YES", "NO", "OPTIONAL"].includes(p?.ADVERTISING_LABELLING ?? "") ||
        !["DOFOLLOW", "NOFOLLOW"].includes(p?.LINK_TYPE ?? "")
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
      data[key] = value;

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
    if (missingInfo) filters.push("MISSING_INFO");
    if (nofollowDomains) filters.push("NOFOLLOW_DOMAINS");
    if (dofollowDomains) filters.push("DOFOLLOW_DOMAINS");

    await Axios.post("/api/admin/portfolio/get-batch-products", {
      batchId: batchId as string,
      stage: "OVERVIEW",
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
  }, [page]);

  useEffect(() => {
    setLoading(true);
    setPage(1);
  }, [missingInfo, duplicates, newProducts, nofollowDomains, dofollowDomains]);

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
    if (missingInfo) filters.push("MISSING_INFO");
    if (nofollowDomains) filters.push("NOFOLLOW_DOMAINS");
    if (dofollowDomains) filters.push("DOFOLLOW_DOMAINS");

    onFiltersChange({
      search,
      filters,
    });
  }, [
    search,
    missingInfo,
    duplicates,
    newProducts,
    nofollowDomains,
    dofollowDomains,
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
          <Button
            className={cn("h-[40px]", {
              "border-primary text-primary": missingInfo,
            })}
            onClick={() => setMissingInfo(!missingInfo)}
          >
            Missing Information
          </Button>
          <Button
            className={cn("h-[40px]", {
              "border-primary text-primary": duplicates,
            })}
            onClick={() => {
              setDuplicates(!duplicates);
              setNewProducts(!!duplicates);
            }}
          >
            Already Existing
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
              "border-primary text-primary": dofollowDomains,
            })}
            onClick={() => {
              setDofollowDomains(!dofollowDomains);
            }}
          >
            Dofollow
          </Button>
          <Button
            className={cn("h-[40px]", {
              "border-primary text-primary": nofollowDomains,
            })}
            onClick={() => {
              setNofollowDomains(!nofollowDomains);
            }}
          >
            Nofollow
          </Button>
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
              {BatchProductsTableColumns.map((col, index) => (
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

              {BatchProductsTableColumns.map((col, index) => (
                <th
                  key={index}
                  className={cn("text-12 font-medium whitespace-nowrap", {
                    "!text-center": col.center,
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
                      <div className="flex justify-center">
                        {!p.MISSING_INFO ? (
                          <CheckFilledIcon />
                        ) : (
                          <XFilledIcon />
                        )}
                      </div>
                    </td>
                    <td>
                      <div className="flex flex-col items-end">
                        <span className="flex items-center gap-1 text-14 leading-20 font-medium">
                          <EditableText
                            htmlType="number"
                            onUpdate={handleUpdate("BUYING_PRICE", p)}
                            value={p.BUYING_PRICE}
                            className="max-w-[50px] text-right text-14 leading-20 font-medium"
                          />
                          <EditableText
                            type="custom_select"
                            onUpdate={handleUpdate("BUYING_PRICE_CURRENCY", p)}
                            value={p.BUYING_PRICE_CURRENCY ?? ""}
                            displayValue={
                              p.BUYING_PRICE_CURRENCY
                                ? getCurrencySymbol(
                                    p.BUYING_PRICE_CURRENCY ?? "",
                                  )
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
                      <EditableText
                        onUpdate={handleUpdate("DISCOUNTS", p)}
                        type="textarea"
                        className="w-[125px] text-[11px] leading-[15px]"
                        value={p.DISCOUNTS}
                      />
                    </td>
                    <td>
                      <EditableText
                        onUpdate={handleUpdate("ADVERTISING_LABELLING", p)}
                        value={p.ADVERTISING_LABELLING}
                        className="text-14 font-medium"
                        type="custom_select"
                        options={[
                          { label: "Yes", value: "YES", color: "#B21E1E" },
                          { label: "No", value: "NO", color: "#369F17" },
                          {
                            label: "Optional",
                            value: "OPTIONAL",
                            color: "#D3D3D3",
                          },
                        ]}
                      />
                    </td>
                    <td>
                      <EditableText
                        onUpdate={handleUpdate("LINK_TYPE", p)}
                        value={p.LINK_TYPE}
                        className="text-14 font-medium"
                        type="custom_select"
                        options={[
                          { label: "Do", value: "DOFOLLOW", color: "#369F17" },
                          { label: "No", value: "NOFOLLOW", color: "#B11E1E" },
                        ]}
                      />
                    </td>
                    <td>
                      <EditableText
                        onUpdate={handleUpdate("NOTES", p)}
                        type="textarea"
                        truncateSize={80}
                        className="w-[180px] text-[11px] leading-[15px]"
                        value={p.NOTES}
                      />
                    </td>
                    <td>
                      <div className="flex flex-col gap-1">
                        <EditableText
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
                          placeholder="Phone"
                          onUpdate={handleUpdate("PHONES", p)}
                          type="text_array"
                          className="text-[10px] leading-[15px]"
                          value={p.PHONES}
                        />
                      </div>
                    </td>
                    <td>
                      <EditableText
                        onUpdate={handleUpdate("CONTACT_FNAME", p)}
                        value={p.CONTACT_FNAME}
                        className="text-14"
                      />
                    </td>
                    <td>
                      <EditableText
                        onUpdate={handleUpdate("CONTACT_LNAME", p)}
                        value={p.CONTACT_LNAME}
                        className="text-14"
                      />
                    </td>
                    <td>
                      <EditableText
                        onUpdate={handleUpdate("COMPANY_NAME", p)}
                        value={p.COMPANY_NAME}
                        className="text-14"
                      />
                    </td>
                    <td>
                      <EditableText
                        onUpdate={handleUpdate("LANGUAGE", p)}
                        value={p.LANGUAGE?.toUpperCase()}
                        className="text-14 font-medium"
                        type="custom_select"
                        options={LanguagesFilter.map((l) => ({
                          value: l.toUpperCase(),
                          label: l.toUpperCase(),
                        }))}
                      />
                    </td>
                    <td>
                      <div className="flex justify-content">
                        <EditableText
                          type="text"
                          htmlType="number"
                          onUpdate={handleUpdate("DELIVERY_DAYS", p)}
                          value={p.DELIVERY_DAYS ?? ""}
                          className="max-w-[50px] text-center"
                        />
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
                      <EditableText
                        onUpdate={handleUpdate("EXPLICIT_SUBJECTS", p)}
                        type="textarea"
                        className="w-[125px] text-[11px] leading-[15px]"
                        value={p.EXPLICIT_SUBJECTS}
                      />
                    </td>
                    <td>
                      <EditableText
                        onUpdate={handleUpdate("EXPLICIT_CONTENT_SURCHARGE", p)}
                        type="textarea"
                        className="w-[125px] text-[11px] leading-[15px]"
                        value={p.EXPLICIT_CONTENT_SURCHARGE}
                      />
                    </td>
                    <td>
                      <div className="flex justify-center items-center gap-0.5">
                        <EditableText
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
                                  "bg-[#FDB022]":
                                    p.IS_OWNER_SOURCE === "UPLOAD",
                                },
                              )}
                            />
                          </Tooltip>
                        )}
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
                  <td colSpan={BatchProductsTableColumns.length + 1}>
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
            onPageChange={(p) => (p !== page ? setPage(p) : null)}
          />
        </div>
      </div>
    </div>
  );
}
