import CustomModal from "@/components/Customized/CustomModal";
import { SaveIcon } from "@/components/Icons";
import CollapseWrapper from "@/components/Others/CollapseWrapper";
import SortableCheckboxGroup, {
  IEditColumn,
} from "@/components/Others/SortableCheckboxGroup";
import { useShared } from "@/context/SharedContext";
import Categories from "@/data/categories";
import { LanguagesFilter } from "@/data/languages";
import Tlds from "@/data/tlds";
import { Trends } from "@/data/trends";
import { IStateRange } from "@/types/filter";
import { IProductTablePreset } from "@/types/presets";
import Axios from "@/utils/axios";
import { CloseOutlined, DownloadOutlined } from "@ant-design/icons";
import { ChevronDownIcon } from "@heroicons/react/20/solid";
import {
  Button,
  Divider,
  Input,
  InputNumber,
  Modal,
  ModalProps,
  Popover,
  Segmented,
  Select,
  Space,
  Spin,
  Tabs,
  message,
} from "antd";
import clsx from "clsx";
import moment from "moment";
import useTranslation from "next-translate/useTranslation";
import { useEffect, useState } from "react";
import styled from "styled-components";
import parse from "html-react-parser";
import { CountriesFilters } from "@/data/countries";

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
    max: 200,
    step: 5,
  },
  {
    key: "RD",
    label: "Referring Domains",
    min: 0,
    max: 1000000,
    step: 10000,
  },
  {
    key: "TRAFFIC",
    label: "Traffic",
    min: 0,
    max: 300000000,
    step: 50000,
  },
  {
    key: "LD",
    label: "Linked Domains",
    min: 0,
    max: 7000000,
    step: 15000,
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
    step: 10000,
  },
];

const StatFilters = [
  { key: "DR", min: null, max: null },
  { key: "DA", min: null, max: null },
  { key: "SI", min: null, max: null },
  { key: "RD", min: null, max: null },
  { key: "TRAFFIC", min: null, max: null },
  { key: "LD", min: null, max: null },
  { key: "SS", min: null, max: null },
  { key: "RL_RATIO", min: null, max: null },
];

const JointInput = styled(Space.Compact)`
  & .ant-input-number {
    width: 100%;
    height: 40px;
    padding: 12px;
    display: flex;
    justify-content: center;
    align-items: center;
  }

  & input {
    text-align: center !important;
    font-size: 12px !important;
  }

  & .ant-input-number-input {
    padding-left: 0 !important;
    padding-right: 0 !important;
  }
`;

const CustomButton = styled(Button)`
  background: #f5f8fa;

  &:hover {
    background: #f1f4f6;
  }

  &:hover.hover-icon-75 .ant-btn-icon {
    opacity: 1;
  }
  &.hover-icon-75 .ant-btn-icon {
    opacity: 0.75;
  }

  &.hover-icon-change {
    .hover-icon {
      opacity: 0 !important;
    }
    &:hover {
      .base-icon {
        opacity: 0 !important;
      }
      .hover-icon {
        opacity: 1 !important;
      }
    }
  }
`;

const SearchInput = styled(Input)`
  padding-left: 16px;
  padding-right: 16px;
  background: #f5f8fa;

  &:hover {
    background: #f1f4f6;
  }

  .ant-input-prefix {
    margin-right: 8px;
  }
`;

const CustomSelect = styled(Select)`
  width: 100%;

  .ant-select-selector {
    background: #f5f8fa;
  }
  &.ant-select-filled:not(.ant-select-customize-input) .ant-select-selector {
    background: #f5f8fa;
    /* border: none !important; */
  }
  &.ant-select-filled:not(.ant-select-disabled):not(
      .ant-select-customize-input
    ):not(.ant-pagination-size-changer):hover
    .ant-select-selector {
    background: #f1f4f6;
  }
  /* .ant-select-selection-item {
    background: transparent !important;
    border: none !important;
  } */
  input {
    box-shadow: none !important;
    font-size: 12px;
  }
`;

interface PresetModal extends ModalProps {
  data: {
    project: string | null;
    filters: {
      CATEGORY: string[];
      LANGUAGE: string[];
      COUNTRY: string[];
      TREND: string[];
      TLD: string[];
    };
    statFilters: IStateRange[];
    columns: IEditColumn[];
    sortColumn: string;
    sortOrder: string | null;
    priceRange: { min: number | null; max: number | null };
  };
  onLoad: (preset: IProductTablePreset) => void;
}

