"use client"
import Button from "@/components/Customized/Button";
import { CheckIcon4, ExclamationIcon } from "@/components/Icons";
import WithdrawBalanceModal from "@/components/Modals/Customer/WithdrawModal";
import BasicMeta from "@/components/Others/BasicMeta";
import TransactionsView from "@/components/Others/TransactionsView";
import { useShared } from "@/context/SharedContext";
import { formatNumber } from "@/utils/functions";

import { useState } from "react";
import { useTranslations, useLocale } from "next-intl";

export default function Balance() {
  const t = useTranslations("balance");
  const lang = useLocale();
  const { customer } = useShared();

  const [reload, setReload] = useState(false);
  const [balanceModal, setBalanceModal] = useState(false);

  const toggleWithdrawModal = () => {
    setBalanceModal(!balanceModal);
  };

  const OnWithdrawalDone = () => {
    setReload(true);
    setTimeout(() => {
      setReload(false);
    }, 100);
  };

  return (
    <>
      <BasicMeta title={t("Balance")} />
      <div className="grid grid-cols-3 gap-[35px]">
        <WithdrawBalanceModal
          open={balanceModal}
          onCancel={toggleWithdrawModal}
          onDone={OnWithdrawalDone}
        />

        <div className="bg-white rounded-[8px] col-span-1">
          <div className="h-[65px] text-16 px-[24px] font-semibold border-b border-secondary flex items-center">
            {t("Balance Account")}
          </div>

          <div className="p-[24px]">
            <div className="h-[40px] rounded-[8px] border border-[#EEF0F3] flex items-center mb-4">
              <div className="px-[12px] h-full w-[95px] border-r border-[#EEF0F3] text-14 text-content font-semibold flex items-center">
                {t("Amount")}
              </div>
              <div className="pl-[12px] pr-[6px] h-full w-full text-14 text-content flex items-center justify-end">
                <span>{formatNumber(customer.BALANCE, lang, true)} €</span>
              </div>
            </div>

            <Button
              block
              size="large"
              $color="#F5F8FA"
              // type="primary"
              className="h-[44px] mt-[20px] border-0"
              disabled={customer.BALANCE === 0}
              onClick={toggleWithdrawModal}
            >
              {t("Withdraw balance")}
            </Button>
          </div>
        </div>

        <div className="bg-white rounded-[8px] col-span-2">
          <div className="h-[65px] text-16 px-[24px] font-semibold border-b border-secondary flex items-center">
            {t("Information")}
          </div>

          <div className="p-[24px]">
            <div className="text-14 leading-[33px]  text-content flex flex-col gap-[12px]">
              <div className="flex gap-[12px] items-center">
                <CheckIcon4 />
                <span>
                  {t(
                    "info_withdraw_anytime"
                  )}
                </span>
              </div>
              <div className="flex gap-[12px] items-center">
                <CheckIcon4 />
                <span>
                  {t(
                    "info_payout_speed"
                  )}
                </span>
              </div>
              <div className="flex gap-[12px] items-center">
                <CheckIcon4 />
                <span>
                  {t(
                    "info_stripe_secure"
                  )}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="col-span-3">
          <div className="bg-white rounded-[8px]">
            {!reload && <TransactionsView />}
          </div>
          <div className="mt-[10px] flex items-center gap-2">
            <ExclamationIcon
              className="stroke-[#475467] h-[14px] w-[14px]"
              strokeOpacity="1"
            />
            <div className="text-12 text-[#475467]">
              {t("info_net_amounts")}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
