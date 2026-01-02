'use client'
import { useTranslations } from "next-intl"
import { useRouter } from "@/i18n/routing"
import { SuccessIllutstration } from "../../Customized/Illustrations"

export default function ResetPasswordSucess() {
  const t = useTranslations("ResetPasswordSuccess")
  const router = useRouter()

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="flex flex-col items-center justify-center">
        <SuccessIllutstration />
        <div className="text-primary text-20 mt-8 font-semibold">
          {t("Your password has been reset successfully!")}
        </div>
        <div className="text-14 max-w-[480px] text-center font-normal text-gray-600 leading-15 mb-2">
          {t("You can now log in with your new password")}
        </div>
      </div>

      <button
        onClick={() => router.push("/dashboard")}
        className=" flex h-[40px] w-[240px] items-center justify-center rounded-md bg-[#4BC34B] text-[15px] font-semibold text-white! cursor-pointer">
        {t("Log in now!")}
      </button>
    </div>
  )
}
