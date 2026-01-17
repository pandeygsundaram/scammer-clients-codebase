export type RoleType = "CAST" | "CREW";

export interface AuditionRole {
    roleType: RoleType;
    category: string;
    roleName: string;
    gender: string;
    ageMin: number;
    ageMax: number;
    description: string;
}
