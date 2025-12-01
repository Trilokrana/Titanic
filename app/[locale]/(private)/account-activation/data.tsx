'use client';
import AccountActivation from "@/components/Auth/Signup/AccountActivation";
import Stepper from "@/components/Customized/Stepper";
import AuthLayout from "@/components/Layout/MainLayouts/AuthLayout";
import BasicMeta from "@/components/Others/BasicMeta";
import { RegisterSteps } from "@/data/auth-steps";
import { useState } from "react";

export default function Register() {
  const [stepIndex] = useState(6);

  return (
    <AuthLayout stepIndex={stepIndex} steps={RegisterSteps}>
      <BasicMeta title="Account Activation" />
      <Stepper activeIndex={0}>
        <AccountActivation />
      </Stepper>
    </AuthLayout>
  );
}
