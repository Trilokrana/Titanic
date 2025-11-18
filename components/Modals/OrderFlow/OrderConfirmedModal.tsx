import { CartColorfulIcon, XIcon } from "@/components/Icons";
import clsx from "clsx";
import { ModalProps } from "flowbite-react";
import useTranslation from "next-translate/useTranslation";
import { useRouter } from "next/router";
import { SuccessIllutstration } from "../../Customized/Illustrations";
import DrawerModal from "../Others/DrawerModal";
import { Spin } from "antd";
import { LoadingOutlined } from "@ant-design/icons";
import { useEffect, useState } from "react";
import Axios from "@/utils/axios";
import Show from "@/components/Others/Show";
import parse from "html-react-parser";

interface OrderConfirmedModalProps extends ModalProps {
  savingOrder: boolean;
}

type TOrder = {
  ID: string;
};

export default function OrderConfirmedModal({
  savingOrder,
  ...props
}: OrderConfirmedModalProps) {
  const { t } = useTranslation("global");
  const router = useRouter();

  const [latestOrder, setLatestOrder] = useState<TOrder | null>(null);
  const [loading, setLoading] = useState(false);

  const handleClose = () => {
    if (!savingOrder) {
      // @ts-ignore
      props?.onClose();
    }
  };

  const fetchLatestOrder = async () => {
    try {
      setLoading(true);
      const res = await Axios.post(`/api/v2/orders/get-latest-order`);
      setLatestOrder(res.data?.data);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!savingOrder) {
      fetchLatestOrder();
    }
  }, [savingOrder]);

  return (
    <DrawerModal open={props.show} onClose={props.onClose}>
      <article className="py-8 px-10 bg-white rounded-md relative w-full max-w-[695px] pb-10 flex flex-col overflow-y-auto h-full">
        <header className="flex items-center">
          <button
            onClick={handleClose}
            className="h-[32px] w-[32px] rounded-md flex justify-center items-center text-content text-16 font-medium bg-secondary hover:opacity-70"
          >
            <XIcon className="h-[16px] w-[16px]" />
          </button>

          <div className="flex-1 ml-5 font-semibold text-content">
            <div className="text-20 leading-[30px]">{t("Order")}</div>
          </div>
          <CartColorfulIcon className="h-[40px] w-[40px]" />
        </header>

        {savingOrder || loading ? (
          <div className="h-[calc(100vh-100px)] flex flex-col justify-center items-center">
            <Spin indicator={<LoadingOutlined spin />} size="large" />
            <span className="mt-5 text-16">{t("Confirming payment")}</span>
            <span className="mt-1 text-14 text-gray-500">
              {t("Please do not close the window")}
            </span>
          </div>
        ) : (
          <div className="h-[calc(100vh-100px)] flex flex-col justify-center items-center">
            <div className="flex flex-col justify-center items-center">
              <SuccessIllutstration />
              <div className="text-primary text-20 font-semibold mt-5">
                {t("Your order was successful!")}
              </div>
              <div className="mt-3 text-gray-600 text-14 font-normal max-w-[480px] text-center">
                {t("We have sent you the invoice")}
              </div>
            </div>
            <div className="w-full mt-10 grid grid-cols-4 gap-3">
              <button
                onClick={props.onClose}
                className={clsx(
                  "col-span-2 text-[15px] w-full min-h-[40px] h-[40px] flex-1 bg-secondary text-[#10182880] font-normal rounded-md hover:opacity-70",
                  { "col-offset-1": true }
                )}
              >
                {t("Close")}
              </button>

              <Show IF={!!latestOrder?.ID}>
                <button
                  onClick={() => {
                    // @ts-ignore
                    props?.onClose();
                    router.push(
                      `/orders${
                        latestOrder?.ID?.startsWith("LBDO")
                          ? "/disavow"
                          : latestOrder?.ID?.startsWith("LBPO")
                          ? "/press-release"
                          : ""
                      }/${latestOrder?.ID}?customize=true`
                    );
                  }}
                  className="col-span-2 text-[15px] w-full min-h-[40px] h-[40px] flex-1 bg-[#4BC34B] font-semibold rounded-md text-white hover:opacity-70"
                >
                  {t("Customise order!")}
                </button>
              </Show>
            </div>
          </div>
        )}
      </article>
    </DrawerModal>
  );
}
