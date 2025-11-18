import { SearchIcon } from "@/components/Icons";
import { TextInput, TextInputProps } from "flowbite-react";
import {useTranslations} from "next-intl";

export default function SearchInput({ ...props }: TextInputProps) {
  const { t } = useTranslation("global");
  return (
    <TextInput
      type="text"
      placeholder={t("Search")}
      // @ts-ignore
      icon={SearchIcon}
      {...props}
      className="border-0 shadow-none w-fit rounded-md"
      theme={{
        field: {
          input: {
            base: "text-16 py-2.5 px-4 font-medium bg-secondary border-0 rounded-md w-full",
            withIcon: { on: "bg-secondary pl-10" },
          },
        },
      }}
    />
  );
}
