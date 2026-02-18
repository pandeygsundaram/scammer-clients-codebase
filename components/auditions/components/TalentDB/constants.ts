export const PHYSICAL_FIELDS = [
    { key: "height", label: "Height", get: (d: any) => d?.height || "N/A" },
    { key: "weight", label: "Weight", get: (d: any) => d?.weight || "N/A" },
    { key: "bodyType", label: "Body Type", get: (d: any) => d?.bodyType || "Athletic" },
    { key: "complexion", label: "Complexion", get: (d: any) => d?.complexion || "Fair" },
    { key: "eyeColor", label: "Eye Colour", get: (d: any) => d?.eyeColor || "N/A" },
    { key: "hairColor", label: "Hair Colour", get: (d: any) => d?.hairColor || "N/A" },
    { key: "hairLength", label: "Hair Length", get: (d: any) => d?.hairLength || "Medium" },
    { key: "hairType", label: "Hair Type", get: (d: any) => d?.hairType || "Wavy" },
];

export const ABOUT_FIELDS = [
    {
        key: "gender",
        label: "Gender",
        get: (d: any) => d?.user?.gender || null,
    },
    {
        key: "playingAge",
        label: "Playing Age Range",
        showIf: (d: any) => d?.type === "Cast",
        get: (d: any) =>
            d?.playing_age_min && d?.playing_age_max
                ? `${d.playing_age_min} - ${d.playing_age_max} Years`
                : null,
    },
    {
        key: "ethnicity",
        label: "Ethnicity / Background",
        get: (d: any) => d?.ethnicity || null,
    },
    {
        key: "nationality",
        label: "Nationality",
        get: () => "Indian",
    },
    {
        key: "unionMembership",
        label: "Union & Memberships",
        isBadges: true,
        get: (d: any) => d?.unionMembership || [],
    },
];

export const EXPERIENCE_FIELDS = [
    {
        key: "years",
        label: "Years of Experience",
        get: (d: any) => d?.experience ?? null,
    },
    {
        key: "level",
        label: "Experience Level",
        isBadge: true,
        get: (d: any) => d?.experience_level || "Professional",
        badgeClass:
            "bg-emerald-100 text-emerald-700 hover:bg-emerald-100 border-0",
    },
];

export const LANGUAGE_LEVEL_MAP: Record<string, string> = {
    native: "NATIVE",
    fluent: "FLUENT",
    conversational: "CONVERSATIONAL",
};

export const getLanguages = (d: any) => {
    // Example expected shape:
    // skills: { languages: [{ name: "Hindi", level: "native" }] }
    return d?.skills?.languages || [];
};
