import { ReactNode } from "react";
import { PermissionKey } from "@/types/internal-accounts";
import { useShared } from "@/context/SharedContext";

type IUProtectedProps = {
  permissions: PermissionKey[];
  children: ReactNode;
  fallback?: ReactNode;
};

/**
 * 🔒 Permission utility
 * Checks whether at least one of the required permissions is present.
 */
export const hasPermission = (
  userPermissions: PermissionKey[] = [],
  requiredPermissions: PermissionKey[] = []
): boolean => {
  if (requiredPermissions.length === 0) return true;
  return requiredPermissions.some((p) => userPermissions.includes(p));
};

/**
 * 🔐 IUProtected Component
 * Renders children only if the current user has the required permission(s).
 */
export default function IUProtected({
  permissions,
  children,
  fallback = null,
}: IUProtectedProps) {
  const { internalUser } = useShared();
  const userPerms = internalUser?.PERMISSIONS ?? [];

  const canAccess = hasPermission(userPerms, permissions);

  if (!canAccess) return <>{fallback}</>;

  return <>{children}</>;
}
