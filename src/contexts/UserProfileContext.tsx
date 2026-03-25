"use client";

import React, { createContext, useContext, useMemo, useState } from "react";

type UserProfileState = {
  name: string;
  email?: string;
  role?: string;
};

type Ctx = {
  profile: UserProfileState;
  setProfile: (next: Partial<UserProfileState>) => void;
};

const UserProfileContext = createContext<Ctx | null>(null);

export function UserProfileProvider({
  initialProfile,
  children,
}: {
  initialProfile: UserProfileState;
  children: React.ReactNode;
}) {
  const [profile, setProfileState] = useState<UserProfileState>(initialProfile);

  const setProfile = (next: Partial<UserProfileState>) => {
    setProfileState((prev) => ({ ...prev, ...next }));
  };

  const value = useMemo(() => ({ profile, setProfile }), [profile]);

  return (
    <UserProfileContext.Provider value={value}>
      {children}
    </UserProfileContext.Provider>
  );
}

export function useUserProfile() {
  const ctx = useContext(UserProfileContext);
  if (!ctx) throw new Error("useUserProfile must be used inside UserProfileProvider");
  return ctx;
}