import { ILinkProfile } from "@/types/project";
import LinkProfilesTable from "../Orders/LinkProfilesTable";

interface LinkProfileViewProps {
  profiles: ILinkProfile[];
  onDelete: (p: ILinkProfile) => void;
}

export default function LinkProfilesView({
  profiles,
  onDelete,
}: LinkProfileViewProps) {
  return (
    <div>
      <div className="relative mt-[-15px]">
        <div className="absolute w-full z-[2] top-0">
          {/* <hr className="w-full absolute -top-[1px] border-gray-100" /> */}
          <hr className="w-full absolute top-[42px] border-gray-100" />
        </div>
      </div>
      <LinkProfilesTable profiles={profiles} onDelete={onDelete} />
    </div>
  );
}
