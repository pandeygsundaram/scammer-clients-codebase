import TalentDatabase from "@/features/audition/components/TalentDB/TalentDatabase";
import React from "react";
import { BudgetTopbarSlot } from "../BudgetTopbarSlot";

export default function page() {
  return (
    <>
      <BudgetTopbarSlot projectName="Project Name" version="V2" />
      <div className="p-6 mx-auto">
        <TalentDatabase />
      </div>
    </>
  );
}
