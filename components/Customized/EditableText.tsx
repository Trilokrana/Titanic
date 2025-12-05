"use client";

import { createAndOpenLink, formatNumber, truncate } from "@/utils/functions";
import { Form, Input, Popover, Rate, Select, Space } from "antd";
import { cn } from "@/utils/cn";
import {
  DetailedHTMLProps,
  InputHTMLAttributes,
  useEffect,
  useRef,
  useState,
} from "react";
import styled from "styled-components";
import {
  CheckFilledIcon,
  CopyIcon,
  ExclamationIcon,
  ExportIcon2,
  HyphenFilledIcon,
  XFilledIcon,
} from "../Icons";
import Button from "./Button";
import copy from "copy-to-clipboard";
import { MinusCircleOutlined, PlusOutlined } from "@ant-design/icons";

const CustomSelect = styled(Select)<{ $selectTextcolor?: string }>`
  & .ant-select-selection-item {
    color: ${(props) => props.$selectTextcolor} !important;
  }

  &.no-border .ant-select-selector {
    border: none !important;
  }
  &.no-padding .ant-select-selector {
    padding: 0 5px !important;
  }
`;

interface EditableTextProps
  extends DetailedHTMLProps<
    InputHTMLAttributes<HTMLInputElement>,
    HTMLInputElement
  > {
  value: any | any[];
  onUpdate: (value: any | any[]) => void;
  type?:
    | "text"
    | "textarea"
    | "boolean"
    | "custom_select"
    | "yes_no"
    | "star"
    | "text_array"
    | "multiselect";

  suffix?: any;
  htmlType?: any;
  displayValue?: any;
  truncateSize?: number;
  options?:
    | Array<{
        label: any;
        value: string;
        color?: string;
      }>
    | any[];
}

