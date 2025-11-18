import { SearchIcon } from "@/components/Icons"
import { TextInput, TextInputProps } from "flowbite-react"
import { useTranslations } from "next-intl"

export default function SearchInput({ ...props }: TextInputProps) {
  const t = useTranslations("")
  return (
    <TextInput
      type="text"
      placeholder={t("Search")}
      // @ts-ignore
      icon={SearchIcon}
      {...props}
      className="w-fit rounded-md border-0 shadow-none"
      theme={{
        field: {
          input: {
            base: "text-16 py-2.5 px-4 font-medium bg-secondary border-0 rounded-md w-full",
            withIcon: { on: "bg-secondary pl-10" }
          }
        }
      }}
    />
  )
}
