import CustomModal from "@/components/Customized/CustomModal";
import { SaveIcon } from "@/components/Icons";
import CollapseWrapper from "@/components/Others/CollapseWrapper";
import Categories from "@/data/categories";
import { IStateRange } from "@/types/filter";
import { IProductTablePreset } from "@/types/presets";
import Axios from "@/utils/axios";
import { ChevronDownIcon } from "@heroicons/react/20/solid";
import {
  Button,
  Divider,
  Input,
  InputNumber,
  Modal,
  ModalProps,
  Segmented,
  Select,
  Space,
  Spin,
  Tabs,
  message,
} from "antd";
import moment from "moment";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import styled from "styled-components";
import parse from "html-react-parser";
import Show from "@/components/Others/Show";
import { useShared } from "@/context/SharedContext";
import { useTheme } from "@/components/theme-provider";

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
    step: 100,
  },
  {
    key: "SS",
    label: "Spam Score",
    min: 0,
    max: 100,
    step: 1,
  },
  {
    key: "RL_RATIO",
    label: "R/L Ratio",
    min: 0,
    max: 100000,
    step: 0.01,
  },
];

const StyledModal = styled(CustomModal)<{ darkmode?: boolean }>`
  .ant-modal-content {
    background: ${({ darkmode }) => (darkmode ? "#141414" : "#fff")};
    border: 1px solid ${({ darkmode }) => (darkmode ? "#222" : "#ccc")};
    // color: ${({ darkmode }) => (darkmode ? "#f0f0f0" : "#000")};
  }
`;

const StyledSelect = styled(Select)<{ darkmode?: boolean }>`
  input {
    box-shadow: unset !important;
  }

  &:hover .ant-select-selector,
  &.ant-select-focused .ant-select-selector {
    border-color: ${({ darkmode }) =>
      darkmode ? "#e1ff00" : "#3D50EA"} !important;
  }

  .ant-select-item-option-selected {
    .ant-select-item-option-state {
      color: ${({ darkmode }) => (darkmode ? "#facc15" : "#3D50EA")} !important;
    }
  }
`;

const JointInput = styled(Space)<{ darkMode: boolean }>`
  & .ant-input-number {
    width: 100%;
    height: 40px;
    padding: 12px;
    display: flex;
    justify-content: center;
    align-items: center;
    background: ${({ darkMode }) => (darkMode ? "#0c111d" : "#fff")};
    border-color: ${({ darkMode }) => (darkMode ? "#383c46" : "#ccc")};
  }

  & .ant-input-number-focused {
    border-color: ${({ darkMode }) =>
      darkMode ? "#e1ff01" : "#3D50EA"} !important;
  }

  & input {
    text-align: center !important;
    font-size: 12px !important;
    color: ${({ darkMode }) => (darkMode ? "#ffffff" : "#000000")};
    background-color: transparent; // Optional if input inherits from parent
  }

  .ant-input-number-handler-wrap {
    .ant-input-number-handler {
      &:hover {
        .ant-input-number-handler-up-inner,
        .ant-input-number-handler-down-inner {
          color: ${({ darkMode }) =>
            darkMode ? "#e1ff01" : "#3D50EA"} !important;
        }
      }
    }
  }
`;

const SearchInput = styled(Input)<{ darkMode: boolean }>`
  padding-left: 16px;
  padding-right: 16px;

  .ant-input-prefix {
    margin-right: 8px;
  }

  &.ant-input-affix-wrapper:hover,
  &.ant-input-affix-wrapper-focused {
    border-color: ${({ darkMode }) => (darkMode ? "#e1ff00" : "#3D50EA")};
  }
`;

interface LinkfinderPresetModal extends ModalProps {
  data: {
    filters: {
      CATEGORY: string[];
    };
    statFilters: IStateRange[];
    sortColumn: string;
    sortOrder: string | null;
  };
  onLoad: (preset: IProductTablePreset) => void;
}