const EditableText = ({
  suffix,
  onUpdate,
  className,
  options,
  type = "text",
  htmlType = "text",
  truncateSize = 60,
  value: _value,
  displayValue,
  readOnly = false,
  ...props
}: EditableTextProps) => {
  const spanRef = useRef<HTMLSpanElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(_value);

  const startEditing = () => setEditing(true);
  const stopEditing = () => setEditing(false);

  const handleUpdate = (latestValue?: any) => {
    if (readOnly) return;

    let dataValue = latestValue !== undefined ? latestValue : value;

    if (type === "text" && dataValue === "") {
      dataValue = null;
    }

    onUpdate(dataValue);

    stopEditing();
  };

  useEffect(() => {
    if (
      spanRef.current &&
      inputRef.current &&
      type === "text" &&
      //    @ts-ignore
      value?.length
    ) {
      inputRef.current.style.width = `${spanRef.current.offsetWidth + 2}px`; // +2 px to prevent clipping
    }
  }, [value]);

  useEffect(() => {
    if (!loading) {
      setValue(_value);
      setLoading(true);
      setTimeout(() => {
        setLoading(false);
      }, 100);
    }
  }, [_value]);

  if (loading) {
    return <></>;
  }

  //   @ts-ignore
  if (
    (!value?.toString()?.length && !editing && type !== "yes_no") ||
    (Array.isArray(value) && !value.length && !editing)
  ) {
    return (
      <div
        onClick={() => {
          if (!readOnly) {
            startEditing();
          }
        }}
        className={cn({
          "flex justify-center": type === "custom_select",
        })}
      >
        <ExclamationIcon
          className="stroke-[#FDB022] h-[14px] w-[14px]"
          strokeOpacity="1"
        />
      </div>
    );
  }

  if (type === "star") {
    return (
      <Rate
        count={1}
        value={value + "" == "true" ? 1 : 0}
        onChange={(v) => {
          if (readOnly) return;
          setValue(v === 1 ? "true" : "false");
          handleUpdate(v === 1 ? "true" : "false");
        }}
      />
    );
  }

  if (type === "custom_select") {
    if ((!editing && !!displayValue) || readOnly) {
      return (
        <div className={className} onClick={() => setEditing(true)}>
          {displayValue}
        </div>
      );
    }

    return (
      // @ts-ignore
      <CustomSelect
        {...props}
        options={options}
        placeholder=" -"
        suffixIcon={null}
        value={value}
        rootClassName={cn(className, {
          "no-border": !editing,
        })}
        onChange={(v) => {
          setValue(v as any);
          setEditing(false);
          handleUpdate(v);
        }}
        onClick={startEditing}
        onFocus={startEditing}
        onBlur={stopEditing}
        dropdownStyle={{ minWidth: 100, fontSize: 12 }}
        $selectTextcolor={options?.find((o) => o.value === value)?.color ?? ""}
        open={readOnly ? false : undefined}
        variant={readOnly ? "borderless" : undefined}
      />
    );
  }

  if (type === "boolean") {
    return (
      <CustomSelect
        options={[
          {
            label: <CheckFilledIcon />,
            value: true,
          },
          { label: <XFilledIcon />, value: false },
          { label: <HyphenFilledIcon />, value: null },
        ]}
        suffixIcon={null}
        // @ts-ignore
        value={value !== "" ? value : null}
        rootClassName={cn(className, {
          "no-border": true,
        })}
        onChange={(v) => {
          if (readOnly) return;
          setValue(v as any);
          setEditing(false);
          handleUpdate(v);
        }}
        onClick={startEditing}
        onFocus={startEditing}
        onBlur={stopEditing}
        dropdownStyle={{ minWidth: 60, fontSize: 12 }}
        $selectTextcolor={options?.find((o) => o.value === value)?.color ?? ""}
        open={readOnly ? false : undefined}
        variant={readOnly ? "borderless" : undefined}
      />
    );
  }

  if (type === "yes_no") {
    return (
      <CustomSelect
        options={[
          {
            label: <CheckFilledIcon />,
            value: "YES",
          },
          { label: <XFilledIcon />, value: "NO" },
          { label: <HyphenFilledIcon />, value: null },
        ]}
        suffixIcon={null}
        // @ts-ignore
        value={value !== "" ? value : null}
        rootClassName={cn(className, {
          "no-border": true,
        })}
        onChange={(v) => {
          if (readOnly) return;
          setValue(v as any);
          setEditing(false);
          handleUpdate(v);
        }}
        onClick={startEditing}
        onFocus={startEditing}
        onBlur={stopEditing}
        dropdownStyle={{ minWidth: 60, fontSize: 12 }}
        $selectTextcolor={options?.find((o) => o.value === value)?.color ?? ""}
        open={readOnly ? false : undefined}
        variant={readOnly ? "borderless" : undefined}
      />
    );
  }

  if (type === "textarea") {
    const content = (
      <div className="w-[300px]">
        <Input.TextArea
          value={value}
          autoSize
          onChange={(e) => setValue(e.target.value)}
        />
        <div className="flex justify-end mt-3">
          <Button onClick={() => handleUpdate()} type="primary">
            Save
          </Button>
        </div>
      </div>
    );

    return (
      <Popover
        content={content}
        trigger="click"
        open={editing && !readOnly}
        onOpenChange={setEditing}
      >
        <div className={cn(className, "break-words")}>
          {truncate(value, truncateSize ?? 60)}
        </div>
      </Popover>
    );
  }

  if (type === "multiselect") {
    const content = (
      <div className="w-[300px]">
        <Select
          mode="multiple"
          value={value?.split(", ")}
          onChange={(v) => setValue(v?.join(", "))}
          className="w-full"
          options={options?.map((o) => ({ label: o, value: o }))}
        />
        <div className="flex justify-start mt-3">
          <Button onClick={() => handleUpdate()} type="primary">
            Save
          </Button>
        </div>
      </div>
    );

    return (
      <Popover
        content={content}
        trigger="click"
        open={editing && !readOnly}
        onOpenChange={setEditing}
      >
        <div className={cn(className)}>{truncate(value, 40)}</div>
      </Popover>
    );
  }

  if (type === "text_array") {
    let content = (
      <DynamicForm
        readOnly={readOnly}
        placeholder={props?.placeholder ?? ""}
        value={value}
        onFinish={(v) => {
          let arr = v.value
            ?.map((i: any) => i?.trim())
            .filter((i: any) => i?.length);

          setValue(arr);
          handleUpdate(arr);
        }}
      />
    );

    return (
      <div className="flex items-center gap-[5px]">
        <Popover
          content={content}
          trigger="click"
          open={editing}
          onOpenChange={setEditing}
        >
          <span className={className}>{value?.[0] ?? " -"}</span>
        </Popover>
        {value?.length > 1 && (
          <Popover
            overlayStyle={{ border: "none" }}
            placement="right"
            content={
              <div className="grid gap-y-1">
                {value?.map((v: any) => (
                  <div key={v} className="flex items-center gap-[6px]">
                    <span>{v}</span>
                    <CopyIcon
                      className="stroke-[0.5px] h-[12px] w-[12px] stroke-[#475467] hover:opacity-60"
                      onClick={() => copy(v)}
                    />
                    <ExportIcon2
                      className="stroke-[2px] h-[10px] w-[10px] stroke-[#475467] hover:opacity-60"
                      onClick={() => createAndOpenLink(v)}
                    />
                  </div>
                ))}
              </div>
            }
          >
            <span className="h-[16px] px-[6px] text-[8px] rounded-full bg-[#D9D9D9] flex items-center justify-center font-bold cursor-pointer">
              +{value.length - 1}
            </span>
          </Popover>
        )}
      </div>
    );
  }

  return (
    <>
      <div className="flex items-center gap-1">
        <input
          type={editing ? htmlType : "text"}
          ref={inputRef}
          readOnly={!editing || readOnly}
          onClick={() => {
            if (!readOnly) {
              setEditing(true);
            }
          }}
          className={cn("border-0 w-fit p-0 m-0 no-arrows", className)}
          onBlur={stopEditing}
          value={
            !editing && htmlType === "number"
              ? formatNumber(+value, "en")
              : value
          }
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              handleUpdate();
            }
          }}
          {...props}
        />
        {suffix && <span className={className}>{suffix}</span>}
      </div>

      <span
        ref={spanRef}
        style={{
          position: "absolute",
          visibility: "hidden",
          height: "auto",
          width: "auto",
          whiteSpace: "pre",
          fontSize: "14px", // Match input font styling
        }}
      >
        {value || " "} {/* Use a space to maintain minimum size when empty */}
      </span>
    </>
  );
};

