'use client'
import ProductsInterest from "@/components/Auth/Signup/ProductsInterest";
import Stepper from "@/components/Customized/Stepper";
import AuthLayout from "@/components/Layout/MainLayouts/AuthLayout";
import BasicMeta from "@/components/Others/BasicMeta";
import { RegisterSteps } from "@/data/auth-steps";
import { useState } from "react";

export default function register() {
  const [stepIndex] = useState(3);

  return (
    <AuthLayout stepIndex={stepIndex} steps={RegisterSteps}>
      <BasicMeta title="Products Interest" />

      <Stepper activeIndex={0}>
        <ProductsInterest />
      </Stepper>
    </AuthLayout>
  );
}
