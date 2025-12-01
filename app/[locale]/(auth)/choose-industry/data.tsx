'use client'
import ChooseIndustry from "@/components/Auth/Signup/ChooseIndustry";
import Stepper from "@/components/Customized/Stepper";
import AuthLayout from "@/components/Layout/MainLayouts/AuthLayout";
import BasicMeta from "@/components/Others/BasicMeta";
import { RegisterSteps } from "@/data/auth-steps";
import { useState } from "react";

export default function register() {
  const [stepIndex] = useState(1);

  return (
    <AuthLayout stepIndex={stepIndex} steps={RegisterSteps}>
      <BasicMeta title="Choose Industry" />

      <Stepper activeIndex={0}>
        <ChooseIndustry />
      </Stepper>
    </AuthLayout>
  );
}
