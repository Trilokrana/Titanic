import { IFulfillment } from "@/types/order";
import {
  WrenchScrewdriverIcon,
  XCircleIcon,
} from "@heroicons/react/24/outline";
import { App, Button, Switch, Tooltip } from "antd";
import { useRouter } from "@/i18n/routing";
import { useSearchParams } from "next/navigation";
import React, { useEffect, useState } from "react";
import styled from "styled-components";
import SearchInput from "../Customized/SearchInput";
import BulkActionModal from "../Modals/OrderFlow/BulkActionModal";
import { useMessage } from "@/hooks/useMessage";

const FilterSwitch = styled(Switch)`
  background: #f2f4f7;
  transform: scale(1.1);
  margin: 0 3px;

  .ant-switch:hover:not(.ant-switch-disabled) {
    background: #f2f4f7 !important;
  }
  .ant-switch-inner-unchecked {
    color: #47546780 !important;
  }
  .ant-switch:hover .ant-switch-inner > * {
    color: #fff !important;
  }
  .ant-switch-inner:hover > * {
    color: #fff !important;
  }
`;

interface OrdersFiltersAdminProps {
  selectedOrders: IFulfillment[];
  onSelectedOrdersChange: (val: IFulfillment[]) => void;
  onBulkUpdate: () => void;
  onReset: () => void;
  onSearch: (val: string) => void;
  onBulkModeChange: (val: boolean) => void;
  onCopyModeChange: (val: boolean) => void;
  onOverdueModeChange: (val: boolean) => void;
}

export default function OrdersFiltersAdmin({
  selectedOrders,
  onSelectedOrdersChange,
  onBulkUpdate,
  onSearch,
  onBulkModeChange,
  onCopyModeChange,
  onOverdueModeChange,
}: OrdersFiltersAdminProps) {
  const { modal } = App.useApp();
  const message = useMessage();
  const searchParams = useSearchParams();
  const [searchVal, setSearchVal] = useState("");
  const [overdueMode, setOverdueMode] = useState(false);
  const [copyMode, setCopyMode] = useState(false);
  const [bulkMode, setBulkMode] = useState(false);

  const [bulkActionModalVisible, setBulkActionModalVisible] = useState(false);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onSearch(e.target.value);
    setSearchVal(e.target.value);
  };

  const handleCopyModeChange = (val: boolean) => {
    onCopyModeChange(val);
    setCopyMode(val);
  };

  const handleBulkModeChange = (val: boolean) => {
    onBulkModeChange(val);
    setBulkMode(val);
  };

  const handleOverdueModeChange = (val: boolean) => {
    onOverdueModeChange(val);
    setOverdueMode(val);
  };

  const toggleBulkActionModalClose = () => {
    setBulkActionModalVisible(!bulkActionModalVisible);
  };

  const handleBulkActionDone = () => {
    toggleBulkActionModalClose();
    onSelectedOrdersChange([]);
    onBulkUpdate();
    onBulkModeChange(false);
    setBulkMode(false);
  };

  useEffect(() => {
    const search = searchParams.get("search");
    if (search) {
      onSearch(search);
      setSearchVal(search);
    }
  }, [searchParams, onSearch]);

  return (
    <div className="text-[#6b7280] font-medium px-6 pb-6 flex justify-between items-center">
      {selectedOrders?.length > 0 && (
        <BulkActionModal
          onDone={handleBulkActionDone}
          selectedOrders={selectedOrders}
          open={bulkActionModalVisible}
          onCancel={toggleBulkActionModalClose}
        />
      )}

      <SearchInput
        placeholder="Suchen"
        value={searchVal}
        onChange={handleSearchChange}
      />

      <div className="flex items-center gap-3">
        {bulkMode && selectedOrders?.length ? (
          <div className="flex items-center gap-3 mr-5">
            <span className="text-blue-500 font-medium text-16">
              {selectedOrders.length} Selected
            </span>

            <Tooltip
              placement="top"
              overlayClassName="ant-popover-dark"
              title="Deselect all"
            >
              <Button
                size="small"
                type="text"
                className="flex items-center justify-center"
                onClick={() =>
                  modal.confirm({
                    type: "info",
                    okType: "danger",
                    okText: "Confirm",
                    title: "Deselect all orders?",
                    onOk: () => onSelectedOrdersChange([]),
                  })
                }
                icon={
                  <XCircleIcon className="h-[24px] w-[24px] stroke-blue-500" />
                }
              />
            </Tooltip>

            <Tooltip
              placement="top"
              trigger="focus"
              overlayClassName="ant-popover-dark"
              title="Bulk Action"
              mouseEnterDelay={1.5}
            >
              <Button
                size="small"
                type="text"
                className="flex items-center justify-center"
                onClick={toggleBulkActionModalClose}
                icon={
                  <WrenchScrewdriverIcon className="h-[20px] w-[20px] stroke-blue-500" />
                }
              />
            </Tooltip>
          </div>
        ) : (
          <></>
        )}

        <div className="flex items-center gap-5">
          <FilterSwitch
            checked={bulkMode}
            onChange={handleBulkModeChange}
            checkedChildren="Bulk"
            unCheckedChildren="Bulk"
          />
          <FilterSwitch
            checked={overdueMode}
            onChange={handleOverdueModeChange}
            checkedChildren="Overdue"
            unCheckedChildren="Overdue"
          />
          <FilterSwitch
            checked={copyMode}
            onChange={handleCopyModeChange}
            checkedChildren="Copy Mode"
            unCheckedChildren="Copy Mode"
          />
        </div>
      </div>
    </div>
  );
}