export default function LinkfinderPresetModal({
  data,
  onLoad,
  ...props
}: LinkfinderPresetModal) {
  const t = useTranslations("Dashboard");
  const { themeKey } = useTheme();
  const darkMode = themeKey === "dark";

  const [tab, setTab] = useState("FILTERS");
  const [loadingPresets, setLoadingPresets] = useState(false);
  const [saving, setSaving] = useState(false);

  const [presets, setPresets] = useState([] as IProductTablePreset[]);

  // Preset states
  const [filters, setFilters] = useState(data.filters);
  const [statFilters, setStatFilters] = useState(data.statFilters);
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

  // ---------------------------------------------------------------------
  // ---------------------------------------------------------------------
  // ---------------------------------------------------------------------

  const handleDeletePreset = (preset: IProductTablePreset) => {
    Modal.confirm({
      title: "Confirm Deletion",
      content: t("Confirm delete preset", { preset: preset.NAME || "" }),
      okText: t("Delete"),
      okButtonProps: {
        className: "bg-[#C34B4B!important] hover:bg-[#C34B4BCC!important]",
      },
      onOk: () => {
        message.success("Preset deleted successfully!");
        setPresets((curr) => [...curr.filter((p) => p.ID !== preset?.ID)]);
        Axios.post("/api/ai/delete-preset", { ID: preset.ID });
      },
    });
  };

  const handleLoadPreset = (preset: IProductTablePreset) => {
    Modal.info({
      closable: true,
      title: t("Confirm Load"),
      content: parse(t("Confirm load preset", { preset: preset.NAME || "" })),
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
    try {
      setSaving(true);
      if (!presetName?.length) return;

      await Axios.post("/api/ai/create-preset", {
        name: presetName,
        filters,
        statFilters,
        sortColumn,
        sortOrder,
      });

      fetchPresets();
      message.success("Preset created successfully!");
      setPresetName("");
      setShowPresetOptions(false);
      // @ts-ignore
      props?.onCancel();
    } catch (error: any) {
      console.log(error.message);
    } finally {
      setSaving(false);
    }
  };

  const fetchPresets = async () => {
    try {
      setLoadingPresets(true);
      let res = await Axios.get("/api/ai/get-presets");
      setPresets(res.data);
    } catch (error: any) {
      console.log(error.message);
    } finally {
      setLoadingPresets(false);
    }
  };

  // ---------------------------------------------------------------------
  // ---------------------------------------------------------------------
  // ---------------------------------------------------------------------

  useEffect(() => {
    fetchPresets();
  }, []);

  useEffect(() => {
    if (presetName?.length) {
      setShowPresetOptions(true);
    } else {
      setShowPresetOptions(false);
    }
  }, [presetName]);

  // ---------------------------------------------------------------------
  // ---------------------------------------------------------------------
  // ---------------------------------------------------------------------

  // Only update statFilters when data.statFilters changes
  useEffect(() => {
    if (loadingPresets && data.statFilters !== statFilters) {
      setStatFilters(data.statFilters);
    }
  }, [data.statFilters, loadingPresets]);

  // Update filters independently based on the specific change
  useEffect(() => {
    if (loadingPresets && data.filters.CATEGORY !== filters.CATEGORY) {
      setFilters((prev) => ({ ...prev, CATEGORY: data.filters.CATEGORY }));
    }
  }, [data.filters.CATEGORY, loadingPresets]);

  // Only update sortColumn when data.sortColumn changes
  useEffect(() => {
    if (loadingPresets && data.sortColumn !== sortColumn) {
      setSortColumn(data.sortColumn);
    }
  }, [data.sortColumn, loadingPresets]);

  // Only update sortOrder when data.sortOrder changes
  useEffect(() => {
    if (loadingPresets && data.sortOrder !== sortOrder) {
      setSortOrder(data.sortOrder);
    }
  }, [data.sortOrder, loadingPresets]);

  // ---------------------------------------------------------------------
  // ---------------------------------------------------------------------
  // ---------------------------------------------------------------------

  return (
    <StyledModal
      {...props}
      darkmode={darkMode}
      title={false}
      width={400}
      okText={t("Save")}
      okButtonProps={{
        disabled: !presetName?.length,
        loading: saving,
        className: `
            disabled:!bg-[#f0f0f0] disabled:border-none disabled:!text-[#a0a0a0]
            dark:disabled:!bg-[#262626] dark:disabled:!text-[#424242]

            ${
              darkMode
                ? "dark:!bg-[#e1ff00] dark:!text-[#141414] dark:hover:!bg-opacity-70"
                : "!bg-[#3D50EA] !text-white hover:!bg-opacity-90"
            }
        `,
      }}
      cancelButtonProps={{
        className: `
            ${
              darkMode
                ? "dark:hover:!border-[#e1ff00] dark:hover:!text-[#e1ff00]"
                : "hover:!border-[#3D50EA] hover:!text-[#3D50EA]"
            }
        `,
      }}
      onOk={() => {
        if (presetName?.length) {
          handleSavePreset();
        }
      }}
      onCancel={() => {
        setFilters(data.filters);
        setStatFilters(data.statFilters.map((f) => ({ ...f })));
        setSortColumn(data.sortColumn);
        setSortOrder(data.sortOrder);
        setPresetName("");
        setShowPresetOptions(false);
        // @ts-ignore
        props?.onCancel();
      }}
    >
      <div className="text-content text-18 leading-[28px] font-semibold dark:text-[#c2c2c2]">
        {t("Load / Save Preset")}
      </div>

      <div className="text-content text-14 mt-[14px] leading-20 dark:text-[#c2c2c2]">
        {parse(
          t(
            "Presets let you quickly apply saved filters and sorting. Choose from your saved presets or save the current setup for future use."
          )
        )}
      </div>

      <CollapseWrapper show={!showPresetOptions}>
        <Show IF={loadingPresets}>
          <>
            <div className="flex h-[80px] items-center justify-center">
              <Spin />
            </div>
          </>
        </Show>
        <Show IF={!loadingPresets}>
          <>
            <Show IF={!!presets?.length}>
              <>
                <Divider style={{ borderBlockColor: "#E4E7EC" }}>
                  {t("Load")}
                </Divider>
                <div className="text-content">
                  {presets.map((p) => (
                    <div
                      key={p.ID}
                      className="mt-[12px] flex items-center justify-between rounded-[4px] border border-[#c2c2c2] px-[12px] py-[8px]"
                    >
                      <div className="flex-1 dark:text-[#c2c2c2]">
                        <div className="text-12 font-semibold">{p.NAME}</div>
                        <div className="text-12">
                          {moment(p.CREATED_AT).format("DD.MM.YYYY")}
                        </div>
                      </div>

                      <Button
                        type="text"
                        className="px-[8px] dark:!text-[#c2c2c2]"
                        onClick={() => handleLoadPreset(p)}
                      >
                        {t("Load")}
                      </Button>
                      <Button
                        type="text"
                        className="px-[8px] dark:!text-[#c2c2c2]"
                        onClick={() => handleDeletePreset(p)}
                      >
                        {t("Delete")}
                      </Button>
                    </div>
                  ))}
                </div>
              </>
            </Show>
            <Show IF={!!!presets?.length}>
              <></>
            </Show>
          </>
        </Show>
      </CollapseWrapper>

      <Divider style={{ borderBlockColor: "#E4E7EC" }}>{t("Save")}</Divider>

      <SearchInput
        darkMode={darkMode}
        allowClear
        placeholder={t("Preset Name")}
        className="mb-[16px] h-[40px]"
        value={presetName}
        onChange={(e) => setPresetName(e.target.value)}
        prefix={<SaveIcon className="stroke-content stroke-1" />}
      />

      <CollapseWrapper show={showPresetOptions}>
        <div>
          <div className="flex w-full justify-center">
            <Segmented
              value={tab}
              onChange={setTab}
              options={[
                { value: "FILTERS", label: "Filters" },
                { value: "METRICS", label: "Metrics" },
                { value: "SORTING", label: "Sorting" },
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
              <div className="my-[30px] grid grid-cols-2 gap-[12px]">
                <div className="col-span-2">
                  <div className="text-12 text-content mb-[5px] ml-[3px]">
                    Category
                  </div>
                  <StyledSelect
                    darkmode={darkMode}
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
              </div>
            </Tabs.TabPane>
            <Tabs.TabPane tab="Metrics" key="METRICS">
              <div className="my-[30px] grid grid-cols-2 gap-[12px]">
                {StatFiltersConfigs.map((item, index) => (
                  <div key={index}>
                    <div className="pb-[10px]">
                      <div className="text-12 text-content">{item.label}</div>
                    </div>

                    <JointInput darkMode={darkMode}>
                      <InputNumber
                        min={0}
                        max={item.max - 1}
                        step={item.step}
                        placeholder={t("Min")}
                        value={statFilters[index]?.min}
                        onChange={(value) =>
                          handleStatInputChange(index, "min")(value)
                        }
                      />
                      <InputNumber
                        min={1}
                        max={item.max}
                        step={item.step}
                        placeholder={t("Max")}
                        value={statFilters[index]?.max}
                        onChange={(value) =>
                          handleStatInputChange(index, "max")(value)
                        }
                      />
                    </JointInput>
                  </div>
                ))}
              </div>
            </Tabs.TabPane>
            <Tabs.TabPane tab="Sorting" key="SORTING">
              <div className="my-[30px] grid grid-cols-2 gap-[12px]">
                <div>
                  <div className="text-12 text-content mb-[5px] ml-[3px]">
                    Sort By
                  </div>
                  <StyledSelect
                    darkmode={darkMode}
                    allowClear
                    variant="outlined"
                    placeholder="Select"
                    style={{ height: 40, width: "100%" }}
                    options={[
                      { value: "TRAFFIC", label: "Traffic" },
                      { value: "DR", label: "DR" },
                      { value: "RL_RATIO", label: "R/L Ratio" },
                      {
                        value: "COMPETITORS_MATCHED",
                        label: "Competitors Matched",
                      },
                      { value: "POINTS", label: "POINTS" },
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
                  <div className="text-12 text-content mb-[5px] ml-[3px]">
                    Sort Order
                  </div>
                  <StyledSelect
                    darkmode={darkMode}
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
          </Tabs>
        </div>
      </CollapseWrapper>
    </StyledModal>
  );
}
