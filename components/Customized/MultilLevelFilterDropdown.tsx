"use client";

import { ChevronDownIcon } from "@heroicons/react/24/outline"
import { Button, TreeSelect } from "antd"
import { useTranslations } from "next-intl"
import { BaseSelectRef } from "rc-select"
import React, { useEffect, useRef, useState } from "react"
import styled from "styled-components"

type IOption = {
  value: string
  label?: string
  children: Array<{
    value: string
    label?: string
  }>
}

interface MultilLevelFilterDropdownProps {
  label: string
  options: IOption[]
  selectedOptions: string[]
  onOptionsChange: (updatedOptions: string[]) => void
}

const CustomTreeSelect = styled(TreeSelect)`
  & .ant-select-selector {
    min-width: 170px;
    padding: 0 !important;
    border: 0 !important;
    background: transparent !important;
  }

  & .ant-select-selection-placeholder {
    left: 1.25rem !important;
    padding-top: 0.625rem;
    padding-bottom: 0.625rem;
    color: #475467 !important;
    font-weight: 400 !important;
  }

  & .ant-select-arrow {
    color: #475467 !important;
  }

  & .ant-select-selection-item {
    padding-left: 1.25rem !important;
    background: transparent !important;
  }

  & .ant-select-selection-item-content {
    overflow: visible;
  }
`

export default function MultilLevelFilterDropdown({
  label,
  options,
  selectedOptions,
  onOptionsChange
}: MultilLevelFilterDropdownProps) {
  const treeSelectRef = useRef<BaseSelectRef>(null)
  const t = useTranslations("Dashboard")
  const [search, setSearch] = useState("")
  const [optionsOriginal, setOptionsOriginal] = useState<IOption[]>([])
  const [dropdownOptions, setDropdownOptions] = useState<IOption[]>([])

  const onChange = (value: any) => {
    onOptionsChange(value)
  }

  const getOptions = () => {
    if (search.length) {
      return optionsOriginal.filter((opt) => opt.value.includes(search))
    }
    return optionsOriginal
  }

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => setSearch(e.target.value)

  useEffect(() => {
    setDropdownOptions([...getOptions()])
  }, [search])

  useEffect(() => {
    setDropdownOptions(options)
    setOptionsOriginal(options)
  }, [options])

  return (
    <>
      <Button className="text-14 relative flex h-[40px] items-center justify-between overflow-hidden rounded-[8px] bg-white px-[14px]">
        <div className="mr-[10px] flex items-center">
          {selectedOptions.length ? (
            <span className="text-10 bg-primary mr-2 -ml-1 flex h-4 w-4 items-center justify-center rounded-full font-semibold text-white">
              {selectedOptions.length}
            </span>
          ) : null}
          <span>{t(label)}</span>
        </div>

        <ChevronDownIcon className="text-content h-[16px] w-[16px] stroke-[2px]" />
        <CustomTreeSelect
          value={selectedOptions}
          onChange={onChange}
          maxTagCount={0}
          maxTagPlaceholder={() => (
            <div className="flex items-center">
              {selectedOptions.length ? (
                <span className="text-10 bg-primary mr-2 -ml-1 flex h-4 w-4 items-center justify-center rounded-full font-semibold text-white">
                  {selectedOptions.length}
                </span>
              ) : null}
              <span>{t(label)}</span>
            </div>
          )}
          className="text-14 bg-secondary absolute right-0 bottom-0 left-0 flex h-[40px] w-full items-center justify-between rounded-md border-0 pr-5 opacity-0"
          popupClassName="min-w-[240px]"
          placeholder={
            <div className="flex items-center">
              {selectedOptions.length ? (
                <span className="text-10 bg-primary mr-2 -ml-1 flex h-4 w-4 items-center justify-center rounded-full font-semibold text-white">
                  {selectedOptions}
                </span>
              ) : null}
              <span>{t(label)}</span>
            </div>
          }
          ref={treeSelectRef}
          showSearch={false}
          treeCheckable
          treeIcon={false}
          showCheckedStrategy="SHOW_PARENT"
          treeData={dropdownOptions.map((obj) => ({
            title: t(obj.label ?? ""),
            key: obj.value,
            value: obj.value,
            children: obj.children?.map((item) => ({
              title: t(item.label ?? ""),
              key: item.value,
              value: item.value
            }))
          }))}
        />
      </Button>
    </>
  )
}
