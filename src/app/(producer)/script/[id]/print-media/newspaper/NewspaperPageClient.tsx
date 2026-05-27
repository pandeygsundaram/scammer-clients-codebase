// NewspaperPageClient.tsx
"use client";

import { NewsCard } from "@/features/newspaper/components/NewsCard";
import { DetailsDrawer } from "@/features/newspaper/components/DetailsDrawer";
import { PublicationListingPage } from "@/features/newspaper/components/PublicationListingPage";
import { PublicationPageClientProps } from "@/features/newspaper/config/types";

export default function NewspaperPageClient(props: PublicationPageClientProps) {
  return (
    <PublicationListingPage
      {...props}
      config={{
        mediaType: "newsagency",
        title: "Newspaper Advertising",
        subtitle:
          "Discover premium newspaper advertising packages across major publications in India",
        searchPlaceholder: "Search Newspaper Advertis...",
        emptyLabel: "newspapers",
        CardComponent: NewsCard,
        DetailsDrawerComponent: DetailsDrawer,
        detailsPropName: "newspaper",
      }}
    />
  );
}