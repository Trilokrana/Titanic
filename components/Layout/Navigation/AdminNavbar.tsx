import { LogoutIcon } from "@/components/Icons";
import { useShared } from "@/context/SharedContext";
import { cn } from "@/utils/cn";
import { Link } from "@/i18n/routing";
import { usePathname } from "@/i18n/routing";
import styled from "styled-components";
import { AdminNavMenu } from "../../Customized/NavMenu";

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

interface NavbarProps {
  hideMenu?: boolean;
}

export default function AdminNavbar({ hideMenu }: NavbarProps) {
  const path = usePathname();
  const { user } = useShared();

  return (
    <nav className="h-[65px] top-0 z-20 w-screen bg-[#1A2742] text-white py-5 flex justify-center">
      <div
        className={cn("w-[95vw] max-w-[1900px] flex items-center", {
          "justify-center": hideMenu,
          "justify-between": !hideMenu,
        })}
      >
        <Link
          href={user?.aud === "authenticated" ? "/contentlinks" : "/sign-in"}
        >
          <img
            src={"/assets/svg/logo.svg"}
            className="h-[25px] mr-3"
            alt="Flowbite Logo"
          />
        </Link>

        {!hideMenu && (
          <div
            className={cn("flex items-center", {
              hidden: hideMenu,
            })}
          >
            {AdminNavMenu.map((menu, index) => (
              <Link
                key={index}
                href={menu.path}
                // active={menu.path === path}
                style={{ transition: "all .2s" }}
                className={cn(
                  "text-14 ml-3 px-4 py-2 rounded-md hover:bg-[#E1FF00] hover:text-[#1A2742]",
                  {
                    "bg-[#141b31] text-white font-medium": menu.path !== path,
                    "bg-[#E1FF00] text-[#1A2742] font-bold": menu.path === path,
                  }
                )}
              >
                {menu.label}
              </Link>
            ))}

            {user?.aud === "authenticated" && (
              <Link href="/sign-out">
                <LogoutBtn className="h-[37px] w-[37px] flex items-center justify-center ml-3 rounded-md bg-[#141b31] hover:bg-[#E1FF00] text-white font-medium">
                  <LogoutIcon className="h-[16px] w-[16px] text-white" />
                </LogoutBtn>
              </Link>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
