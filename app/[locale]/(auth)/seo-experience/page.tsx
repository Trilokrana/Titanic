'use client'
import ChooseBudget from "@/components/Auth/Signup/ChooseBudget";
import AuthLayout from "@/components/Layout/MainLayouts/AuthLayout";
import BasicMeta from "@/components/Others/BasicMeta";
import Stepper from "@/components/Customized/Stepper";
import { RegisterSteps } from "@/data/auth-steps";
import React, { useState } from "react";
import SeoExperience from "@/components/Auth/Signup/SeoExperience";

export default function register() {
  const [stepIndex] = useState(2);

  return (
    <AuthLayout stepIndex={stepIndex} steps={RegisterSteps}>
      <BasicMeta title="SEO Experience" />

      <Stepper activeIndex={0}>
        <SeoExperience />
      </Stepper>
    </AuthLayout>
  );
}
