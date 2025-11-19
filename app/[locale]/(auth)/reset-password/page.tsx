'use client';
import ResetPassword from "@/components/Auth/SignIn/ResetPassword";
import Stepper from "@/components/Customized/Stepper";
import AuthLayout from "@/components/Layout/MainLayouts/AuthLayout";
import BasicMeta from "@/components/Others/BasicMeta";
import { ResetPasswordSteps } from "@/data/auth-steps";
import { useState } from "react";

export default function resetpassword() {
  const [stepIndex] = useState(2);

  return (
    <AuthLayout stepIndex={stepIndex} steps={ResetPasswordSteps}>
      <BasicMeta title="Reset Password" />

      <Stepper activeIndex={0}>
        <ResetPassword />
      </Stepper>
    </AuthLayout>
  );
}
