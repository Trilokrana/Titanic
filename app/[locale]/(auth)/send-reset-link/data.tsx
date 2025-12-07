"use client";
import SendResetLink from "@/components/Auth/SignIn/SendResetLink";
import Stepper from "@/components/Customized/Stepper";
import AuthLayout from "@/components/Layout/MainLayouts/AuthLayout";
import { ResetPasswordSteps } from "@/data/auth-steps";
import React, { useState } from "react";

export default function register() {
  const [stepIndex] = useState(0);
  return (
    <AuthLayout stepIndex={stepIndex} steps={ResetPasswordSteps}>
      <Stepper activeIndex={stepIndex}>
        <SendResetLink />
      </Stepper>
    </AuthLayout>
  );
}
