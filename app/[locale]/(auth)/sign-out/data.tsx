"use client";
import { useShared } from "@/context/SharedContext";
import Axios from "@/utils/axios";
import supabase from "@/utils/supabase";
import { useRouter } from "@/i18n/routing";
import { useEffect } from "react";

export default function Logout() {
  const router = useRouter();
  const { internalUser } = useShared();

  const logout = async () => {
    if (internalUser?.ID) {
      await Axios.post("/api/admin/audits/log/logout").catch((err) =>
        console.log(err),
      );
    }
    try {
      Promise.all([
        Axios.get("/api/auth/logout"),
        // Axios.delete("/api/mfa/trust"),
        supabase.auth.signOut(),
        localStorage.removeItem("wishlist"),
      ]).catch((err) => console.log(err));
    } catch (err) {
      console.log(err);
    }
    await supabase.auth.signOut();
    localStorage.removeItem("wishlist");
    router.replace("/sign-in");
  };

  useEffect(() => {
    logout();
  }, []);

  return <div></div>;
}
