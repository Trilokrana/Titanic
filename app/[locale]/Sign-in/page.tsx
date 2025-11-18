"use client"
import SignIn from '@/components/Auth/SignIn/SignIn'
// import SignUp from '@/components/Auth/Signup/Register'
import { useLocale } from 'next-intl'
import Link from 'next/link'
import React from 'react'

export default function Login() {
  const lang = useLocale();

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Link
        href={lang === "de" ? "https://linkbroker.de" : "https://linkbroker.io"}
        className="w-full"
      >
        <div className="h-[60px] md:h-[95px] bg-[#1A2742] flex justify-center items-center w-full">
          <img src="/assets/svg/logo-text.svg" alt="Logo" className="h-[20px]" />
        </div>
      </Link>

      <div className="flex-1 flex flex-col justify-center items-center w-full p-4">
        <SignIn />
        {/* <SignUp/> */}
      </div>

    </div>
  )
}

