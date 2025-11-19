import { ArrowTopRightOnSquareIcon } from "@heroicons/react/20/solid";
import { DocumentDuplicateIcon, XMarkIcon } from "@heroicons/react/24/outline";
import { Popover, Select, Table } from "antd";
import React, { useEffect, useRef, useState } from "react";
import { CheckMarkIcon, XCircledIcon } from "../Icons";
import Button from "../Customized/Button";
import Input from "../Customized/Input";
const { TextArea } = Input;

interface EditableFieldProps {
  children: React.ReactNode;
  currentValue: any;
  recordId: number;
  type?: string;
  selectOptions?: { value: any; label: string }[];
}

interface DataSourceItem {
  id: number;
  key: number;
  domain: string;
  country: string;
  completeData: number;
  cost: string;
  guarantee: string;
  discounts: string;
  labelling: boolean;
  linktype: boolean;
  notes: string;
  publisherEmail: string;
  publisherPhone: string;
  languageCode: string;
  ec: boolean;
  ecSaleMultiplicator: number;
  owner: boolean;
}

const EditableField: React.FC<EditableFieldProps> = ({
  children,
  currentValue,
  recordId,
  type = "text",
  selectOptions = [],
}) => {
  const [value, setValue] = useState(currentValue);
  const [displayEditable, setDisplayEditable] = useState(false);
  const wrapperRef = useRef(null);

  useEffect(() => {
    /**
     * Function to handle clicks outside the component
     */
    const handleClickOutside = (event: MouseEvent) => {
      if (
        wrapperRef?.current &&
        !(wrapperRef.current as Node).contains(event.target as Node)
      ) {
        setDisplayEditable(false);
      }
    };

    // Adding event listener when the component mounts
    document.addEventListener("mousedown", handleClickOutside);

    // Cleaning up the event listener when the component unmounts
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleUpdate = () => {
    console.log(value, recordId);
    setDisplayEditable(false);
  };

  const handleOpenChange = (newOpen: boolean) => {
    setDisplayEditable(newOpen);
  };

  if (type === "text") {
    return (
      <div ref={wrapperRef}>
        {displayEditable && (
          <Input
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => e.keyCode === 13 && handleUpdate()}
            className="w-[150px] !h-[32px]"
          />
        )}
        {!displayEditable && (
          <div onClick={() => setDisplayEditable(true)}>{children}</div>
        )}
      </div>
    );
  }
  if (type === "popup") {
    const content = (
      <div className="w-[300px]">
        <TextArea
          value={value}
          rows={4}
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
      <div>
        <Popover
          content={content}
          title=""
          trigger="click"
          open={displayEditable}
          onOpenChange={handleOpenChange}
        >
          {children}
        </Popover>
      </div>
    );
  }
  if (type === "select") {
    return (
      <div>
        {displayEditable && (
          <Select
            defaultValue={value}
            style={{
              width: 120,
            }}
            onChange={(val) => setValue(val)}
            onSelect={() => handleUpdate()}
            options={selectOptions}
          />
        )}

        {!displayEditable && (
          <div onClick={() => setDisplayEditable(true)}>{children}</div>
        )}
      </div>
    );
  }
};

const columns = [
  {
    title: "Domain",
    dataIndex: "domain",
    key: "domain",
    render: (val: string, record: DataSourceItem, index: number) => {
      return (
        <EditableField currentValue={val} recordId={record.id}>
          <div className="cursor-pointer">{val}</div>
        </EditableField>
      );
    },
  },
  {
    title: "",
    dataIndex: "country",
    key: "country",
  },
  {
    title: "Cost/Guarantee",
    render: (val: string, record: DataSourceItem, index: number) => {
      return (
        <>
          <EditableField currentValue={record.cost} recordId={record.id}>
            <div className="cursor-pointer font-medium">{record.cost}</div>
          </EditableField>
          <EditableField currentValue={record.guarantee} recordId={record.id}>
            <div className="cursor-pointer text-[11px]">{record.guarantee}</div>
          </EditableField>
        </>
      );
    },
  },
  {
    title: "Discounts",
    dataIndex: "discounts",
    key: "discounts",
    render: (val: string, record: DataSourceItem, index: number) => {
      return (
        <EditableField currentValue={val} recordId={record.id} type="popup">
          <div className="cursor-pointer line-clamp-2 text-[11px]">{val}</div>
        </EditableField>
      );
    },
  },
  {
    title: "Labelling",
    dataIndex: "labelling",
    key: "labelling",
    render: (val: string, record: DataSourceItem, index: number) => {
      const options = [
        {
          value: true,
          label: "Yes",
        },
        {
          value: false,
          label: "No",
        },
      ];
      return (
        <EditableField
          currentValue={val}
          recordId={record.id}
          type="select"
          selectOptions={options}
        >
          {val ? (
            <span className="text-[#369F17] cursor-pointer">No</span>
          ) : (
            <span className="text-[#B21E1E] cursor-pointer">Yes</span>
          )}
        </EditableField>
      );
    },
  },
  {
    title: "Linktype",
    dataIndex: "linktype",
    key: "linktype",
    render: (val: string, record: DataSourceItem, index: number) => {
      const options = [
        {
          value: true,
          label: "Yes",
        },
        {
          value: false,
          label: "No",
        },
      ];
      return (
        <EditableField
          currentValue={val}
          recordId={record.id}
          type="select"
          selectOptions={options}
        >
          {val ? (
            <span className="text-[#369F17] cursor-pointer">No</span>
          ) : (
            <span className="text-[#B21E1E] cursor-pointer">Yes</span>
          )}
        </EditableField>
      );
    },
  },
  {
    title: "Notes",
    dataIndex: "notes",
    key: "notes",
    render: (val: string, record: DataSourceItem, index: number) => {
      return (
        <EditableField currentValue={val} recordId={record.id} type="popup">
          <div className="cursor-pointer line-clamp-2 text-[11px]">{val}</div>
        </EditableField>
      );
    },
  },
  {
    title: "Publisher",
    dataIndex: "publisher",
    key: "publisher",
    render: (val: string, record: DataSourceItem, index: number) => {
      return (
        <>
          <div className="flex gap-2">
            <EditableField
              currentValue={record.publisherEmail}
              recordId={record.id}
            >
              <div className="cursor-pointer whitespace-nowrap">
                {record.publisherEmail}
              </div>
            </EditableField>
            <DocumentDuplicateIcon className="w-4" />
            <ArrowTopRightOnSquareIcon className="w-4" />
          </div>
          <div className="flex gap-2  text-[11px]">
            <EditableField
              currentValue={record.publisherPhone}
              recordId={record.id}
            >
              <div className="cursor-pointer whitespace-nowrap">
                {record.publisherPhone}
              </div>
            </EditableField>
            <DocumentDuplicateIcon className="w-4" />
            <ArrowTopRightOnSquareIcon className="w-4" />
          </div>
        </>
      );
    },
  },
  {
    title: "Language code",
    dataIndex: "languageCode",
    key: "languageCode",
    render: (val: string, record: DataSourceItem, index: number) => {
      return (
        <EditableField currentValue={val} recordId={record.id}>
          <div className="cursor-pointer">{val}</div>
        </EditableField>
      );
    },
  },
  {
    title: "Explicit content (e.c.)",
    dataIndex: "ec",
    key: "ec",
    render: (val: string, record: DataSourceItem, index: number) => {
      const options = [
        {
          value: true,
          label: "Yes",
        },
        {
          value: false,
          label: "No",
        },
      ];
      return (
        <EditableField
          currentValue={val}
          recordId={record.id}
          type="select"
          selectOptions={options}
        >
          {val ? (
            <XCircledIcon className="w-4 cursor-pointer stroke-red-600" />
          ) : (
            <CheckMarkIcon className="w-4 cursor-pointer" />
          )}
        </EditableField>
      );
    },
  },
  {
    title: "E.c. sale multiplicator",
    dataIndex: "ecSaleMultiplicator",
    key: "ecSaleMultiplicator",
    render: (val: string, record: DataSourceItem, index: number) => {
      return (
        <>
          <EditableField currentValue={val} recordId={record.id}>
            <div className="flex gap-2 justify-end">
              <span>x {val}</span>
            </div>
          </EditableField>
          <div className="flex gap-2 text-[11px] justify-end">
            <span>Price:</span>
            <span className="text-[#369F17] whitespace-nowrap">2.500,00 €</span>
          </div>
        </>
      );
    },
  },
  {
    title: "Owner",
    dataIndex: "owner",
    key: "owner",
    render: (val: string, record: DataSourceItem, index: number) => {
      const options = [
        {
          value: true,
          label: "Yes",
        },
        {
          value: false,
          label: "No",
        },
      ];
      return (
        <EditableField
          currentValue={val}
          recordId={record.id}
          type="select"
          selectOptions={options}
        >
          {val ? (
            <XCircledIcon className="w-4 cursor-pointer stroke-red-600" />
          ) : (
            <CheckMarkIcon className="w-4 cursor-pointer" />
          )}
        </EditableField>
      );
    },
  },
];

const dataSource = [
  {
    id: 1,
    key: 1,
    domain: "dewiki.de",
    country: "EN",
    completeData: 32,
    cost: "1.500,00",
    guarantee: "12 mo.",
    discounts: "Rabatte bei Buchung eines Pakets ab 4 Artikeln pro Monat",
    labelling: false,
    linktype: true,
    notes:
      "Preis für sensible Linkziele (z.B. Gaming, Krypto): 290,- (bei 12 Monat...",
    publisherEmail: "info@dewiki.de",
    publisherPhone: "49 0172 658 485 14",
    languageCode: "DE",
    ec: false,
    ecSaleMultiplicator: 1.5,
    owner: true,
  },
  {
    id: 2,
    key: 3,
    domain: "test.com",
    country: "EN",
    completeData: 32,
    cost: "1.500,00",
    guarantee: "12 mo.",
    discounts:
      "Lorem ipsum dolor, sit amet consectetur adipisicing elit. Minima ab voluptates sequi ipsa eveniet ducimus libero aliquid inventore quasi culpa temporibus aliquam asperiores eos, saepe architecto! Maxime temporibus rerum deserunt!",
    labelling: false,
    linktype: true,
    notes:
      "Preis für sensible Linkziele (z.B. Gaming, Krypto): 290,- (bei 12 Monat...",
    publisherEmail: "info@dewiki.de",
    publisherPhone: "49 0172 658 485 14",
    languageCode: "DE",
    ec: true,
    ecSaleMultiplicator: 1.5,
    owner: false,
  },
];

const AdminBatchOverviewTable = () => {
  return (
    <div className="px-[15px] overflow-y-hidden overflow-x-auto">
      <Table
        dataSource={dataSource}
        columns={columns}
        rowSelection={{
          type: "checkbox",
          onChange: (selectedRowKeys, selectedRows) => {},
        }}
        pagination={false}
      />
    </div>
  );
};

export default AdminBatchOverviewTable;
