import { OrdersColorfulIcon, XIcon } from "@/components/Icons";
import { ILinkProfile } from "@/types/project";
import Axios from "@/utils/axios";
import { message } from "antd";
import { ModalProps } from "flowbite-react";
import useTranslation from "next-translate/useTranslation";
import { useSearchParams } from "next/navigation";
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
  const { t } = useTranslation("global");
  const { get } = useSearchParams();

  const [loading, setLoading] = useState(false);

  const clearProfile = async () => {
    let { error } = await (
      await Axios.post("/api/projects/delete-linkprofile", {
        ID: linkProfile.ID,
        PROJECT: get("project"),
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
    props?.onClose();
  };

  useEffect(() => {
    if (loading) {
      clearProfile();
    }
  }, [loading]);

  return (
    <DrawerModal open={props.show} onClose={props.onClose}>
      <article className="py-8 px-10 bg-white rounded-md relative w-full max-w-[695px] pb-10 flex flex-col overflow-y-auto h-full">
        <header className="flex items-center">
          <OrdersColorfulIcon className="h-[40px] w-[40px]" />

          <div className="flex-1 ml-5 font-semibold text-content">
            <div className="text-20 leading-[30px]">{t("Remove backlink")}</div>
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
          <span>
            {t("Do you want to remove this backlink from your link profile?")}
          </span>
          <br />
          <span className="text-[32px] mt-5 mb-1 block">
            {linkProfile.DOMAIN}
          </span>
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
            {t("Yes, remove backlink!")}
          </FormButton>
        </div>
      </article>
    </DrawerModal>
  );
}
