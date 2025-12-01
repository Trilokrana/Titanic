'use client'
import ChooseBudget from "@/components/Auth/Signup/ChooseBudget";
import AuthLayout from "@/components/Layout/MainLayouts/AuthLayout";
import BasicMeta from "@/components/Others/BasicMeta";
import Stepper from "@/components/Customized/Stepper";
import { RegisterSteps } from "@/data/auth-steps";
import React, { useState } from "react";

export default function register() {
  const [stepIndex] = useState(1);

  return (
    <AuthLayout stepIndex={stepIndex} steps={RegisterSteps}>
      <BasicMeta title="Choose Industry" />

      <Stepper activeIndex={0}>
        <ChooseBudget />
      </Stepper>
    </AuthLayout>
  );
}
