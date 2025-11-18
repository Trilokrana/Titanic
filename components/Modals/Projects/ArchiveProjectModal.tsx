import { ProjectColorfulIcon, XIcon } from "@/components/Icons";
import Axios from "@/utils/axios";
import { message } from "antd";
import { ModalProps } from "flowbite-react";
import useTranslation from "next-translate/useTranslation";
import { useSearchParams } from "next/navigation";
import Router from "next/router";
import { useEffect, useState } from "react";
import FormButton from "../../Customized/FormButton";
import DrawerModal from "../Others/DrawerModal";

interface ArchiveProjectModalProps extends ModalProps {}

export default function ArchiveProjectModal({
  ...props
}: ArchiveProjectModalProps) {
  const { t } = useTranslation("global");
  const { get } = useSearchParams();

  const [loading, setLoading] = useState(false);

  const archiveProduct = async () => {
    let { error } = await (
      await Axios.post("/api/v2/projects/archive", {
        project: get("project"),
      })
    ).data;

    if (!!error) {
      console.log(error);
      return message.error(error.message);
    }

    Router.push("/projects");
    message.success(`${t("PROJECT_ARCHIVED")}`);
    setLoading(false);
    // @ts-ignore
    props?.onClose();
  };

  useEffect(() => {
    if (loading) {
      archiveProduct();
    }
  }, [loading]);

  return (
    <DrawerModal open={props.show} onClose={props.onClose}>
      <article className="py-8 px-10 bg-white rounded-md relative w-full max-w-[695px] pb-10 flex flex-col overflow-y-auto h-full">
        <header className="flex items-center">
          <ProjectColorfulIcon className="h-[40px] w-[40px]" />

          <div className="flex-1 ml-5 font-semibold text-content">
            <div className="text-20 leading-[30px]">{t("Archive project")}</div>
          </div>

          <button
            onClick={props.onClose}
            className="h-[32px] w-[32px] rounded-md flex justify-center items-center text-content text-16 font-medium bg-secondary hover:opacity-70"
          >
            <XIcon className="h-[16px] w-[16px] text-primary" />
          </button>
        </header>

        <hr className="h-[1px] mt-6 border-secondary" />

        <div className="text-[15px] leading-20 mt-5 text-gray-700 font-normal">
          {t("Really archive project", { p: get("project") })}
        </div>

        <hr className="h-[1px] mt-5 mb-10 border-secondary" />

        <div className="w-full grid grid-cols-2 gap-3">
          <button
            type="button"
            // disabled={isSubmitting}
            onClick={props.onClose}
            className="text-[15px] w-full min-h-[40px] h-[40px] flex-1 bg-secondary text-[#667085] font-normal rounded-md hover:opacity-70"
          >
            {t("Cancel")}
          </button>

          <FormButton
            type="submit"
            className="text-[15px] w-full min-h-[40px] h-[40px] flex-1 bg-[#B42318] font-semibold rounded-md text-white hover:opacity-70"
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
