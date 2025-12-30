import { ProjectColorfulIcon, XIcon } from "@/components/Icons";
import Axios from "@/utils/axios";
import { message } from "antd";
import { ModalProps } from "antd";;
import { useTranslations } from "next-intl";
import { useParams, useSearchParams } from "next/navigation";
import { useRouter } from "@/i18n/routing";
import { useEffect, useState } from "react";
import FormButton from "../../Customized/FormButton";
import DrawerModal from "../Others/DrawerModal";

interface ArchiveProjectModalProps extends ModalProps {}

export default function ArchiveProjectModal({
  ...props
}: ArchiveProjectModalProps) {
  const t = useTranslations("Dashboard");
  const searchParams = useSearchParams();
  const router = useRouter();
  const { project: projectId } = useParams();

  const [loading, setLoading] = useState(false);

  const archiveProduct = async () => {
    let { error } = await (
      await Axios.post("/api/v2/projects/archive", {
        project: projectId,
      })
    ).data;

    if (!!error) {
      console.log(error);
      return message.error(error.message);
    }

    router.push("/projects");
    message.success(`${t("PROJECT_ARCHIVED")}`);
    setLoading(false);
    // @ts-ignore
    props?.onCancel();
  };

  useEffect(() => {
    if (loading) {
      archiveProduct();
    }
  }, [loading]);

  return (
    <DrawerModal open={props.open} onClose={props.onCancel as any}>
      <article className="relative flex h-full w-full max-w-[695px] flex-col overflow-y-auto rounded-md bg-white px-10 py-8 pb-10">
        <header className="flex items-center">
          <ProjectColorfulIcon className="h-[40px] w-[40px]" />

          <div className="text-content ml-5 flex-1 font-semibold">
            <div className="text-20 leading-[30px]">{t("Archive project")}</div>
          </div>

          <button
            onClick={props.onCancel}
            className="text-content text-16 bg-secondary flex h-[32px] w-[32px] items-center justify-center rounded-md font-medium hover:opacity-70"
          >
            <XIcon className="text-primary h-[16px] w-[16px]" />
          </button>
        </header>

        <hr className="border-secondary mt-6 h-[1px]" />

        <div className="mt-5 text-[15px] leading-20 font-normal text-gray-700">
          {t("Really archive project", { p: projectId as string })}
        </div>

        <hr className="border-secondary mt-5 mb-10 h-[1px]" />

        <div className="grid w-full grid-cols-2 gap-3">
          <button
            type="button"
            // disabled={isSubmitting}
            onClick={props.onCancel}
            className="bg-secondary h-[40px] min-h-[40px] w-full flex-1 rounded-md text-[15px] font-normal text-[#667085] hover:opacity-70"
          >
            {t("Cancel")}
          </button>

          <FormButton
            type="submit"
            className="h-[40px] min-h-[40px] w-full flex-1 rounded-md bg-[#B42318] text-[15px] font-semibold !text-white hover:opacity-70"
            loading={loading}
            onClick={() => setLoading(true)}
          >
            {t("Archive project")}
          </FormButton>
        </div>
      </article>
    </DrawerModal>
  );
}
