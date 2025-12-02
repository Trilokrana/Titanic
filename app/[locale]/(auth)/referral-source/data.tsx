'use client'
import ReferralSource from "@/components/Auth/Signup/ReferralSource";
import Stepper from "@/components/Customized/Stepper";
import AuthLayout from "@/components/Layout/MainLayouts/AuthLayout";
import BasicMeta from "@/components/Others/BasicMeta";
import { RegisterSteps } from "@/data/auth-steps";
import { useState } from "react";

export default function register() {
  const [stepIndex] = useState(4);

  return (
    <AuthLayout stepIndex={stepIndex} steps={RegisterSteps}>
      <BasicMeta title="Referral Source" />

      <Stepper activeIndex={0}>
        <ReferralSource />
      </Stepper>
    </AuthLayout>
  );
}
