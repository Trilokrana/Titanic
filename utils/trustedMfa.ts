import { cookies } from "next/headers";
import jwt from "jsonwebtoken";

const SECRET = process.env.MFA_TRUST_SECRET!;

export const verifyTrustedMfa = async (userId: string): Promise<boolean> => {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("trusted_mfa")?.value;
    if (!token) return false;

    const decoded = jwt.verify(token, SECRET) as { sub: string };
    return decoded.sub === userId;
  } catch {
    return false;
  }
};
