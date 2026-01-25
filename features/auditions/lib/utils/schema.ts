import { z } from "zod";

export const auditionRoleSchema = z.object({
    roleType: z.enum(["CAST", "CREW"]),
    category: z.string().min(1),
    roleName: z.string().min(2),
    gender: z.string(),
    ageMin: z.number().min(0),
    ageMax: z.number().min(0),
    description: z.string().min(20),
});
