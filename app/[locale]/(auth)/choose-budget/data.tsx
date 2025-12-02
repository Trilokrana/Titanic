"use client";

import ChooseBudget from "@/components/Auth/Signup/ChooseBudget";
import Stepper from "@/components/Customized/Stepper";
import AuthLayout from "@/components/Layout/MainLayouts/AuthLayout";
import BasicMeta from "@/components/Others/BasicMeta";
import { RegisterSteps } from "@/data/auth-steps";
import { useState } from "react";

export default function ChooseBudgetPageContent() {
  const [stepIndex] = useState(1);

  return (
    <AuthLayout stepIndex={stepIndex} steps={RegisterSteps}>
      <BasicMeta title="Choose Budget" />

      <Stepper activeIndex={0}>
        <ChooseBudget />
      </Stepper>
    </AuthLayout>
  );
}
