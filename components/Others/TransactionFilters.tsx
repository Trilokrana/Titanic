import { EuroCircleIcon, SearchIcon } from "@/components/Icons"
//import useTranslation from "next-translate/useTranslation"
import Input from "../Customized/Input"
import Button from "../Customized/Button"
import { useShared } from "@/context/SharedContext"
import { useTranslations } from "next-intl"

interface TransactionFiltersProps {
  searchKeyword: string
  setSearchKeyword: React.Dispatch<React.SetStateAction<string>>
  adminView?: boolean
  onManageBalanceClick?: () => void
}

export default function TransactionFilters({
  searchKeyword,
  setSearchKeyword,
  adminView,
  onManageBalanceClick
}: TransactionFiltersProps) {
  const t = useTranslations("balance")
  const { user, internalUser } = useShared()

  return (
    <div className="flex justify-between font-medium text-[#6b7280]">
      <div className="flex flex-wrap gap-[8px]">
        <Input
          allowClear
          $height="40px"
          value={searchKeyword}
          placeholder={t("Search")}
          onChange={(e) => setSearchKeyword(e.target.value)}
          className="w-[210px] px-[16px]"
          prefix={<SearchIcon className="h-[20px] w-[20px]" />}
        />
        {adminView && internalUser.PERMISSIONS?.includes("CUSTOMERS-ALL-manage_balance") && (
          <Button
            icon={<EuroCircleIcon className="h-[20px] w-[20px]" />}
            className="h-[40px]"
            onClick={onManageBalanceClick}>
            Manage Balance
          </Button>
        )}
      </div>
    </div>
  )
}
