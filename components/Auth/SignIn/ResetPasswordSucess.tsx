import {useTranslations} from "next-intl";
import { useRouter } from "next/router";
import { SuccessIllutstration } from "../../Customized/Illustrations";

export default function ResetPasswordSucess() {
  const { t } = useTranslation("global");
  const router = useRouter();

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="flex flex-col justify-center items-center">
        <SuccessIllutstration />
        <div className="text-primary text-20 font-semibold mt-8">
          {t("Your password has been reset successfully!")}
        </div>
        <div className="mt-3 text-gray-600 text-14 font-normal max-w-[480px] text-center">
          {t("You can now log in with your new password")}
        </div>
      </div>

      <button
        onClick={() => router.push("/dashboard")}
        className="mt-8 w-[240px] h-[40px] flex items-center justify-center rounded-md bg-[#4BC34B] text-[15px] font-semibold text-white"
      >
        {t("Log in now!")}
      </button>
    </div>
  );
}
