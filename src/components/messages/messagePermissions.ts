export type MessageUserType =
  | "producer"
  | "rental"
  | "market"
  | "cast"
  | "crew"
  | "unknown";

export type MessagePermissions = {
  canCreateIndividual: boolean;
  canCreateGroup: boolean;
  canCreateBroadcast: boolean;
};

const MESSAGE_PERMISSIONS: Record<
  MessageUserType,
  MessagePermissions
> = {
  producer: {
    canCreateIndividual: true,
    canCreateGroup: true,
    canCreateBroadcast: true,
  },

  rental: {
    canCreateIndividual: true,
    canCreateGroup: true,
    canCreateBroadcast: false,
  },

  market: {
    canCreateIndividual: true,
    canCreateGroup: true,
    canCreateBroadcast: false,
  },

  cast: {
    canCreateIndividual: true,
    canCreateGroup: false,
    canCreateBroadcast: false,
  },

  crew: {
    canCreateIndividual: true,
    canCreateGroup: false,
    canCreateBroadcast: false,
  },

  unknown: {
    canCreateIndividual: false,
    canCreateGroup: false,
    canCreateBroadcast: false,
  },
};

export function normalizeMessageUserType(
  userType?: string | null,
): MessageUserType {
  const normalizedValue = userType
 

   

  switch (normalizedValue) {
    case "Producer":
      return "producer";

    case "rental":
    case "Rental Agency":
      return "rental";

    case "market":
    case "Marketing Agency":
    case "marketplace":
      return "market";

    case "Cast":
    case "casting":
      return "cast";

    case "Crew":
      return "crew";

    default:
      return "unknown";
  }
}

export function getMessagePermissions(
  userType?: string | null,
): MessagePermissions {
  const normalizedType =
    normalizeMessageUserType(userType);

  return MESSAGE_PERMISSIONS[normalizedType];
}