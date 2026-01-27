import {
  ArrowLeftCircleIcon,
  CartIcon2,
  MoonIcon,
  QuestionmarkChatIcon,
  SunIcon,
  TrashIcon,
} from "@/components/Icons";
import { useShared } from "@/context/SharedContext";
import { ICartItem } from "@/types/cart";
import {
  addCurrency,
  containsAny,
  formatNumber,
  getCartProductName,
} from "@/utils/functions";
import { ArrowLeftIcon } from "@heroicons/react/24/outline";
import { Popover } from "antd";
import { cn } from "@/utils/cn";
import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname, useRouter } from "@/i18n/routing";
import { useSearchParams } from "next/navigation";
import React, { useEffect, useState } from "react";
import styled from "styled-components";
import Button from "../../Customized/Button";
import ActivitiesPopover from "../../Orders/ActivitiesPopover";
import { useTheme } from "@/components/theme-provider";
import { hasRolePermission } from "@/utils/functions";
import Show from "@/components/Others/Show";

interface NavButtonProps extends React.HTMLAttributes<HTMLAnchorElement> {
  active?: boolean;
}

export const NavButton = styled(Link)<NavButtonProps>`
  position: relative;
  overflow: hidden;
  background: #141b31;
  ${(props) =>
    props.active &&
    `
  background:#E1FF00;
  font-weight: 700;
  
  `}
`;

export const LogoutBtn = styled.button`
  & svg path {
    stroke: #fff !important;
    fill: #fff !important;
  }
  &:hover svg path {
    stroke: #475467 !important;
    fill: #475467 !important;
  }
`;

export const SettingsBtn = styled.button`
  & svg path {
    stroke: #fff !important;
  }
  &:hover svg path,
  &.active svg path {
    stroke: #475467 !important;
  }
`;

const NavbarWrapper = styled.div`
  transition: all 0.5s ease-in-out;

  &.glassmorphism {
    background: rgba(245, 248, 250, 0.94);
    backdrop-filter: blur(4px);
  }
`;

