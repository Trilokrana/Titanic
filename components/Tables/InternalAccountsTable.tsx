import { TrashIcon } from "@/components/Icons";
import { IInternalUser } from "@/types/internal-accounts";
import { getPermissionTree } from "@/utils/functions";
import { SafetyCertificateTwoTone } from "@ant-design/icons";
import { Popover, Tooltip, Tree } from "antd";
import moment from "moment";
import { Cog6ToothIcon } from "@heroicons/react/24/outline";
import Table from "@/components/Customized/Table";

const TransactionColumns = [
  {
    name: "ID",
    key: "ID",
  },
  {
    name: "Date",
    key: "Date",
  },
  {
    name: "Email",
    key: "Email",
  },
  {
    name: "Name",
    key: "Name",
  },
  {
    name: "Level",
    key: "Level",
  },
  {
    name: "Status",
    key: "Status",
  },
  {
    name: "Created By",
    key: "Created By",
  },
  {
    name: "Permissions",
    key: "Permissions",
  },
  {
    name: "",
    key: "Action",
  },
];

interface InternalAccountsTableProps {
  data: IInternalUser[];
  onDelete: (account: IInternalUser) => void;
  onUpdatePermissions: (account: IInternalUser) => void;
  onUpdateUser: (account: IInternalUser) => void;
}

export default function InternalAccountsTable({
  data,
  onDelete,
  onUpdatePermissions,
  onUpdateUser,
}: InternalAccountsTableProps) {
  // Create table columns
  const tableColumns = TransactionColumns.map((col) => {
    const column: any = {
      title: (
        <button className="h-[44px] flex items-center text-[12px!important] font-[500!important]">
          {col.name}
        </button>
      ),
      key: col.key,
      onHeaderCell: () => ({
        className: "bg-transparent normal-case h-[44px!important] text-[12px!important] font-[500!important]",
        style: { fontSize: 14 },
      }),
    };

    // Add render function based on column key
    column.render = (_: any, item: IInternalUser) => {
      switch (col.key) {
        case "ID":
          return <span>#{item.ID}</span>;
        
        case "Date":
          return (
            <span>
              {moment(item.CREATED_AT).format("DD.MM.YYYY")}
            </span>
          );
        
        case "Email":
          return <span>{item.EMAIL}</span>;
        
        case "Name":
          return <span>{item.FNAME + " " + item.LNAME}</span>;
        
        case "Level":
          return (
            <span>
              {item.TYPE ? item.TYPE.split("_").join(" ") : "-"}
            </span>
          );
        
        case "Status":
          return <span>{item.STATUS ?? "-"}</span>;
        
        case "Created By":
          return <span>{item.CREATED_BY ?? "-"}</span>;
        
        case "Permissions":
          return (
            <Popover
              placement="rightTop"
              title={
                <div className="font-semibold text-[15px] text-gray-700">
                  Permissions Overview
                </div>
              }
              content={
                item.PERMISSIONS && item.PERMISSIONS.length > 0 ? (
                  <div className="max-h-[400px] overflow-y-auto min-w-[260px]">
                    <Tree
                      showLine={{ showLeafIcon: false }}
                      defaultExpandAll
                      selectable={false}
                      treeData={getPermissionTree(item.PERMISSIONS)}
                    />
                  </div>
                ) : (
                  <div className="text-gray-500 italic">
                    No permissions assigned
                  </div>
                )
              }
              trigger="click"
            >
              <Tooltip title="View permissions">
                <SafetyCertificateTwoTone
                  twoToneColor="#1677ff"
                  className="cursor-pointer text-lg"
                />
              </Tooltip>
            </Popover>
          );
        
        case "Action":
          return (
            <div className="flex gap-2">
              <Tooltip title="Update Permissions">
                <button
                  onClick={() => onUpdatePermissions(item)}
                  className="w-[40px] h-[40px] text-16 rounded-lg font-semibold flex justify-center items-center bg-blue-50 text-blue-600"
                >
                  <SafetyCertificateTwoTone
                    twoToneColor="#1677ff"
                    className="h-[20px] w-[20px]"
                  />
                </button>
              </Tooltip>
              <Tooltip title="Update User">
                <button
                  onClick={() => onUpdateUser(item)}
                  className="w-[40px] h-[40px] text-16 rounded-lg font-semibold flex justify-center items-center bg-blue-50 text-content"
                >
                  <Cog6ToothIcon className="h-[20px] w-[20px]" />
                </button>
              </Tooltip>
              <Tooltip title="Delete Account">
                <button
                  onClick={() => onDelete(item)}
                  className="w-[40px] h-[40px] text-16 rounded-lg font-semibold flex justify-center items-center bg-red-50 text-red-600"
                >
                  <TrashIcon className="h-[20px] w-[20px]" />
                </button>
              </Tooltip>
            </div>
          );
        
        default:
          return <span>-</span>;
      }
    };

    return column;
  });

  return (
    <div className="px-[15px]">
      <Table<IInternalUser>
        columns={tableColumns}
        data={data}
        rowKey="ID"
        loading={false}
        scrollX={true}
      />
    </div>
  );
}