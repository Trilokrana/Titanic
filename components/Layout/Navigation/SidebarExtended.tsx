import LanguageModal from "@/components/Modals/Customer/LanguageModal";
import { useShared } from "@/context/SharedContext";
import clsx from "clsx";
import useTranslation from "next-translate/useTranslation";
import Link from "next/link";
import { useRouter } from "next/router";
import { useState } from "react";
import { useDetectClickOutside } from "react-detect-click-outside";

const SidebarExtended = ({ collapsed }: { collapsed: boolean }) => {
  const { t, lang } = useTranslation("global");
  const [showLanguageModal, setshowLanguageModal] = useState(false);
  const router = useRouter();
  const excludedRoutes = [
    "/balance",
    "/billing",
    "/settings",
    "/support",
    "/notifications",
  ];
  const {
    extendedSidebar,
    setExtendedSidebar,
    darkMode,
    setAppFeedbackModelOpen,
    setDomainRequestModelOpen,
    setBecomePublisherModelOpen,
    setFeatureRequestModelOpen,
  } = useShared();

  const sidebarRef = useDetectClickOutside({
    onTriggered: () => {
      if (!!extendedSidebar && !excludedRoutes.includes(router.pathname)) {
        setExtendedSidebar(null);
      }
    },
  });

  const isActive = (path: string) => {
    return router.pathname.startsWith(path);
  };

  const toggleLanguageModal = () => {
    setshowLanguageModal(!showLanguageModal);
  };

  return (
    <div
      ref={sidebarRef}
      className={clsx(
        "bg-secondary flex flex-col h-screen transition-all duration-200 z-30 fixed left-[74px] border-outline-1 overflow-y-auto scrollbar-hidden",
        {
          "w-[0px]": !!!extendedSidebar,
          "w-[256px] border-r": !!extendedSidebar,
        }
      )}
    >
      <div
        className={clsx(
          "border-b border-outline-1 min-h-[74px] flex items-center overflow-hidden"
        )}
      >
        <div className="grid gap-[4px] px-[16px] py-[24px] max-h-960:py-[12px] overflow-hidden">
          <span className={clsx(" font-semibold text-sm text-content", {})}>
            {t("Settings")}
          </span>
        </div>
      </div>
      {}
      <div className="flex flex-col flex-1">
        {extendedSidebar === "settings" && (
          <div className="p-[24px] space-y-[24px] border-b border-outline-1">
            <div className="text-[#47546780] text-sm font-semibold">
              Account
            </div>
            <div className="grid space-y-[12px] text-sm font-medium">
              <Link href={"/settings"}>
                <div
                  className={clsx("whitespace-nowrap text-[#515D6A]", {
                    "font-bold": isActive("/settings"),
                  })}
                >
                  {t("Personal information")}
                </div>
              </Link>
              <Link href={"/billing"}>
                <div
                  className={clsx("whitespace-nowrap text-[#515D6A]", {
                    "font-bold": isActive("/billing"),
                  })}
                >
                  {t("Billing")}
                </div>
              </Link>
              <Link href={"/balance"}>
                <div
                  className={clsx("whitespace-nowrap text-[#515D6A]", {
                    "font-bold": isActive("/balance"),
                  })}
                >
                  {t("Balance")}
                </div>
              </Link>
              <div
                className="whitespace-nowrap cursor-pointer"
                onClick={toggleLanguageModal}
              >
                {t("Language")}
              </div>
              <Link href={"/notifications"}>
                <div
                  className={clsx("whitespace-nowrap text-[#515D6A]", {
                    "font-bold": isActive("/notifications"),
                  })}
                >
                  {t("Notifications")}
                </div>
              </Link>
            </div>
          </div>
        )}
        {extendedSidebar === "support" && (
          <div className="p-[24px] space-y-[24px] border-b border-outline-1">
            <div className="text-[#47546780] text-sm font-semibold">
              Support
            </div>
            <div className="grid space-y-[12px] text-sm font-medium">
              <Link href={"/support"}>
                <div
                  className={clsx("whitespace-nowrap text-[#515D6A]", {
                    "font-bold": isActive("/support"),
                  })}
                >
                  {t("FAQs")}
                </div>
              </Link>

              <div
                className={clsx("whitespace-nowrap cursor-pointer", {})}
                onClick={() => setAppFeedbackModelOpen(true)}
              >
                {t("App Feedback")}
              </div>

              <div
                className="whitespace-nowrap cursor-pointer"
                onClick={() => setDomainRequestModelOpen(true)}
              >
                {t("Request a Domain")}
              </div>
              <div
                className="whitespace-nowrap cursor-pointer"
                onClick={() => setFeatureRequestModelOpen(true)}
              >
                {t("Request a Feature")}
              </div>
            </div>
          </div>
        )}
      </div>

      <LanguageModal show={showLanguageModal} onClose={toggleLanguageModal} />
    </div>
  );
};

export default SidebarExtended;
