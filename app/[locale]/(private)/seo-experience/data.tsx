"use client";
import ChooseBudget from "@/components/Auth/Signup/ChooseBudget";
import AuthLayout from "@/components/Layout/MainLayouts/AuthLayout";
import Stepper from "@/components/Customized/Stepper";
import { RegisterSteps } from "@/data/auth-steps";
import React, { useState } from "react";
import SeoExperience from "@/components/Auth/Signup/SeoExperience";

export default function register() {
  const [stepIndex] = useState(2);

  return (
    <AuthLayout stepIndex={stepIndex} steps={RegisterSteps}>
      <Stepper activeIndex={0}>
        <SeoExperience />
      </Stepper>
    </AuthLayout>
  );
}