export default EditableText;

const DynamicForm = ({
  value,
  placeholder,
  onFinish,
  readOnly,
}: {
  placeholder: string;
  value: any[];
  onFinish: (values: any) => void;
  readOnly?: boolean;
}) => (
  <Form
    name="dynamic_form_nest_item"
    onFinish={(values) => {
      if (readOnly) return;
      onFinish(values);
    }}
    style={{ width: 300, padding: "5px 10px" }}
    autoComplete="off"
  >
    <Form.List name="value" initialValue={value?.length ? value : [""]}>
      {(fields, { add, remove }) => (
        <>
          {fields.map(({ key, name, ...restField }) => (
            <div className="flex items-center gap-x-[10px] mb-[10px]">
              <Form.Item
                {...restField}
                className="mb-0 flex-1"
                name={[name]}
                rules={[{ required: true, message: "Missing value!" }]}
              >
                <Input
                  readOnly={readOnly}
                  placeholder={placeholder}
                  className="border-outline-1 rounded-md text-[14px] w-full"
                />
              </Form.Item>
              {!readOnly ? (
                <MinusCircleOutlined onClick={() => remove(name)} />
              ) : (
                <></>
              )}
            </div>
          ))}
          {!readOnly ? (
            <div className="mt-[20px] grid grid-cols-2 gap-[10px]">
              <Button
                type="dashed"
                onClick={() => add()}
                block
                // icon={<PlusOutlined />}
              >
                Add
              </Button>
              <Button type="primary" htmlType="submit">
                Save
              </Button>
            </div>
          ) : (
            <></>
          )}
        </>
      )}
    </Form.List>
  </Form>
);
