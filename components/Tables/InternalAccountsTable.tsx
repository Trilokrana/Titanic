import { TrashIcon } from "@/components/Icons";
import { IInternalUser } from "@/types/internal-accounts";
import { getPermissionTree } from "@/utils/functions";
import { SafetyCertificateTwoTone } from "@ant-design/icons";
import { Popover, Tooltip, Tree } from "antd";
import { Table } from "flowbite-react";
import moment from "moment";
import useTranslation from "next-translate/useTranslation";
import {
  HeadCell,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
} from "../Customized/Table";
import { Cog6ToothIcon } from "@heroicons/react/24/outline";

let TransactionColumns = [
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
  const { lang } = useTranslation("global");

  return (
    <div className="px-[15px] overflow-y-hidden overflow-x-auto">
      <Table>
        <TableHead>
          {TransactionColumns.map((col) => (
            <HeadCell
              key={col.key}
              className="bg-transparent normal-case h-[44px!important] text-[12px!important] font-[500!important]"
              style={{ fontSize: 14 }}
            >
              <button className="h-[44px] flex items-center text-[12px!important] font-[500!important]">
                {col.name}
              </button>{" "}
            </HeadCell>
          ))}
        </TableHead>
        <TableBody>
          {data.map((item, index) => (
            <TableRow key={index} className="whitespace-nowrap">
              <TableCell>#{item.ID}</TableCell>
              <TableCell>
                {moment(item.CREATED_AT).format("DD.MM.YYYY")}
              </TableCell>
              <TableCell>{item.EMAIL}</TableCell>
              <TableCell>{item.FNAME + " " + item.LNAME}</TableCell>
              <TableCell>
                {item.TYPE ? item.TYPE.split("_").join(" ") : "-"}
              </TableCell>
              <TableCell>{item.STATUS ?? "-"}</TableCell>
              <TableCell>{item.CREATED_BY ?? "-"}</TableCell>
              <TableCell>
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
              </TableCell>
              <TableCell>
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
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
