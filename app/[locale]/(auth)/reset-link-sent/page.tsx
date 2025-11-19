'use client';
import EmailPasswordVerify from "@/components/Auth/Signup/EmailPasswordVerify";
import Stepper from "@/components/Customized/Stepper";
import AuthLayout from "@/components/Layout/MainLayouts/AuthLayout";
import BasicMeta from "@/components/Others/BasicMeta";
import { ResetPasswordSteps } from "@/data/auth-steps";
import { useState } from "react";

export default function ResetLinkSent() {
  const [stepIndex] = useState(1);

  return (
    <AuthLayout stepIndex={stepIndex} steps={ResetPasswordSteps}>
      <BasicMeta title="Link Sent" />

      <Stepper activeIndex={0}>
        <EmailPasswordVerify />
      </Stepper>
    </AuthLayout>
  );
}
