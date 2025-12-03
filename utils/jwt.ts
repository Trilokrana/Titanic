import { ICustomer } from "@/types/customer";
import { IInternalUser, PermissionKey } from "@/types/internal-accounts";
import jwt from "jsonwebtoken";
import { NextApiRequest } from "next";
import psl from "psl";
import config from "./config";
import supabaseAdmin from "./supabase-admin";
import { parse } from "cookie";

type IUserDecoded = {
  sub: string;
  session_id: string;
  email: string;
};

interface TokenToUserResponse {
  success: boolean;
  data: IUserDecoded;
}
interface TokenToCustomerResponse {
  success: boolean;
  data: ICustomer;
}

export const TokenToUser = (
  data: NextApiRequest,
  checkAdmin = false,
  checkMarketingAdmin = false
): TokenToUserResponse => {
  let token = data.headers?.authorization?.split("Bearer ")?.[1] ?? "";
  let authorized = false;

  try {
    let data = jwt.verify(token, config.jwtSecret) as any;

    if (checkMarketingAdmin) {
      if (["marketing@linkbroker.de"].includes(data?.email)) {
        authorized = true;
      }
    }

    if (checkAdmin) {
      const cookies = data.headers?.cookie ? parse(data.headers?.cookie) : {};
      const trustedCookie = cookies["trusted_mfa"];
      let trustedDevice = false;

      if (trustedCookie) {
        try {
          const decoded = jwt.verify(
            trustedCookie,
            process.env.MFA_TRUST_SECRET!
          );
          if (decoded && decoded.sub === data.sub) {
            trustedDevice = true;
          }
        } catch {
          trustedDevice = false;
        }
      }

      if (
        data?.user_metadata?.internal_account == true &&
        (data?.aal == "aal2" || trustedDevice)
      ) {
        authorized = true;
      } else if (
        [
          "admin@linkbroker.de",
          "super.admin@linkbroker.de",
          "julian@linkbroker.de",
        ].includes(data?.email)
      ) {
        authorized = true;
      }
    } else {
      authorized = true;
    }

    if (authorized) {
      return { success: true, data: data };
    } else {
      return { success: false, data: data };
    }
  } catch (error) {
    return { success: false, data: {} as IUserDecoded };
  }
};

export const TokenToCustomer = async (
  data: NextApiRequest,
  selectQuery = "*"
): Promise<TokenToCustomerResponse> => {
  let token = data.headers?.authorization?.split("Bearer ")?.[1] ?? "";

  try {
    let data = jwt.verify(token, config.jwtSecret) as any;

    if (data?.session_id?.length) {
      let customerResp = await supabaseAdmin
        .rpc("get_customer", {
          PROP_CUSTOMER_UUID: data.sub,
          PROP_COLUMNS: selectQuery?.includes("*")
            ? []
            : selectQuery?.split(", ")?.join(",")?.split(","),
        })
        .select(selectQuery);

      if (customerResp?.data?.length) {
        // @ts-ignore
        return { success: true, data: customerResp.data[0] };
      } else {
        return { success: false, data: {} as ICustomer };
      }
    } else {
      return { success: false, data: {} as ICustomer };
    }
  } catch (error) {
    return { success: false, data: {} as ICustomer };
  }
};

export const TokenToIntUser = async (
  req: NextApiRequest,
  permissions: PermissionKey[] = [],
  checkSomePermission = false, // even if one permission matches,
  bypassMfa = false
): Promise<{ success: boolean; data: IInternalUser }> => {
  const token = req.headers.authorization?.split("Bearer ")?.[1] ?? "";

  try {
    const data = jwt.verify(token, config.jwtSecret) as any;

    const cookies = req.headers?.cookie ? parse(req.headers?.cookie) : {};
    const trustedCookie = cookies["trusted_mfa"];
    let trustedDevice = false;

    if (trustedCookie) {
      try {
        const decoded = jwt.verify(
          trustedCookie,
          process.env.MFA_TRUST_SECRET!
        );
        if (decoded && decoded.sub === data.sub) {
          trustedDevice = true;
        }
      } catch {
        trustedDevice = false;
      }
    }

    if (
      data?.session_id?.length &&
      data?.user_metadata?.internal_account === true &&
      (data?.aal === "aal2" || bypassMfa || trustedDevice)
    ) {
      const { data: userRes, error: userError } = await supabaseAdmin
        .from("internal_users")
        .select("*")
        .eq("UUID", data.sub)
        .limit(1)
        .maybeSingle();

      if (userError || !userRes) {
        return { success: false, data: {} as IInternalUser };
      }

      const userId = userRes.ID;

      // Fetch user's assigned permissions with a join
      const { data: permLinks, error: permError } = await supabaseAdmin
        .from("internal_user_permissions")
        .select(
          `
          PERMISSION_ID,
          internal_permissions!inner (
            MODULE,
            SUBMODULE,
            ACTION
          )
        `
        )
        .eq("USER_ID", userId);

      if (permError) throw permError;

      // Build permission key strings: MODULE-SUBMODULE-ACTION
      const userPermKeys =
        permLinks?.map(
          (p: any) =>
            `${p.internal_permissions.MODULE}-${p.internal_permissions.SUBMODULE}-${p.internal_permissions.ACTION}`
        ) ?? [];

      // Ensure all required permissions exist
      const hasAllPermissions = checkSomePermission
        ? permissions.some((perm) => userPermKeys.includes(perm))
        : permissions.every((perm) => userPermKeys.includes(perm));

      if (!hasAllPermissions && permissions?.length) {
        return { success: false, data: {} as IInternalUser };
      }

      return { success: true, data: userRes as IInternalUser };
    }

    return { success: false, data: {} as IInternalUser };
  } catch (error) {
    console.log(error);

    return { success: false, data: {} as IInternalUser };
  }
};

export const ApiKeyAuth = async (
  req: NextApiRequest
): Promise<{ success: boolean; apiKeyId?: string }> => {
  try {
    const apiKey =
      req.headers["x-api-key"] ||
      req.headers.authorization?.replace("Bearer ", "") ||
      (req.query.api_key as string) ||
      "";
    if (!apiKey) return { success: false };

    const { data: keyRecord, error: keyError } = await supabaseAdmin
      .from("api_keys")
      .select("ID, KEY")
      .eq("KEY", apiKey)
      .maybeSingle();
    if (keyError || !keyRecord) return { success: false };

    let fullUrl = req.url || "";
    fullUrl = fullUrl.split("#")[0]?.split("?")[0] || "";
    const parsed = psl.parse(fullUrl);
    const endpointPath =
      parsed && typeof parsed === "object" && "input" in parsed
        ? parsed.input
        : fullUrl.startsWith("/api")
        ? fullUrl
        : `/api${fullUrl}`;

    const { data: linkData, error: linkError } = await supabaseAdmin
      .from("api_key_endpoints")
      .select(
        `
        ID,
        api_endpoints!inner (
          ID,
          ENDPOINT
        )
      `
      )
      .eq("API_KEY_ID", keyRecord.ID);
    if (linkError) return { success: false };

    const allowedEndpoints =
      linkData?.map((l: any) => l.api_endpoints.ENDPOINT) || [];
    const hasAccess = allowedEndpoints.includes(endpointPath);
    if (!hasAccess) return { success: false };

    supabaseAdmin
      .from("api_keys")
      .update({ LAST_USED_AT: new Date().toISOString() })
      .eq("ID", keyRecord.ID);

    return { success: true, apiKeyId: keyRecord.ID };
  } catch {
    return { success: false };
  }
};
