import { Switch } from "antd";
import { useRouter } from "@/i18n/routing";
import { useSearchParams } from "next/navigation";
import React, { useEffect, useState } from "react";
import styled from "styled-components";
import SearchInput from "../Customized/SearchInput";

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

interface PressReleaseOrdersFiltersAdminProps {
  onReset: () => void;
  onSearch: (val: string) => void;
  onCopyModeChange: (val: boolean) => void;
}

export default function PressReleaseOrdersFiltersAdmin({
  onSearch,
  onCopyModeChange,
}: PressReleaseOrdersFiltersAdminProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [searchVal, setSearchVal] = useState("");
  const [copyMode, setCopyMode] = useState(false);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onSearch(e.target.value);
    setSearchVal(e.target.value);
  };

  const handleCopyModeChange = (val: boolean) => {
    onCopyModeChange(val);
    setCopyMode(val);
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
      <SearchInput
        placeholder="Suchen"
        value={searchVal}
        onChange={handleSearchChange}
      />

      <div className="flex items-center gap-5">
        <FilterSwitch
          checked={copyMode}
          onChange={handleCopyModeChange}
          checkedChildren="Copy Mode"
          unCheckedChildren="Copy Mode"
        />
      </div>
    </div>
  );
}
