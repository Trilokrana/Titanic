import AppFeedbackModal from "@/components/Modals/Others/AppFeedbackModal";
import BecomePublisherModal from "@/components/Modals/Others/BecomePublisherModal";
import DomainRequestModal from "@/components/Modals/Others/DomainRequestModal";
import FeatureRequestModal from "@/components/Modals/Others/FeatureRequestModal";
import { useShared } from "@/context/SharedContext";
import Axios from "@/utils/axios";
import { Alert } from "antd";
import { cn } from "@/utils/cn";
import { useLocale, useTranslations } from "next-intl";
import { usePathname } from "@/i18n/routing";
import { useSearchParams } from "next/navigation";
import { useRouter } from "@/i18n/routing";
import React, { useEffect, useState } from "react";
import styled from "styled-components";
import ChooseIndustryModal from "../../Modals/Customer/ChooseIndustryModal";
import OrderConfirmedModal from "../../Modals/OrderFlow/OrderConfirmedModal";
import LayoutFooter from "../Navigation/LayoutFooter";
import Navbar from "../Navigation/Navbar";
import Sidebar from "../Navigation/Sidebar";
import { useTheme } from "@/components/theme-provider";
import { useMessage } from "@/hooks/useMessage";

declare global {
  interface Window {
    Intercom?: (command: string, options?: any) => void;
    intercomSettings?: Record<string, unknown>;
  }
}

const NewPageLayoutWrapper = styled.div`
  display: flex;
  align-items: center;
  height: calc(100vh - 45px);
  overflow: hidden;
  width: 100vw;
`;

const NewPageLayoutBox = styled.div`
  width: 100%;
  padding: 81px 40px 25px;
  display: flex;
  justify-content: center;
  transition: all 0.5s ease-in-out;
  /* min-height: 100vh; */

  -ms-overflow-style: none; /* IE and Edge */
  scrollbar-width: none; /* Firefox */
  &::-webkit-scrollbar {
    display: none;
  }
`;

interface NewPageLayoutProps extends React.HTMLAttributes<HTMLDivElement> {
  hideMenu?: boolean;
}

