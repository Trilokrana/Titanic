'use client'
import EmailVerify from "@/components/Auth/Signup/EmailVerify";
import Stepper from "@/components/Customized/Stepper";
import AuthLayout from "@/components/Layout/MainLayouts/AuthLayout";
import BasicMeta from "@/components/Others/BasicMeta";
import { RegisterSteps } from "@/data/auth-steps";
import { useState } from "react";

export default function register() {
  const [stepIndex] = useState(0);

  return (
    <AuthLayout stepIndex={stepIndex} steps={RegisterSteps}>
      <BasicMeta title="Verify Email" />

      <Stepper activeIndex={0}>
        <EmailVerify />
      </Stepper>
    </AuthLayout>
  );
}
