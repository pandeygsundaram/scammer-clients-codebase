import type { PublicationDetailsData } from "@/components/workspace/newspaper/PublicationDetails";

export const emptyPublicationData: PublicationDetailsData = {
  newspaperName: "",
  establishedYear: "",
  language: "",
  languageId: "",
  schedule: "",
  readership: "",
  circulation: "",
  description: "",
  logo: "",
  stateIds: [],
  cityIds: [],
};

export function formatToReadableNumber(value: string) {
  const numeric = Number(value.replace(/,/g, ""));
  if (!numeric) return "";
  if (numeric >= 10000000) return `${(numeric / 10000000).toFixed(1).replace(/\.0$/, "")} Crore`;
  if (numeric >= 100000) return `${(numeric / 100000).toFixed(1).replace(/\.0$/, "")} Lakh`;
  if (numeric >= 1000) return `${(numeric / 1000).toFixed(1).replace(/\.0$/, "")} Thousand`;
  return numeric.toString();
}

export function isSamePublication(a: PublicationDetailsData, b: PublicationDetailsData) {
  return (
    a.newspaperName === b.newspaperName &&
    a.establishedYear === b.establishedYear &&
    a.language === b.language &&
    a.languageId === b.languageId &&
    a.schedule === b.schedule &&
    a.readership === b.readership &&
    a.circulation === b.circulation &&
    a.description === b.description &&
    a.logo === b.logo
  );
}
