import React from "react";
import CastCrew from "@/components/cast-crew/CastCrew";
import { auth } from "@/lib/auth/authConfig";

export default async function CastCrewPage() {
  const session = await auth();
  const user = session?.user;
  return (
    <div>
      <CastCrew user={user} />
    </div>
  );
}
