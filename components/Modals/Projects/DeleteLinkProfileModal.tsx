import { OrdersColorfulIcon, XIcon } from "@/components/Icons";
import { ILinkProfile } from "@/types/project";
import Axios from "@/utils/axios";
import { message } from "antd";
import { ModalProps } from "antd";;
import { useTranslations } from "next-intl";
import { useParams, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import FormButton from "../../Customized/FormButton";
import DrawerModal from "../Others/DrawerModal";

interface DeleteLinkProfileModalProps extends ModalProps {
  linkProfile: ILinkProfile;
  onSuccess: () => void;
}

export default function DeleteLinkProfileModal({
  linkProfile,
  onSuccess,
  ...props
}: DeleteLinkProfileModalProps) {
  const t = useTranslations("Dashboard");
  const { get } = useSearchParams();
  const { project: projectId } = useParams();
  const [loading, setLoading] = useState(false);

  const clearProfile = async () => {
    let { error } = await (
      await Axios.post("/api/projects/delete-linkprofile", {
        ID: linkProfile.ID,
        PROJECT: projectId,
      })
    ).data;

    if (!!error) {
      console.log(error);
      return message.error(error.message);
    }

    message.success(`${t("LINK_PROFILE_DELETED")}`);
    setLoading(false);
    onSuccess();
    // @ts-ignore
    props?.onCancel();
  };

  useEffect(() => {
    if (loading) {
      clearProfile();
    }
  }, [loading]);

  return (
    <DrawerModal open={props.open} onClose={props.onCancel as any}>
      <article className="relative flex h-full w-full max-w-[695px] flex-col overflow-y-auto rounded-md bg-white px-10 py-8 pb-10">
        <header className="flex items-center">
          <OrdersColorfulIcon className="h-[40px] w-[40px]" />

          <div className="text-content ml-5 flex-1 font-semibold">
            <div className="text-20 leading-[30px]">{t("Remove backlink")}</div>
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
          <span>
            {t("Do you want to remove this backlink from your link profile?")}
          </span>
          <br />
          <span className="mt-5 mb-1 block text-[32px]">
            {linkProfile.DOMAIN}
          </span>
        </div>

        <hr className="border-secondary mt-5 mb-10 h-[1px]" />

        <div className="grid w-full grid-cols-2 gap-3">
          <button
            type="button"
            // disabled={isSubmitting}
            onClick={props.onCancel}
            className="bg-secondary h-[40px] min-h-[40px] w-full flex-1 rounded-md text-[15px] font-normal text-[#667085]! hover:opacity-70"
          >
            {t("Cancel")}
          </button>

          <FormButton
            type="submit"
            className="h-[40px] min-h-[40px] w-full flex-1 rounded-md bg-[#B42318] text-[15px] font-semibold text-white! hover:opacity-70"
            loading={loading}
            onClick={() => setLoading(true)}
          >
            {t("Yes, remove backlink!")}
          </FormButton>
        </div>
      </article>
    </DrawerModal>
  );
}