export default function Navbar({ glassmorphism = false }) {
  const router = useRouter();
  const pathname = usePathname();
  const { customer, activities } = useShared();
  const { themeKey, setThemeKey } = useTheme();
  const darkMode = themeKey === "dark";
  const t = useTranslations("NavBar");
  const lang = useLocale();
  const { cart, updateCart, setCartOpen, refreshCart } = useShared();
  const searchParams = useSearchParams();

  const [pageName, setPageName] = useState("");
  const [showBack, setShowBack] = useState(false);

  const handleBack = () => {
    let backPath = "";

    if (!!searchParams.get("backUrl")) {
      backPath = searchParams.get("backUrl") as string;
    } else {
      let pathnameParts = pathname?.split("/");
      pathnameParts.pop();
      if (containsAny(pathname, ["orders/press-release", "orders/disavow"])) {
        pathnameParts.pop();
      }
      backPath = pathnameParts.join("/");
    }

    router.push(backPath);
  };

  const handleRemoveItem = (item: ICartItem) => () => {
    updateCart("REMOVE", [{ ID: item.ID }]);
  };

  const toggleDarkMode = () => {
    setThemeKey(themeKey === "dark" ? "light" : "dark");
  };

  useEffect(() => {
    if (!!customer?.ID) {
      refreshCart();
    }
  }, [customer]);

  const cartPopoverContent = (
    <div className="min-w-[400px] py-[16px]">
      {cart?.ITEMS?.length ? (
        <>
          <div className="mb-[16px] flex items-center justify-between px-[16px]">
            <span className="text-content text-16 font-semibold">
              {t("Cart")}
            </span>
            <span className="text-content text-[11px]">
              {cart?.ITEMS_COUNT ? cart?.ITEMS_COUNT : 0} {t("Products")}
            </span>
          </div>

          <div className="mt-[24px] grid gap-[14px] px-[16px]">
            {cart.ITEMS.sort(
              // @ts-ignore
              (a, b) => new Date(b.CREATED_AT) - new Date(a.CREATED_AT)
            ).map((item) => (
              <div key={item.ID}>
                <div className="text-dark1">
                  <div
                    className={cn("text-14 flex justify-between leading-22", {
                      "pb-[10px]":
                        item.DISCOUNT_VALUE < 1 && item.EXTRAS_PRICE === 0,
                    })}
                  >
                    <span>{getCartProductName(item)}</span>
                    <div className="flex gap-3">
                      <span className="font-semibold">
                        {formatNumber(item.PRICE, lang, true)} €
                      </span>
                      <button onClick={handleRemoveItem(item)}>
                        <TrashIcon className="stroke-content h-[18px] w-[18px] min-w-[18px]" />
                      </button>
                    </div>
                  </div>
                </div>
                <div className="w-full border-t border-[#E9EBEF] dark:border-[#1d222e]"></div>
              </div>
            ))}
          </div>

          <div className="text-14 my-[16px] flex justify-between px-[16px] leading-22">
            <span>{t("Total (net):")}</span>
            <span className="text-20 font-semibold">
              {formatNumber(cart.TOTAL, lang, true)} €
            </span>
          </div>
          <div className="px-[16px]">
            <Link href="/cart">
              <Button
                size="large"
                $color="#369F17"
                block
                type="primary"
                className="mt-[20px] font-semibold"
              >
                {t("Go to Cart")}
              </Button>
            </Link>
          </div>
        </>
      ) : (
        <div className="flex h-[100px] items-center justify-center px-[16px]">
          <span className="text-14 text-content">
            {t("No products in your cart")}
          </span>
        </div>
      )}
    </div>
  );

  useEffect(() => {
    if (!pathname) return;

    const set = (name: string, back = false) => {
      setPageName(name);
      setShowBack(back);
    };
    console.log(pathname);
    // Specific named sections (localized)
    if (pathname === "/orders") return set(t("Orders"));
    if (pathname.startsWith("/orders/") && pathname !== "/orders")
      return set(t("Orders"), true);

    if (pathname === "/linkfinder-ai") return set(t("LinkfinderAI"));
    if (pathname.startsWith("/linkfinder-ai/") && pathname !== "/linkfinder-ai")
      return set(t("LinkfinderAI"), true);

    if (pathname === "/premium-content") return set(t("PremiumContent"));
    if (pathname === "/backlinks") return set(t("Backlinks"));
    if (pathname === "/link-packages") return set(t("LinkPackages"));
    if (pathname === "/forumlinks") return set(t("ForumLinks"));
    if (pathname === "/managed-linkbuilding")
      return set(t("ManagedLinkbuilding"));
    if (pathname === "/support") return set("FAQs");
    if (pathname === "/advertorial") return set(t("DigitalPR"));
    if (pathname === "/press-release") return set(t("PressRelease"));
    if (pathname === "/community-mentions") return set(t("CommunityMentions"));
    if (pathname === "/disavow") return set(t("Disavow"));
    if (pathname === "/projects") return set(t("Projects"));
    if (pathname === "/brand-mentions") return set(t("Brand Mentions"));

    // Generic fallback
    const last = pathname.slice(1).split("/").pop();
    if (!last) return;

    const isDynamic = last.startsWith("[") && last.endsWith("]");
    if (isDynamic) {
      setShowBack(true);
      setPageName(last.replace(/\[|\]/g, ""));
      return;
    }

    setShowBack(false);
    setPageName(last.charAt(0).toUpperCase() + last.slice(1));
  }, [pathname]);

  return (
    <NavbarWrapper
      className={cn(
        "text-content border-outline-1 absolute top-0 right-0 left-0 z-20 flex h-[74px] w-full items-center justify-center border-b bg-[#f0f4f8] px-[40px] dark:bg-[#0c111ded] dark:border-grey",
        {
          glassmorphism: glassmorphism && !darkMode,
        }
      )}
    >
      <div className="flex w-full max-w-[1380px] items-center justify-between">
        <div className="flex items-center gap-[45px]">
          {showBack ? (
            darkMode ? (
              <Button
                className="group text-16 !h-[40px] w-[110px] rounded-[8px] border-0 bg-[#151A2A] font-semibold text-[#CECFD2]"
                $iconRight={false}
                onClick={handleBack}
                icon={
                  <ArrowLeftIcon
                    className="h-[12px] w-[12px] stroke-[#CECFD2] stroke-[4px]
                   group-hover:stroke-[#3c89e8] dark:group-hover:stroke-brand"
                  />
                }
              >
                {t("back")}
              </Button>
            ) : (
              <Button
                type="text"
                onClick={handleBack}
                className="bg-secondary !border-outline-2 flex h-[42px] items-center gap-[14px] px-[14px] hover:bg-[#fff!important]"
              >
                <ArrowLeftCircleIcon className="h-[24px] w-[24px] stroke-[#475467] stroke-[4px]" />
                <span className="text-14 font-semibold text-[#475467]">
                  {t("back")}
                </span>
              </Button>
            )
          ) : (
            <div className="text-20 font-semibold">{pageName}</div>
          )}
        </div>

        <div className="flex items-center gap-[20px]">
          {/*Currently dark mode is enabled for this route only*/}
          {pathname.startsWith("/linkfinder-ai") && (
            <Button
              onClick={toggleDarkMode}
              className="!bg-transparent flex !h-[40px] w-[40px] justify-center items-center border !border-outline-2 !shadow-none hover:!border-white hover:!bg-white dark:hover:!bg-[#1E2844]"
            >
              {darkMode ? (
                <SunIcon className="stroke-content !h-[22px] w-[22px] min-w-[22px]" />
              ) : (
                <MoonIcon className="stroke-content !h-[22px] w-[22px] min-w-[22px]" />
              )}
            </Button>
          )}

          <Show IF={hasRolePermission(customer, "ADMIN")}>
            <Link href="/balance" className="flex flex-col text-right">
              <span className="transition-common dark:text-content text-[11px] text-[#515D6A]">
                {t("Balance")}
              </span>
              <span className="text-14 font-bold text-content">
                {addCurrency(
                  formatNumber(customer?.BALANCE ?? 0, lang, true),
                  lang
                )}
              </span>
            </Link>
          </Show>

          {/* <div className="transition-common h-[33px] w-[1px] bg-outline-1"></div> */}
          <Show IF={hasRolePermission(customer, "ADMIN")}>
            <ActivitiesPopover />
          </Show>

          {lang === "de" && (
            <Link href="/learninghub">
              <Button
                icon={
                  <QuestionmarkChatIcon className="stroke-content h-[22px] w-[22px] min-w-[22px] stroke-[1.5px]" />
                }
                className="!bg-transparent !border-outline-2 flex h-[40px] w-[40px] justify-center items-center border !shadow-none hover:!border-white hover:!bg-white dark:hover:!bg-[#1E2844]"
              ></Button>
            </Link>
          )}

          <Show IF={hasRolePermission(customer, "ADMIN")}>
            <Popover
              placement="bottomRight"
              className="relative"
              content={cartPopoverContent}
            >
              <Link href="/cart">
                <Button
                  icon={
                    <CartIcon2 className="h-[22px] min-w-[22px] w-[22px] stroke-content" />
                  }
                  className="bg-transparent shadow-none h-[40px] w-[40px] flex justify-center items-center border !border-outline-2 hover:!border-white hover:!bg-white dark:hover:!bg-[#1E2844]"
                ></Button>
              </Link>
              {cart.ITEMS?.length ? (
                <span
                  className={cn(
                    "text-10 absolute -top-[6px] -right-[6px] flex h-[16px] items-center justify-center rounded-full bg-[#369F17] font-extrabold text-white",
                    {
                      "w-[16px]": cart.ITEMS?.length <= 9,
                      "min-w-[16px] px-[4px]": cart.ITEMS?.length > 9,
                    }
                  )}
                >
                  {cart.ITEMS?.length > 9 ? "9+" : cart.ITEMS?.length}
                </span>
              ) : null}
            </Popover>
          </Show>

          {/* <Link href="/sign-out">
            <Button className="h-[40px] w-[40px] flex justify-between !border-outline-2 hover:bg-white dark:border-0">
              <SignoutIcon className="h-[22px] min-w-[22px] w-[22px] stroke-content" />
            </Button>
          </Link> */}
        </div>
      </div>
    </NavbarWrapper>
  );
}
