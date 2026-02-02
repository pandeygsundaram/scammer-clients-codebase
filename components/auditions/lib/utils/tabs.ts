export type AuditionTab =
    | "create"
    | "all"
    | "pipeline"
    | "talent"
    | "collaboration";

export const AUDITION_TAB_MAP: Record<AuditionTab, string> = {
    create: "create-audition",
    all: "all-auditions",
    pipeline: "pipeline",
    talent: "talent-db",
    collaboration: "collaboration",
};
