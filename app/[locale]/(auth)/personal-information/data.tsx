'use client'
import PersonalInformation from "@/components/Auth/Signup/PersonalInformation";
import Stepper from "@/components/Customized/Stepper";
import AuthLayout from "@/components/Layout/MainLayouts/AuthLayout";
import BasicMeta from "@/components/Others/BasicMeta";
import { RegisterSteps } from "@/data/auth-steps";
import { useState } from "react";

export default function register() {
  const [stepIndex] = useState(1);

  return (
    <AuthLayout stepIndex={stepIndex} steps={RegisterSteps}>
      <BasicMeta title="Personal Information" />

      <Stepper activeIndex={0}>
        <PersonalInformation />
      </Stepper>
    </AuthLayout>
  );
}
