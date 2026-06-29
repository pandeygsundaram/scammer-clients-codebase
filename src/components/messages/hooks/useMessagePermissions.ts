import { useMemo } from "react";
import {
  getMessagePermissions,
  normalizeMessageUserType,
} from "../messagePermissions";

export function useMessagePermissions(
  userType?: string | null,
) {
  return useMemo(() => {
    const normalizedUserType =
      normalizeMessageUserType(userType);

    return {
      userType: normalizedUserType,
      permissions:
        getMessagePermissions(userType),
    };
  }, [userType]);
}