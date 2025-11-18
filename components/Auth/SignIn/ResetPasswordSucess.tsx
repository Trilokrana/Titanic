import { useTranslations } from "next-intl"
import { useRouter } from "@/i18n/routing"
import { SuccessIllutstration } from "../../Customized/Illustrations"

export default function ResetPasswordSucess() {
  const { t } = useTranslation("global")
  const router = useRouter()

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="flex flex-col items-center justify-center">
        <SuccessIllutstration />
        <div className="text-primary text-20 mt-8 font-semibold">
          {t("Your password has been reset successfully!")}
        </div>
        <div className="text-14 mt-3 max-w-[480px] text-center font-normal text-gray-600">
          {t("You can now log in with your new password")}
        </div>
      </div>

      <button
        onClick={() => router.push("/dashboard")}
        className="mt-8 flex h-[40px] w-[240px] items-center justify-center rounded-md bg-[#4BC34B] text-[15px] font-semibold text-white">
        {t("Log in now!")}
      </button>
    </div>
  )
}
