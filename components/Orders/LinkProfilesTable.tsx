import { ExportIcon2, TrashIcon } from "@/components/Icons";
import { ILinkProfile } from "@/types/project";
import { useTranslations } from "next-intl";
import { useEffect, useMemo, useState } from "react";
import { TrashButton } from "../Others/CustomHovers";
import { Table } from "@/components/Customized/Table";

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
  const [page, setPage] = useState(1);

  const pageCount = useMemo(
    () => Math.max(1, Math.ceil((profiles?.length ?? 0) / PAGE_SIZE)),
    [profiles?.length]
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
  const hasPrev = page > 1;
  const hasNext = page < pageCount;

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
      />
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 px-[15px] py-3 text-14 text-content">
        <span className="text-gray-600">
          {profiles.length === 0
            ? t("No records")
            : t("Showing_range", {
              from: start + 1,
              to: Math.min(start + PAGE_SIZE, profiles.length),
              total: profiles.length,
            })}
        </span>
        <div className="flex items-center gap-2">
          <button
            className="px-3 py-2 border rounded disabled:opacity-50"
            disabled={!hasPrev}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            {t("Prev")}
          </button>
          <span className="px-2">{t("Page_of", { page, pageCount })}</span>
          <button
            className="px-3 py-2 border rounded disabled:opacity-50"
            disabled={!hasNext}
            onClick={() => setPage((p) => Math.min(pageCount, p + 1))}
          >
            {t("Next")}
          </button>
        </div>
      </div>
    </div>
  );
}