'use client';
import supabase from "@/utils/supabase";
import config from "@/utils/config";
import { useRouter } from "next/navigation";
import React, { useEffect } from "react";

export default function GoogleAuth() {
  const router = useRouter();

  const handleAuth = async () => {
    let user = await supabase.auth.getUser();

    if (!!user?.data?.user?.id) {
      router.push("/");
    } else {
      await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: config.host + "/choose-password",
          queryParams: {
            prompt: "select_account",
          },
        },
      });
    }
  };

  useEffect(() => {
    handleAuth();
  }, []);

  return <div></div>;
}
