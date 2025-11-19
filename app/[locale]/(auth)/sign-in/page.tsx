// import SignIn from "@/components/Auth/SignIn/SignIn"
import ErrorBanner from "@/components/Customized/ErrorBanner"
import { MailIcon } from "@/components/Icons"
import LanguageSelect from "@/components/Modals/Customer/LanguageSelect"
import BasicMeta from "@/components/Others/BasicMeta"
import { getLink } from "@/utils/functions"
import { Sign } from "crypto"
import { useLocale, useTranslations } from "next-intl"
import Link from "next/link"
import SignInPage from "./data"

export default function SignIn() {

  return (
    <div>
      <SignInPage/>
    </div>
  )
}
