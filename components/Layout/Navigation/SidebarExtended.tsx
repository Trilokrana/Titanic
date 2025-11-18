import LanguageModal from "@/components/Modals/Customer/LanguageModal"
import { useShared } from "@/context/SharedContext"
import clsx from "clsx"
import useTranslation from "next-translate/useTranslation"
import Link from "next/link"
import { useRouter } from "@/i18n/routing"
import { useState } from "react"
import { useDetectClickOutside } from "react-detect-click-outside"

const SidebarExtended = ({ collapsed }: { collapsed: boolean }) => {
  const { t, lang } = useTranslation("global")
  const [showLanguageModal, setshowLanguageModal] = useState(false)
  const router = useRouter()
  const excludedRoutes = ["/balance", "/billing", "/settings", "/support", "/notifications"]
  const {
    extendedSidebar,
    setExtendedSidebar,
    darkMode,
    setAppFeedbackModelOpen,
    setDomainRequestModelOpen,
    setBecomePublisherModelOpen,
    setFeatureRequestModelOpen
  } = useShared()

  const sidebarRef = useDetectClickOutside({
    onTriggered: () => {
      if (!!extendedSidebar && !excludedRoutes.includes(router.pathname)) {
        setExtendedSidebar(null)
      }
    }
  })

  const isActive = (path: string) => {
    return router.pathname.startsWith(path)
  }

  const toggleLanguageModal = () => {
    setshowLanguageModal(!showLanguageModal)
  }

  return (
    <div
      ref={sidebarRef}
      className={clsx(
        "bg-secondary border-outline-1 scrollbar-hidden fixed left-[74px] z-30 flex h-screen flex-col overflow-y-auto transition-all duration-200",
        {
          "w-[0px]": !!!extendedSidebar,
          "w-[256px] border-r": !!extendedSidebar
        }
      )}>
      <div
        className={clsx(
          "border-outline-1 flex min-h-[74px] items-center overflow-hidden border-b"
        )}>
        <div className="max-h-960:py-[12px] grid gap-[4px] overflow-hidden px-[16px] py-[24px]">
          <span className={clsx("text-content text-sm font-semibold", {})}>{t("Settings")}</span>
        </div>
      </div>
      {}
      <div className="flex flex-1 flex-col">
        {extendedSidebar === "settings" && (
          <div className="border-outline-1 space-y-[24px] border-b p-[24px]">
            <div className="text-sm font-semibold text-[#47546780]">Account</div>
            <div className="grid space-y-[12px] text-sm font-medium">
              <Link href={"/settings"}>
                <div
                  className={clsx("whitespace-nowrap text-[#515D6A]", {
                    "font-bold": isActive("/settings")
                  })}>
                  {t("Personal information")}
                </div>
              </Link>
              <Link href={"/billing"}>
                <div
                  className={clsx("whitespace-nowrap text-[#515D6A]", {
                    "font-bold": isActive("/billing")
                  })}>
                  {t("Billing")}
                </div>
              </Link>
              <Link href={"/balance"}>
                <div
                  className={clsx("whitespace-nowrap text-[#515D6A]", {
                    "font-bold": isActive("/balance")
                  })}>
                  {t("Balance")}
                </div>
              </Link>
              <div className="cursor-pointer whitespace-nowrap" onClick={toggleLanguageModal}>
                {t("Language")}
              </div>
              <Link href={"/notifications"}>
                <div
                  className={clsx("whitespace-nowrap text-[#515D6A]", {
                    "font-bold": isActive("/notifications")
                  })}>
                  {t("Notifications")}
                </div>
              </Link>
            </div>
          </div>
        )}
        {extendedSidebar === "support" && (
          <div className="border-outline-1 space-y-[24px] border-b p-[24px]">
            <div className="text-sm font-semibold text-[#47546780]">Support</div>
            <div className="grid space-y-[12px] text-sm font-medium">
              <Link href={"/support"}>
                <div
                  className={clsx("whitespace-nowrap text-[#515D6A]", {
                    "font-bold": isActive("/support")
                  })}>
                  {t("FAQs")}
                </div>
              </Link>

              <div
                className={clsx("cursor-pointer whitespace-nowrap", {})}
                onClick={() => setAppFeedbackModelOpen(true)}>
                {t("App Feedback")}
              </div>

              <div
                className="cursor-pointer whitespace-nowrap"
                onClick={() => setDomainRequestModelOpen(true)}>
                {t("Request a Domain")}
              </div>
              <div
                className="cursor-pointer whitespace-nowrap"
                onClick={() => setFeatureRequestModelOpen(true)}>
                {t("Request a Feature")}
              </div>
            </div>
          </div>
        )}
      </div>

      <LanguageModal show={showLanguageModal} onClose={toggleLanguageModal} />
    </div>
  )
}

export default SidebarExtended
