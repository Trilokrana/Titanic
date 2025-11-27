import Axios from "@/utils/axios"
import { MegaphoneIcon, UserGroupIcon } from "@heroicons/react/24/outline"
import { message } from "antd"
import { cn } from "@/utils/cn";
import { useTranslations } from "next-intl"
import { useRouter } from "@/i18n/routing"
import { useEffect, useState } from "react"
import FormButton from "../../Customized/FormButton"
import Input from "@/components/Customized/Input"
import { useShared } from "@/context/SharedContext"

const referralOptions = [
  { label: "email", value: "EMAIL" },
  { label: "google", value: "GOOGLE" },
  { label: "linkedin", value: "LINKEDIN" },
  { label: "instagram", value: "INSTAGRAM" },
  { label: "facebook", value: "FACEBOOK" },
  { label: "tiktok", value: "TIKTOK" },
  { label: "ai_chatbots", value: "AI_CHATBOTS" },
  { label: "youtube", value: "YOUTUBE" },
  { label: "referral", value: "REFERRAL" },
  { label: "other", value: "OTHER" }
]

export default function ReferralSource() {
  const t = useTranslations("ReferralSource")
  const { customer, setCustomer } = useShared()
  const router = useRouter()

  const [sources, setSources] = useState<string[]>([])
  const [otherText, setOtherText] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  const toggleSelection = (val: string) => {
    setSources((prev) => (prev.includes(val) ? prev.filter((v) => v !== val) : [...prev, val]))
  }

  const handleSubmitClick = () => {
    if (sources.length === 0) {
      message.info("Please select at least one option before continuing.")
      return
    }

    if (sources.includes("OTHER") && otherText.trim() === "") {
      message.info('Please specify your referral source in the "Other" field.')
      return
    }

    setIsSubmitting(true)
  }

  const handleSubmit = async () => {
    try {
      const payload = {
        SOURCES: sources,
        OTHER_SOURCE: sources.includes("OTHER") ? otherText : null
      }

      const res = await Axios.post("/api/v1/customer/auth/set-referral-source", payload)

      if (res.data?.success) {
        setCustomer({
          ...customer,
          SOURCES: sources,
          // @ts-ignore
          OTHER_SOURCE: sources.includes("OTHER") ? otherText : null
        })
        router.push("/dashboard")
      } else {
        message.error(res.data?.message || "Failed to update referral source")
        setIsSubmitting(false)
      }
    } catch (error: any) {
      message.error(error.response?.data?.message || "An error occurred")
      setIsSubmitting(false)
    }
  }

  useEffect(() => {
    if (isSubmitting) {
      handleSubmit()
    }
  }, [isSubmitting])

  return (
    <div className="flex max-w-[655px] flex-col items-center justify-center text-center">
      <div className="bg-secondary flex h-[56px] w-[56px] items-center justify-center rounded-lg">
        <MegaphoneIcon className="h-[28px] w-[28px]" />
      </div>

      <div className="text-content mt-8 text-[30px] leading-[38px] font-semibold">
        {t("how_did_you_find_us")}
      </div>
      

      <div className="text-16 text-content mt-3 mb-8 leading-5">
        {t("subtitle")}
      </div>


      <div className="w-full px-4 mb-12">
        <div className="flex flex-wrap justify-center gap-3">
          {referralOptions.map(({ label, value }) => (
            <button
              key={value}
              type="button"
              onClick={() => toggleSelection(value)}
              className={cn(
                "cursor-pointer rounded-full border px-4 py-2 transition duration-200",
                sources.includes(value)
                  ? "border-primary bg-primary bg-opacity-5 shadow-sm"
                  : "border-gray-300 hover:shadow-sm"
              )}
            >
              <span className="text-14">{t(label)}</span>
            </button>
          ))}
        </div>

        {sources.includes("OTHER") && (
          <Input
            autoFocus
            placeholder={t("Please specify") + "..."}
            value={otherText}
            onChange={(e) => setOtherText(e.target.value)}
            className="mx-auto mt-4 max-w-[360px]"
          />
        )}
      </div>

      <FormButton
        loading={isSubmitting}
        onClick={handleSubmit}
        className="text-14 bg-primary mt-12 flex h-[40px] w-full max-w-[360px] items-center justify-center rounded-lg font-semibold !text-white"
      >
        {t("complete_registration")}
      </FormButton>
    </div>
  )
}