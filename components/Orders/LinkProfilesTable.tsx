import { ExportIcon2, TrashIcon } from "@/components/Icons";
import { ILinkProfile } from "@/types/project";
import { useTranslations } from "next-intl";
import { useEffect, useMemo, useState } from "react";
import { TrashButton } from "../Others/CustomHovers";
import { Table } from "@/components/Customized/Table";
import Pagination from "../Customized/Pagination";

interface LinkProfilesTableProps {
  profiles: ILinkProfile[];
  onDelete: (p: ILinkProfile) => void;
}

export default function LinkProfilesTable({
  profiles,
  onDelete,
}: LinkProfilesTableProps) {
  const t = useTranslations("global");
  const PAGE_SIZE = 25;
  const totalProfiles = profiles?.length ?? 0;
  const [page, setPage] = useState(1);

  const pageCount = useMemo(
    () => Math.max(1, Math.ceil(totalProfiles / PAGE_SIZE)),
    [totalProfiles]
  );

  useEffect(() => {
    if (page > pageCount) {
      setPage(pageCount);
    }
  }, [page, pageCount]);

  const start = (page - 1) * PAGE_SIZE;
  const pageProfiles = useMemo(
    () => profiles.slice(start, start + PAGE_SIZE),
    [profiles, start]
  );

  // Define table columns for Ant Design Table
  const tableColumns = [
    {
      title: t("REFERRING DOMAINS"),
      key: "DOMAIN",
      width: "100%",
      render: (_: any, profile: ILinkProfile) => (
        <div className="whitespace-nowrap flex items-center text-gray-900 dark:text-white">
          <a
            target="_blank"
            href={"http://" + profile.DOMAIN}
            onClick={(e) => e.stopPropagation()}
            className="flex items-center"
            rel="noopener noreferrer"
          >
            <button className="hover-white btn mr-[20px] min-h-[38px] p-[10px] rounded-[8px] border border-outline-2 hover:bg-[#f5f8fa!important] flex justify-center items-center">
              <ExportIcon2 className="h-[20px] w-[20px]" />
            </button>
            <span className="max-w-[300px] whitespace-pre-wrap break-words">
              {profile.DOMAIN}
            </span>
          </a>
        </div>
      ),
    },
    {
      title: t("STATUS"),
      key: "STATUS",
      width: "50%",
      render: (_: any, profile: ILinkProfile) => (
        <TrashButton
          onClick={() => onDelete(profile)}
          className="h-[40px] w-[40px] min-w-[40px]"
          icon={<TrashIcon className="h-[22px] w-[22px]" />}
        />
      ),
    },
  ];

  return (
    <div className="w-full px-[15px]">
      <Table<ILinkProfile>
        columns={tableColumns}
        data={pageProfiles}
        rowKey={(record: any) => record.DOMAIN}
        loading={false}
        scrollX={true}
        pagination={false}
      />
      <div className="flex items-center justify-between px-7 py-6">
        <span>
          {totalProfiles < PAGE_SIZE ? totalProfiles : PAGE_SIZE} {t("of")}{" "}
          {totalProfiles}
        </span>
        <div className="flex items-center justify-end">
          <Pagination
            activePage={page}
            maxPages={pageCount}
            onPageChange={setPage}
          />
        </div>
      </div>
    </div>
  );
}