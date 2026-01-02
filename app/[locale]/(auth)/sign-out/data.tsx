"use client";

import { useShared } from "@/context/SharedContext";
import Axios from "@/utils/axios";
import supabase from "@/utils/supabase";
import { useRouter } from "@/i18n/routing";
import { useEffect } from "react";

export default function Logout() {
  const router = useRouter();
  const { internalUser } = useShared();

  useEffect(() => {
    const logout = async () => {
      try {
        // optional audit
        if (internalUser?.ID) {
          await Axios.post("/api/admin/audits/log/logout").catch(() => {});
        }

        // backend cookie logout
        await Axios.get("/api/auth/logout").catch(() => {});
        await Axios.delete("/api/mfa/trust").catch(() => {});

        // supabase client logout (ONCE)
        await supabase.auth.signOut();

        Object.keys(localStorage).forEach((key) => {
          if (key.startsWith("sb-")) {
            localStorage.removeItem(key);
          }
        });

        // local cleanup
        localStorage.removeItem("wishlist");
      } finally {
        router.replace("/sign-in");
      }
    };

    logout();
  }, []);

  return null;
}
