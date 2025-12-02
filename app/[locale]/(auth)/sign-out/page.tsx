"use client";

import { useShared } from "@/context/SharedContext";
import Axios from "@/utils/axios";
import supabase from "@/utils/supabase";
import { useRouter } from "@/i18n/routing";
import { useEffect } from "react";

export default function SignOutPage() {
  const router = useRouter();
  const { internalUser } = useShared();

  const logout = async () => {
    try {
      // Log logout audit if internal user
      if (internalUser?.ID) {
        await Axios.post("/api/admin/audits/log/logout").catch((err) =>
          console.log(err)
        );
      }

      // Delete MFA trust
      await Axios.delete("/api/mfa/trust").catch((err) => console.log(err));

      // Sign out from Supabase
      await supabase.auth.signOut();

      // Clear wishlist from localStorage
      if (typeof window !== "undefined") {
        localStorage.removeItem("wishlist");
      }

      // Redirect to sign-in
      router.replace("/sign-in");
    } catch (error) {
      console.error("Error during logout:", error);
      // Still redirect even if there's an error
      router.replace("/sign-in");
    }
  };

  useEffect(() => {
    logout();
  }, []);

  return <div></div>;
}

