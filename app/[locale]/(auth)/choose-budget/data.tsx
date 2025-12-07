"use client";

import ChooseBudget from "@/components/Auth/Signup/ChooseBudget";
import Stepper from "@/components/Customized/Stepper";
import AuthLayout from "@/components/Layout/MainLayouts/AuthLayout";
import { RegisterSteps } from "@/data/auth-steps";
import { useState } from "react";

export default function ChooseBudgetPageContent() {
  const [stepIndex] = useState(1);

  return (
    <AuthLayout stepIndex={stepIndex} steps={RegisterSteps}>
      <Stepper activeIndex={0}>
        <ChooseBudget />
      </Stepper>
    </AuthLayout>
  );
}
