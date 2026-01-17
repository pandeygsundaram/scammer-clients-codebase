"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { auditionRoleSchema } from "../lib/utils/schema";
import { BasicInfoStep } from "./BasicInfoStep";

export default function CreateAuditionRole() {
    const [step, setStep] = useState(0);

    const form = useForm({
        resolver: zodResolver(auditionRoleSchema),
        defaultValues: {
            roleType: "CAST",
            category: "",
            roleName: "",
            gender: "Any",
            ageMin: 18,
            ageMax: 40,
            description: "",
        },
    });

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            {/* <Header />
            <StepTabs step={step} setStep={setStep} /> */}
            <BasicInfoStep form={form} />
        </div>
    );
}