export default function PresetModal({ data, onLoad, ...props }: PresetModal) {
  const { t } = useTranslation("global");
  const { customer } = useShared();

  const [tab, setTab] = useState("FILTERS");
  const [loading, setLoading] = useState(true);
  const [loadingPresets, setLoadingPresets] = useState(true);
  const [saving, setSaving] = useState(false);

  const [presets, setPresets] = useState([] as IProductTablePreset[]);

  // Preset states
  const [selectedCols, setSelectedCols] = useState<IEditColumn[]>(data.columns);
  const [project, setProject] = useState<string | null>(null);
  const [filters, setFilters] = useState(data.filters);
  const [statFilters, setStatFilters] = useState(data.statFilters);
  const [priceRange, setPriceRange] = useState(data.priceRange);
  const [sortColumn, setSortColumn] = useState(data.sortColumn);
  const [sortOrder, setSortOrder] = useState(data.sortOrder);

  const [presetName, setPresetName] = useState("");
  const [showPresetOptions, setShowPresetOptions] = useState(false);

  // ---------------------------------------------------------------------
  // ---------------------------------------------------------------------
  // ---------------------------------------------------------------------

  const handleFiltersChange = (field: string) => (values: any) => {
    let _newFilters = { ...filters };
    // @ts-ignore
    _newFilters[field] = values;
    setFilters(_newFilters);
  };

  const handlePriceFilterChange = (type: "min" | "max") => (value: any) => {
    let range = { ...priceRange };
    range[type] = value === "" || Number.isNaN(+value) ? null : +value;

    if (range.min !== priceRange.min || range.max !== priceRange.max) {
      setPriceRange(range);
    }
  };

  const handleStatInputChange =
    (index: number, type: "min" | "max") => (value: any) => {
      if (+value === statFilters[index][type] || (value !== "" && isNaN(value)))
        return;
      if (
        ((type === "min" && value > StatFiltersConfigs[index].max) ||
          (type === "max" && value < StatFiltersConfigs[index].min)) &&
        value !== ""
      )
        return;

      let _statFilters: IStateRange[] = [];

      setStatFilters((curr) => {
        curr[index][type] = value !== "" ? Number(value) : null;
        _statFilters = [...curr];
        return [...curr];
      });
    };

  const handleProjectSelect = (value: any) => {
    setProject(value);
  };

  // ---------------------------------------------------------------------
  // ---------------------------------------------------------------------
  // ---------------------------------------------------------------------

  const handleDeletePreset = (preset: IProductTablePreset) => {
    Modal.confirm({
      title: "Confirm Deletion",
      content: t("Confirm delete preset", { preset: preset.NAME }),
      okText: t("Delete"),
      okButtonProps: {
        className: "bg-[#C34B4B!important] hover:bg-[#C34B4BCC!important]",
      },
      onOk: () => {
        message.success("Preset deleted successfully!");
        setPresets((curr) => [...curr.filter((p) => p.ID !== preset?.ID)]);
        Axios.post("/api/v2/backlinks/delete-preset", { ID: preset.ID });
      },
    });
  };

  const handleLoadPreset = (preset: IProductTablePreset) => {
    Modal.info({
      closable: true,
      title: t("Confirm Load"),
      content: parse(t("Confirm load preset", { preset: preset.NAME })),
      okText: t("Load"),
      okButtonProps: {
        className: "bg-[#369F17!important] hover:bg-[#369F17CC!important]",
      },
      onOk: () => {
        setPresetName("");
        setShowPresetOptions(false);
        onLoad(preset);
      },
    });
  };

  const handleSavePreset = async () => {
    if (!presetName?.length) return;

    let resp = await Axios.post("/api/v2/backlinks/create-preset", {
      name: presetName,
      project,
      filters,
      priceRange,
      statFilters,
      selectedCols,
      sortColumn,
      sortOrder,
    });

    if (resp?.data?.error === null) {
      fetchPresets();
      message.success("Preset created successfully!");
      setPresetName("");
      setShowPresetOptions(false);
      // @ts-ignore
      props?.onCancel();
    }
    setSaving(false);
  };

  const fetchPresets = async () => {
    let resp = await Axios.get("/api/v2/backlinks/get-presets");
    if (resp?.data?.data?.length) {
      setPresets(resp.data.data);
    }
    setLoadingPresets(false);
  };

  // ---------------------------------------------------------------------
  // ---------------------------------------------------------------------
  // ---------------------------------------------------------------------

  useEffect(() => {
    if (loadingPresets) {
      fetchPresets();
    }
  }, [loadingPresets]);

  useEffect(() => {
    setLoading(true);

    const timeoutId = setTimeout(() => {
      setLoading(false);
    }, 100);

    return () => clearTimeout(timeoutId); // Clean up timeout
  }, []);

  useEffect(() => {
    if (presetName?.length) {
      setShowPresetOptions(true);
    } else {
      setShowPresetOptions(false);
    }
  }, [presetName]);

  useEffect(() => {
    if (saving) {
      handleSavePreset();
    }
  }, [saving]);

  // ---------------------------------------------------------------------
  // ---------------------------------------------------------------------
  // ---------------------------------------------------------------------

  // Only update priceRange when data.priceRange changes
  useEffect(() => {
    if (!loading && data.priceRange !== priceRange) {
      setPriceRange(data.priceRange);
    }
  }, [data.priceRange, loading]);

  // Only update selectedCols when data.columns changes
  useEffect(() => {
    if (!loading && data.columns !== selectedCols) {
      setSelectedCols(data.columns);
    }
  }, [data.columns, loading]);

  // Only update project when data.project changes
  useEffect(() => {
    if (!loading && data.project !== project) {
      setProject(data.project);
    }
  }, [data.project, loading]);

  // Only update statFilters when data.statFilters changes
  useEffect(() => {
    if (!loading && data.statFilters !== statFilters) {
      setStatFilters(data.statFilters);
    }
  }, [data.statFilters, loading]);

  // Update filters independently based on the specific change
  useEffect(() => {
    if (!loading && data.filters.CATEGORY !== filters.CATEGORY) {
      setFilters((prev) => ({ ...prev, CATEGORY: data.filters.CATEGORY }));
    }
  }, [data.filters.CATEGORY, loading]);

  useEffect(() => {
    if (!loading && data.filters.TLD !== filters.TLD) {
      setFilters((prev) => ({ ...prev, TLD: data.filters.TLD }));
    }
  }, [data.filters.TLD, loading]);

  useEffect(() => {
    if (!loading && data.filters.TREND !== filters.TREND) {
      setFilters((prev) => ({ ...prev, TREND: data.filters.TREND }));
    }
  }, [data.filters.TREND, loading]);

  useEffect(() => {
    if (!loading && data.filters.LANGUAGE !== filters.LANGUAGE) {
      setFilters((prev) => ({ ...prev, LANGUAGE: data.filters.LANGUAGE }));
    }
  }, [data.filters.LANGUAGE, loading]);

  // Only update sortColumn when data.sortColumn changes
  useEffect(() => {
    if (!loading && data.sortColumn !== sortColumn) {
      setSortColumn(data.sortColumn);
    }
  }, [data.sortColumn, loading]);

  // Only update sortOrder when data.sortOrder changes
  useEffect(() => {
    if (!loading && data.sortOrder !== sortOrder) {
      setSortOrder(
        data.sortOrder === "ascend"
          ? "ASC"
          : data.sortOrder === "descend"
          ? "DESC"
          : null
      );
    }
  }, [data.sortOrder, loading]);

  // ---------------------------------------------------------------------
  // ---------------------------------------------------------------------
  // ---------------------------------------------------------------------

  if (loading) {
    return <></>;
  }

  return (
    <CustomModal
      {...props}
      title={false}
      width={400}
      okText={t("Save")}
      okButtonProps={{ disabled: !presetName?.length, loading: saving }}
      onOk={() => {
        if (presetName?.length) {
          setSaving(true);
        }
      }}
      onCancel={() => {
        setPresetName("");
        setShowPresetOptions(false);
        // @ts-ignore
        props?.onCancel();
      }}
    >
      <div className="text-[#475467] text-18 font-semibold leading-[28px]">
        {t("Load / Save Preset")}
      </div>

      <div className="mt-[14px] text-[#475467] text-14 leading-20">
        {parse(
          t(
            "Presets let you quickly apply saved filters, column adjustments, and sorting. Choose from your saved presets or save the current setup for future use."
          )
        )}
      </div>

      <Divider style={{ borderBlockColor: "#E4E7EC" }} />

      <div className="font-semibold text-[16px]">{t("Load")}</div>

      <CollapseWrapper show={!showPresetOptions}>
        {!loadingPresets ? (
          presets?.length ? (
            <>
              <div className="text-[#475467]">
                {presets.map((p) => (
                  <div
                    key={p.ID}
                    className="mt-[12px] flex items-center jsutify-between border rounded-[4px] px-[12px] py-[8px]"
                  >
                    <div className="flex-1">
                      <div className="text-12 font-semibold">{p.NAME}</div>
                      <div className="text-12">
                        {moment(p.CREATED_AT).format("DD.MM.YYYY")}
                      </div>
                    </div>

                    <Button
                      type="text"
                      className="px-[8px]"
                      onClick={() => handleLoadPreset(p)}
                    >
                      {t("Load")}
                    </Button>
                    <Button
                      type="text"
                      className="px-[8px]"
                      onClick={() => handleDeletePreset(p)}
                    >
                      {t("Delete")}
                    </Button>
                  </div>
                ))}
              </div>

              <Divider style={{ borderBlockColor: "#E4E7EC" }}>
                {t("Save")}
              </Divider>
            </>
          ) : (
            <></>
          )
        ) : (
          <>
            <div className="h-[80px] flex items-center justify-center">
              <Spin />
            </div>
            <Divider style={{ borderBlockColor: "#E4E7EC" }}>OR</Divider>
          </>
        )}
      </CollapseWrapper>

      <SearchInput
        allowClear
        placeholder={t("Preset Name")}
        className="h-[40px] mb-[16px]"
        value={presetName}
        onChange={(e) => setPresetName(e.target.value)}
        prefix={<SaveIcon className="stroke-[#475467] stroke-1" />}
      />

      <CollapseWrapper show={showPresetOptions}>
        <div>
          <div className="w-full flex justify-center">
            <Segmented
              value={tab}
              onChange={setTab}
              options={[
                { value: "FILTERS", label: "Filters" },
                { value: "METRICS", label: "Metrics" },
                { value: "SORTING", label: "Sorting" },
                { value: "COLUMNS", label: "Columns" },
              ]}
            />
          </div>

          <Tabs
            activeKey={tab}
            onChange={setTab}
            tabBarStyle={{ display: "none" }}
            destroyInactiveTabPane
            centered
          >
            <Tabs.TabPane tab="Filters" key="FILTERS">
              <div className="grid grid-cols-2 gap-[12px] my-[30px]">
                {/* <div>
                  <div className="text-12 text-[#475467] mb-[5px] ml-[3px]">
                    Project
                  </div>
                  <CustomSelect
                    allowClear
                    showSearch
                    variant="filled"
                    placeholder="Project"
                    style={{ height: 40, width: "100%" }}
                    value={project}
                    onSelect={handleProjectSelect}
                    onClear={() => handleProjectSelect(null)}
                    options={customer.PROJECTS?.map((p) => ({
                      value: p,
                      label: p,
                    }))}
                    suffixIcon={
                      <ChevronDownIcon className="w-[20px] fill-[#667085]" />
                    }
                  />
                </div> */}

                <div>
                  <div className="text-12 text-[#475467] mb-[5px] ml-[3px]">
                    Category
                  </div>
                  <Select
                    allowClear
                    mode="multiple"
                    variant="outlined"
                    placeholder="Categories"
                    style={{ height: 40, width: "100%" }}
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
                    // maxTagCount={0}
                    // maxTagPlaceholder={(vals) => (
                    //   <span className="font-medium">{vals?.length} Selected</span>
                    // )}
                    filterOption={(input, option) => {
                      if (typeof option?.label == "string") {
                        return option?.label
                          .toLowerCase()
                          .includes(input.toLowerCase());
                      } else return true;
                    }}
                    filterSort={(optionA, optionB) =>
                      (optionA?.label ?? "")
                        .toLowerCase()
                        .localeCompare((optionB?.label ?? "").toLowerCase())
                    }
                  />
                </div>

                <div>
                  <div className="text-12 text-[#475467] mb-[5px] ml-[3px]">
                    Trend
                  </div>
                  <CustomSelect
                    allowClear
                    mode="multiple"
                    variant="filled"
                    placeholder="Trend"
                    style={{ height: 40, width: "100%" }}
                    options={Trends.map((l) => ({ value: l, label: t(l) }))}
                    suffixIcon={
                      <ChevronDownIcon className="w-[20px] fill-[#667085]" />
                    }
                    maxTagCount="responsive"
                    value={filters.TREND}
                    onChange={handleFiltersChange("TREND")}
                    filterOption={(input, option) =>
                      option?.label.toLowerCase().includes(input.toLowerCase())
                    }
                    // filterSort={(optionA, optionB) =>
                    //   (optionA?.label ?? "")
                    //     .toLowerCase()
                    //     .localeCompare((optionB?.label ?? "").toLowerCase())
                    // }
                  />
                </div>

                <div>
                  <div className="text-12 text-[#475467] mb-[5px] ml-[3px]">
                    Language
                  </div>
                  <Select
                    allowClear
                    mode="multiple"
                    variant="outlined"
                    placeholder="Language"
                    style={{ height: 40, width: "100%" }}
                    options={LanguagesFilter.map((l) => ({
                      value: l,
                      label: t(l),
                    }))}
                    suffixIcon={
                      <ChevronDownIcon className="w-[20px] fill-[#667085]" />
                    }
                    maxTagCount="responsive"
                    value={filters.LANGUAGE}
                    onChange={handleFiltersChange("LANGUAGE")}
                    filterOption={(input, option) => {
                      if (typeof option?.label == "string") {
                        return option?.label
                          .toLowerCase()
                          .includes(input.toLowerCase());
                      } else return true;
                    }}
                    filterSort={(optionA, optionB) =>
                      (optionA?.label ?? "")
                        .toLowerCase()
                        .localeCompare((optionB?.label ?? "").toLowerCase())
                    }
                  />
                </div>

                <div>
                  <div className="text-12 text-[#475467] mb-[5px] ml-[3px]">
                    Country
                  </div>
                  <Select
                    allowClear
                    mode="multiple"
                    variant="outlined"
                    placeholder="Country"
                    style={{ height: 40, width: "100%" }}
                    options={CountriesFilters.map((c) => ({
                      value: c,
                      label: t(c),
                    }))}
                    suffixIcon={
                      <ChevronDownIcon className="w-[20px] fill-[#667085]" />
                    }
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
                </div>

                <div>
                  <div className="text-12 text-[#475467] mb-[5px] ml-[3px]">
                    TLD
                  </div>
                  <Select
                    allowClear
                    mode="multiple"
                    variant="outlined"
                    placeholder="TLD"
                    style={{ height: 40, width: "100%" }}
                    options={Tlds.map((t) => ({ value: t, label: t }))}
                    suffixIcon={
                      <ChevronDownIcon className="w-[20px] fill-[#667085]" />
                    }
                    value={filters.TLD}
                    onChange={handleFiltersChange("TLD")}
                    maxTagCount="responsive"
                    // @ts-ignore
                    filterOption={(input, option) =>
                      option?.label.toLowerCase().includes(input.toLowerCase())
                    }
                    filterSort={(optionA, optionB) =>
                      (optionA?.label ?? "")
                        .toLowerCase()
                        .localeCompare((optionB?.label ?? "").toLowerCase())
                    }
                  />
                </div>

                <div>
                  <div className="text-12 text-[#475467] mb-[5px] ml-[3px]">
                    Price
                  </div>
                  <Popover
                    placement="bottom"
                    arrow={false}
                    trigger={["click"]}
                    overlayStyle={{ border: "none" }}
                    content={
                      <div className="flex items-center gap-[12px]">
                        <InputNumber
                          autoFocus
                          step={100}
                          placeholder={t("Min")}
                          type="number"
                          onBlur={(e) => {
                            handlePriceFilterChange("min")(
                              e.currentTarget.value
                            );
                          }}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e?.preventDefault();
                              handlePriceFilterChange("min")(
                                e.currentTarget.value
                              );
                            }
                          }}
                        />
                        <InputNumber
                          step={100}
                          placeholder={t("Max")}
                          type="number"
                          onBlur={(e) => {
                            handlePriceFilterChange("max")(
                              e.currentTarget.value
                            );
                          }}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e?.preventDefault();
                              handlePriceFilterChange("max")(
                                e.currentTarget.value
                              );
                            }
                          }}
                        />
                      </div>
                    }
                  >
                    <CustomButton
                      block
                      iconPosition="end"
                      icon={
                        <ChevronDownIcon className="w-[20px] fill-[#667085]" />
                      }
                      style={{ height: 40, minWidth: 85, border: "none" }}
                      className={clsx("justify-between", {
                        "!pl-[3px]": !!priceRange.min || !!priceRange.max,
                      })}
                    >
                      <div
                        className={clsx({
                          "bg-white border border-[rgba(5,5,5,0.06)] ps-[8px] pe-[4px] rounded-[4px] flex items-center gap-[5px]":
                            !!priceRange.min || !!priceRange.max,
                        })}
                      >
                        <div>
                          {!!priceRange.min && !!priceRange.max
                            ? `${priceRange.min} - ${priceRange.max}`
                            : !!priceRange?.min
                            ? `Min: ${priceRange?.min}`
                            : !!priceRange?.max
                            ? `Max: ${priceRange?.max}`
                            : "Price"}
                        </div>

                        {(!!priceRange.min || !!priceRange.max) && (
                          <CloseOutlined
                            className="h-[10px] w-[10px] cursor-pointer hover:opacity-80"
                            onClick={() =>
                              setPriceRange({ min: null, max: null })
                            }
                          />
                        )}
                      </div>
                    </CustomButton>
                  </Popover>
                </div>
              </div>
            </Tabs.TabPane>
            <Tabs.TabPane tab="Metrics" key="METRICS">
              <div className="grid grid-cols-2 gap-[12px] my-[30px]">
                {StatFiltersConfigs.map((item, index) => (
                  <div key={index}>
                    <div className="pb-[10px]">
                      <div className="text-content text-12 text-[#475467]">
                        {item.label}
                      </div>
                    </div>

                    <JointInput>
                      <InputNumber
                        min={0}
                        max={item.max - 1}
                        step={item.step}
                        placeholder={t("Min")}
                        value={statFilters[index]?.min}
                        onBlur={(e) => {
                          handleStatInputChange(
                            index,
                            "min"
                          )(e.currentTarget.value);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e?.preventDefault();
                            handleStatInputChange(
                              index,
                              "min"
                            )(e.currentTarget.value);
                          }
                        }}
                      />
                      <InputNumber
                        min={1}
                        max={item.max}
                        step={item.step}
                        placeholder={t("Max")}
                        value={statFilters[index]?.max}
                        onBlur={(e) => {
                          handleStatInputChange(
                            index,
                            "max"
                          )(e.currentTarget.value);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e?.preventDefault();
                            handleStatInputChange(
                              index,
                              "max"
                            )(e.currentTarget.value);
                          }
                        }}
                      />
                    </JointInput>
                  </div>
                ))}
              </div>
            </Tabs.TabPane>
            <Tabs.TabPane tab="Sorting" key="SORTING">
              <div className="grid grid-cols-2 gap-[12px] my-[30px]">
                <div>
                  <div className="text-12 text-[#475467] mb-[5px] ml-[3px]">
                    Sort By
                  </div>
                  <Select
                    allowClear
                    variant="outlined"
                    placeholder="Select"
                    style={{ height: 40, width: "100%" }}
                    options={[
                      { value: "TRAFFIC", label: "Traffic" },
                      { value: "DR", label: "DR" },
                      { value: "SI", label: "SI" },
                      { value: "DA", label: "DA" },
                      { value: "SS", label: "SPS" },
                      { value: "RL_RATIO", label: "R/L Ratio" },
                      { value: "PRICE", label: "Price" },
                    ]}
                    value={sortColumn}
                    onChange={(v) => setSortColumn(v as string)}
                    suffixIcon={
                      <ChevronDownIcon className="w-[20px] fill-[#667085]" />
                    }
                  />
                </div>

                <div>
                  <div className="text-12 text-[#475467] mb-[5px] ml-[3px]">
                    Sort Order
                  </div>
                  <Select
                    allowClear
                    variant="outlined"
                    placeholder="Select"
                    style={{ height: 40, width: "100%" }}
                    options={[
                      { value: "ASC", label: "Ascending (low to high)" },
                      { value: "DESC", label: "Ascending (high to low)" },
                    ]}
                    value={sortOrder}
                    onChange={(v) => setSortOrder(v as string)}
                    suffixIcon={
                      <ChevronDownIcon className="w-[20px] fill-[#667085]" />
                    }
                  />
                </div>
              </div>
            </Tabs.TabPane>
            <Tabs.TabPane tab="Columns" key="COLUMNS">
              <div className="my-[30px]">
                <SortableCheckboxGroup
                  items={selectedCols}
                  onChange={setSelectedCols}
                />
              </div>
            </Tabs.TabPane>
          </Tabs>
        </div>
      </CollapseWrapper>
    </CustomModal>
  );
}