export default function NewPageLayout({
  hideMenu,
  ...props
}: NewPageLayoutProps) {
  const t = useTranslations("Dashboard");
  const lang = useLocale();
  const message = useMessage();

  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const query = Object.fromEntries(searchParams.entries());

  const {
    customer,
    refreshCustomer,
    extendedSidebar,
    appFeedbackModelOpen,
    setAppFeedbackModelOpen,
    featureRequestModelOpen,
    setFeatureRequestModelOpen,
    domainRequestModelOpen,
    setDomainRequestModelOpen,
    becomePublisherModelOpen,
    setBecomePublisherModelOpen,
  } = useShared();
  const { darkMode } = useTheme();

  const { refreshCart } = useShared();

  const [loading, setLoading] = useState(false);
  // modals
  const [orderConfirmedModalVisible, setOrderConfirmedModalVisible] =
    useState(false);
  const [savingOrder, setSavingOrder] = useState(false);
  const [enabledGlassmorphism, setEnabledGlassmorphism] = useState(false);

  const [superBanner, setSuperBanner] = useState(false);
  const [showFooter, setShowFooter] = useState(true);

  const handleOrderConfirmedClose = () => {
    setOrderConfirmedModalVisible(false);
  };

  const handleLayoutBoxScroll = (e: React.UIEvent<HTMLDivElement, UIEvent>) => {
    if (e.currentTarget.scrollTop > 60) {
      setEnabledGlassmorphism(true);
    } else {
      setEnabledGlassmorphism(false);
    }
  };

  const saveOrder = async () => {
    const {
      is_link_package,
      is_disavow,
      is_press_release,
      is_forenlink,
      is_premium_content,
      is_alternative_payment,
      newyear_bonus,
    } = query;

    let pd_id = customer?.PIPEDRIVE_ID;
    let apiUri;

    if (newyear_bonus) {
      setSavingOrder(false);
      return;
    }

    if (is_press_release) {
      apiUri = "/api/v2/press-release/create-order";
    } else if (is_disavow) {
      apiUri = "/api/v2/disavow/create-order";
    } else if (is_premium_content) {
      apiUri = "/api/v2/premium-content/create-subscription";
    } else if (is_alternative_payment) {
      apiUri = "/api/v2/orders/create-alternative-order";
    } else if (is_link_package || is_forenlink) {
      apiUri = "/api/order/create-package";
    } else {
      apiUri = "/api/v2/orders/create-orders";
    }

    await Axios.post(apiUri, {
      ...query,
      country: customer.COUNTRY,
      pd_id,
      lang,
    })
      .then((res) => {
        if (res.data?.status) {
          // @ts-ignore
          gtag("event", "purchase", res?.data?.event);
          refreshCart();
          refreshCustomer();
          setLoading(true);
          setTimeout(() => {
            setLoading(false);
          }, 100);
          message.success(`${t(res.data.message)}`);

          try {
            // Create span element
            const span = document.createElement("span");
            span.id = "stripe-session-amount-paid";
            span.textContent = res.data.event?.value;

            // Append to the head
            document.head.appendChild(span);
          } catch (error) {
            console.log(error);
          }
        } else {
          message.error(res.data.message);
        }
        setSavingOrder(false);
      })
      .catch(async (error) => {
        const errorMessage =
          error.response?.data?.message ||
          error.message ||
          "SOMETHING_WENT_WRONG";
        message.error(t(errorMessage));
      });
  };

  // Coupon copy
  //   const handleCopy = () => {
  //     navigator.clipboard
  //       .writeText("15JUNI")
  //       .then(() => {
  //         message.success(
  //           lang === "en"
  //             ? "Coupon copied to clipboard!"
  //             : "Gutscheincode kopiert!"
  //         );
  //       })
  //       .catch((err) => {
  //         console.error("Failed to copy code: ", err);
  //       });
  //   };

  useEffect(() => {
    // Extract the "payment" and "pid" query parameters from the router object
    const { payment, session_id } = query;
    if (!!!customer || !!!payment) return;

    // Use a switch statement to handle different payment statuses
    switch (payment) {
      // If payment is "cancel", fetch the selected product and replace the URL without the query parameters
      case "cancel":
        message.error(`${t("PAYMENT_CANCEL")}`);
        router.replace(pathname);
        Axios.post("/api/klaviyo/register-event", {
          eventName: "Checkout Cancelled",
        });
        break;
      // If payment is "success", show the order confirmation modal and replace the URL without the query parameters
      case "success":
        if (!!session_id) {
          setSavingOrder(true);
          setOrderConfirmedModalVisible(true);
        }
        let _pathname = pathname;
        if (query?.is_premium_content == "true") {
          _pathname += "#CONTENT_SUBSCRIPTIONS";
        }
        router.replace(_pathname);
        break;
      // For any other payment status, do nothing
      default:
        break;
    }
  }, [query, customer]);

  useEffect(() => {
    if (savingOrder && orderConfirmedModalVisible) {
      saveOrder();
    }
  }, [savingOrder, orderConfirmedModalVisible]);

  useEffect(() => {
    if (!customer?.FNAME) return;

    window.intercomSettings = {
      app_id: "n8b6b65l",
    };

    if (typeof window.Intercom === "function") {
      window.Intercom("boot", {
        app_id: "n8b6b65l",
        name: customer.FNAME + " " + customer.LNAME,
        email: customer.EMAIL,
        user_id: customer.ID,
      });
    }
  }, [customer]);

  useEffect(() => {
    setShowFooter(!pathname?.startsWith("/linkfinder-ai"));

    if (
      pathname?.startsWith("/linkfinder-ai") &&
      typeof window.Intercom === "function"
    ) {
      window.Intercom("update", {
        hide_default_launcher: true,
      });
    }
  }, [pathname]);

  return (
    <>
      {/* Coupon Banner */}
      {/* {moment()
        .tz("Europe/Berlin")
        .isBefore(moment.tz("2024-06-11 02:00", "Europe/Berlin")) ? (
        <div className="flex justify-center items-center px-16 py-3.5 text-base border-b border-gray-300 border-solid bg-[#162145] max-md:px-5">
          <div className="flex gap-3 max-md:flex-wrap">
            <div className="my-auto font-bold text-white max-md:max-w-full">
              <span className=" text-[#E1FF00]">
                {lang === "en"
                  ? "🚀 Only until 10th June 2024:"
                  : "🚀 Nur bis 10. Juni 2024:"}
              </span>{" "}
              <span>
                {lang === "en"
                  ? "15% discount on ALL PRODUCTS at the checkout with voucher"
                  : "15% auf ALLE PRODUKTE (an der Kasse einlösbar) mit dem Gutscheincode"}
              </span>
            </div>
            <div className="flex gap-2 justify-end py-1 pr-1 pl-2.5 font-bold tracking-widest text-[#E1FF00] whitespace-nowrap rounded-md bg-[#FFFFFF26]">
              <div className="my-auto">15JUNI</div>
              <div
                className="bg-[#FFFFFF1A] hover:bg-[#FFFFFF2A] w-[27px] h-[27px] rounded-md flex items-center justify-center cursor-pointer"
                onClick={handleCopy}
              >
                <CopyIcon className="h-4 w-4 stroke-white" />
              </div>
            </div>
          </div>
        </div>
      ) : (
        <></>
      )} */}

      <NewPageLayoutWrapper
        style={{ height: superBanner ? "calc(100vh-45px)" : "100vh" }}
      >
        <ChooseIndustryModal />
        <OrderConfirmedModal
          savingOrder={savingOrder}
          // show={orderConfirmedModalVisible}
          // onClose={handleOrderConfirmedClose}
        />
        <AppFeedbackModal
          open={appFeedbackModelOpen}
          onCancel={() => setAppFeedbackModelOpen(false)}
        />
        <FeatureRequestModal
          open={featureRequestModelOpen}
          onCancel={() => setFeatureRequestModelOpen(false)}
        />
        <DomainRequestModal
          open={domainRequestModelOpen}
          onCancel={() => setDomainRequestModelOpen(false)}
        />
        <BecomePublisherModal
          open={becomePublisherModelOpen}
          onCancel={() => setBecomePublisherModelOpen(false)}
        />

        <div className="flex w-full">
          <Sidebar />
          <div
            className={cn(
              "relative flex h-[inherit] flex-1 flex-col transition-all duration-200",
              {
                "ml-[74px]": !extendedSidebar,
                "ml-[330px]": extendedSidebar,
              }
            )}
          >
            <Navbar glassmorphism={enabledGlassmorphism} />

            <NewPageLayoutBox
              {...props}
              onScroll={handleLayoutBoxScroll}
              className="bg-secondary h-screen w-full overflow-x-hidden overflow-y-auto"
            >
              <div className="w-full max-w-[1380px]">
                {/* <Alert
                  message={t(
                    "Scheduled maintenance: Linkbroker APP will be temporarily unavailable from Friday 8:00 PM to Sunday 12:00 PM (CET)."
                  )}
                  type="warning"
                  showIcon
                  closable
                /> */}
                <div
                  className={cn("min-h-[calc(100vh-100px)] w-full pt-[25px]", {
                    // "!pt-0": darkMode,
                  })}
                >
                  {!loading ? props.children : <></>}
                </div>
                {showFooter ? <LayoutFooter /> : <></>}
              </div>
            </NewPageLayoutBox>
          </div>
        </div>
      </NewPageLayoutWrapper>
    </>
  );
}
