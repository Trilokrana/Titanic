import { CartColorfulIcon, XIcon } from "@/components/Icons";
import { cn } from "@/utils/cn";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/routing";
import { SuccessIllutstration } from "../../Customized/Illustrations";
import DrawerModal from "../Others/DrawerModal";
import { Spin } from "antd";
import { LoadingOutlined } from "@ant-design/icons";
import { useEffect, useState } from "react";
import Axios from "@/utils/axios";
import Show from "@/components/Others/Show";
import clsx from "clsx";

interface ModalProps {
  show?: boolean;
  onClose?: () => void;
}

interface OrderConfirmedModalProps extends ModalProps {
  savingOrder: boolean;
  newyearBonus?: boolean;
}

type TOrder = {
  ID: string;
};

export default function OrderConfirmedModal({
  savingOrder,
  newyearBonus,
  ...props
}: OrderConfirmedModalProps) {
  const t = useTranslations("Dashboard");
  const router = useRouter();

  const [latestOrder, setLatestOrder] = useState<TOrder | null>(null);
  const [loading, setLoading] = useState(false);

  const handleClose = () => {
    if (!savingOrder) {
      props?.onClose?.();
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
    if (!savingOrder && props.show) {
      fetchLatestOrder();
    }
  }, [savingOrder, props.show]);

  return (
    <DrawerModal open={props.show} onClose={handleClose}>
      <article className="relative flex h-full w-full max-w-[695px] flex-col overflow-y-auto rounded-md bg-white px-10 py-8 pb-10">
        <header className="flex items-center">
          <button
            onClick={handleClose}
            className="text-content text-16 bg-secondary flex h-[32px] w-[32px] items-center justify-center rounded-md font-medium hover:opacity-70"
          >
            <XIcon className="h-[16px] w-[16px]" />
          </button>

          <div className="text-content ml-5 flex-1 font-semibold">
            <div className="text-20 leading-[30px]">{t("Order")}</div>
          </div>
          <CartColorfulIcon className="h-[40px] w-[40px]" />
        </header>

        {savingOrder || loading ? (
          <div className="flex h-[calc(100vh-100px)] flex-col items-center justify-center">
            <Spin indicator={<LoadingOutlined spin />} size="large" />
            <span className="text-16 mt-5">{t("Confirming payment")}</span>
            <span className="text-14 mt-1 text-gray-500">
              {t("Please do not close the window")}
            </span>
          </div>
        ) : newyearBonus ? (
          <div className="h-[calc(100vh-100px)] flex flex-col justify-center items-center">
            <div className="flex flex-col justify-center items-center">
              <SuccessIllutstration />
              <div className="text-primary text-20 font-semibold mt-5">
                {t("Your order was successful!")}
              </div>
              <div className="mt-3 text-gray-600 text-14 font-normal max-w-[480px] text-center">
                {t("NEW_YEAR_BONUS_ORDER_TEXT")}
              </div>
            </div>
            <div className="w-full mt-10 grid grid-cols-4 ">
              <div></div>
              <button
                onClick={props.onClose}
                className={clsx(
                  "col-span-2 text-[15px] w-full min-h-[40px] h-[40px] flex-1 bg-secondary text-[#10182880] font-normal rounded-md hover:opacity-70",
                  { "col-offset-1": true }
                )}
              >
                {t("Close")}
              </button>
            </div>
          </div>
        ) : (
          <div className="flex h-[calc(100vh-100px)] flex-col items-center justify-center">
            <div className="flex flex-col items-center justify-center">
              <SuccessIllutstration />
              <div className="text-primary text-20 mt-5 font-semibold">
                {t("Your order was successful!")}
              </div>
              <div className="text-14 mt-3 max-w-[480px] text-center font-normal text-gray-600">
                {t("We have sent you the invoice")}
              </div>
            </div>
            <div className="mt-10 grid w-full grid-cols-4 gap-3">
              <button
                onClick={props.onClose}
                className={cn(
                  "bg-secondary col-span-2 h-[40px] min-h-[40px] w-full flex-1 rounded-md text-[15px] font-normal text-[#10182880] hover:opacity-70",
                  { "col-offset-1": true }
                )}
              >
                {t("Close")}
              </button>

              <Show IF={!!latestOrder?.ID}>
                <button
                  onClick={() => {
                    props?.onClose?.();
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
                  className="col-span-2 h-[40px] min-h-[40px] w-full flex-1 rounded-md bg-[#4BC34B] text-[15px] font-semibold text-white! hover:opacity-70"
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
