'use client';
import { useShared } from "@/context/SharedContext";
import Axios from "@/utils/axios";
import supabase from "@/utils/supabase";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function Logout() {
  const router = useRouter();
  const { internalUser } = useShared();

  const logout = async () => {
    if (internalUser?.ID) {
      await Axios.post("/api/admin/audits/log/logout").catch((err) =>
        console.log(err)
      );
    }
    await Axios.delete("/api/mfa/trust");
    await supabase.auth.signOut();
    localStorage.removeItem("wishlist");
    router.replace("/sign-in");
  };

  useEffect(() => {
    logout();
  }, []);

  return <div></div>;
}
