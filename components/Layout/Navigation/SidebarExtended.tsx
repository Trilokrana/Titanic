"use client";

import LanguageModal from "@/components/Modals/Customer/LanguageModal";
import { useShared } from "@/context/SharedContext";
import { cn } from "@/utils/cn";
import { useLocale, useTranslations } from "next-intl";
import { usePathname } from "@/i18n/routing";
import { Link } from "@/i18n/routing";
import { useState, useMemo } from "react";
import { useDetectClickOutside } from "react-detect-click-outside";
import { useTheme } from "@/components/theme-provider";
import { hasRolePermission } from "@/utils/functions";
import Show from "@/components/Others/Show";

const SidebarExtended = ({ collapsed }: { collapsed: boolean }) => {
  const t = useTranslations("Sidebar");

  const [showLanguageModal, setshowLanguageModal] = useState(false);
  const lang = useLocale();
  const pathname = usePathname();
  const normalizedPathname = useMemo(() => {
    if (!pathname) return "";
    return pathname.startsWith(`/${lang}`)
      ? pathname.slice(lang.length + 1)
      : pathname;
  }, [lang, pathname]);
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
    customer,
    setAppFeedbackModelOpen,
    setDomainRequestModelOpen,
    setBecomePublisherModelOpen,
    setFeatureRequestModelOpen,
  } = useShared();

  const { darkMode } = useTheme();

  const sidebarRef = useDetectClickOutside({
    onTriggered: () => {
      if (!!extendedSidebar && !excludedRoutes.includes(normalizedPathname)) {
        setExtendedSidebar(null);
      }
    },
  });

  const isActive = (path: string) => {
    return normalizedPathname.startsWith(path);
  };

  const toggleLanguageModal = () => {
    setshowLanguageModal(!showLanguageModal);
  };

  return (
    <div
      ref={sidebarRef}
      className={cn(
        "bg-secondary border-outline-1 scrollbar-hidden fixed left-[74px] z-30 flex h-screen flex-col overflow-y-auto transition-all duration-200",
        {
          "w-0": !!!extendedSidebar,
          "w-[256px] border-r": !!extendedSidebar,
        }
      )}
    >
      <div
        className={cn(
          "border-outline-1 flex min-h-[74px] items-center overflow-hidden border-b"
        )}
      >
        <div className="max-h-960:py-[12px] grid gap-[4px] overflow-hidden px-[16px] py-[24px]">
          <span className={cn("text-content text-sm font-semibold", {})}>
            {t("Settings")}
          </span>
        </div>
      </div>
      {}
      <div className="flex flex-1 flex-col">
        {extendedSidebar === "settings" && (
          <div className="border-outline-1 space-y-[24px] border-b p-[24px]">
            <div className="text-sm font-semibold text-[#47546780]">
              Account
            </div>
            <div className="grid space-y-[12px] text-sm font-medium">
              <Link href={"/settings"}>
                <div
                  className={cn("whitespace-nowrap text-[#515D6A]", {
                    "font-bold": isActive("/settings"),
                  })}
                >
                  {t("Personal information")}
                </div>
              </Link>
              <Link href={"/billing"}>
                <div
                  className={cn("whitespace-nowrap text-[#515D6A]", {
                    "font-bold": isActive("/billing"),
                  })}
                >
                  {t("Billing")}
                </div>
              </Link>
              <Show IF={hasRolePermission(customer, "ADMIN")}>
                <Link href={"/balance"}>
                  <div
                    className={cn("whitespace-nowrap text-[#515D6A]", {
                      "font-bold": isActive("/balance"),
                    })}
                  >
                    {t("Balance")}
                  </div>
                </Link>
              </Show>
              <div
                className="cursor-pointer whitespace-nowrap"
                onClick={toggleLanguageModal}
              >
                {t("Language")}
              </div>
              <Show IF={hasRolePermission(customer, "ADMIN")}>
                <Link href={"/notifications"}>
                  <div
                    className={cn("whitespace-nowrap text-[#515D6A]", {
                      "font-bold": isActive("/notifications"),
                    })}
                  >
                    {t("Notifications")}
                  </div>
                </Link>
              </Show>
            </div>
          </div>
        )}
        {extendedSidebar === "support" && (
          <div className="border-outline-1 space-y-[24px] border-b p-[24px]">
            <div className="text-sm font-semibold text-[#47546780]">
              Support
            </div>
            <div className="grid space-y-[12px] text-sm font-medium">
              <Link href={"/support"}>
                <div
                  className={cn("whitespace-nowrap text-[#515D6A]", {
                    "font-bold": isActive("/support"),
                  })}
                >
                  {t("FAQs")}
                </div>
              </Link>

              <div
                className={cn("cursor-pointer whitespace-nowrap", {})}
                onClick={() => setAppFeedbackModelOpen(true)}
              >
                {t("App Feedback")}
              </div>

              <div
                className="cursor-pointer whitespace-nowrap"
                onClick={() => setDomainRequestModelOpen(true)}
              >
                {t("Request a Domain")}
              </div>
              <div
                className="cursor-pointer whitespace-nowrap"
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
