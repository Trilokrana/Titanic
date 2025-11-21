import { ExportIcon2, TrashIcon } from "@/components/Icons";
import { ILinkProfile } from "@/types/project";
import { Table } from "flowbite-react";
import { useTranslations,useLocale } from "next-intl";
import {
  HeadCell,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
} from "../Customized/Table";
import { TrashButton } from "../Others/CustomHovers";

interface LinkProfilesTableProps {
  profiles: ILinkProfile[];
  onDelete: (p: ILinkProfile) => void;
}

export default function LinkProfilesTable({
  profiles,
  onDelete,
}: LinkProfilesTableProps) {
  const { t } = useTranslation("global");

  const Columns = [
    {
      name: "REFERRING DOMAINS",
      key: "REFERRING DOMAINS",
      width: "100%",
    },
    {
      name: "",
      key: "STATUS",
      width: "50%",
    },
  ];

  return (
    <div className="w-full px-[15px] overflow-y-hidden overflow-x-auto">
      <Table>
        <colgroup>
          {Columns.map((col, index) => (
            <col key={index} style={{ width: col.width ?? "auto" }} />
          ))}
        </colgroup>

        <TableHead className="bg-white divide-y">
          {Columns.map((col, index) => (
            <HeadCell
              key={index}
              className={`rounded-none cursor-pointer ${
                false ? "bg-secondary" : "bg-white"
              }`}
            >
              <button className="flex items-center whitespace-nowrap">
                <span className={!!col.key ? "" : "sr-only"}>
                  {t(col.name)}
                </span>
              </button>
            </HeadCell>
          ))}
        </TableHead>

        <TableBody>
          {profiles.map((profile, index) => (
            <TableRow key={index}>
              <TableCell className="whitespace-nowrap flex items-center  text-gray-900 dark:text-white">
                <a
                  target="_blank"
                  href={"http://" + profile.DOMAIN}
                  onClick={(e) => e.stopPropagation()}
                  className="flex items-center"
                >
                  <button className="hover-white btn mr-[20px] min-h-[38px] p-[10px] rounded-[8px] border border-outline-2 hover:bg-[#f5f8fa!important] flex justify-center items-center">
                    <ExportIcon2 className="h-[20px] w-[20px]" />
                  </button>
                  <span className="max-w-[300px] whitespace-pre-wrap break-words">
                    {profile.DOMAIN}
                  </span>
                </a>
              </TableCell>

              <TableCell>
                <TrashButton
                  onClick={() => onDelete(profile)}
                  className="h-[40px] w-[40px] min-w-[40px]"
                  icon={<TrashIcon className="h-[22px] w-[22px]" />}
                />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
