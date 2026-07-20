
"use client";

import { NewsCard } from "@/features/newspaper/components/NewsCard";
import { PublicationListingPage } from "@/features/newspaper/components/PublicationListingPage";
import { PublicationPageClientProps } from "@/features/newspaper/config/types";
import { DetailsDrawer } from "@/features/newspaper/components/DetailsDrawer";

export default function MagazinePageClient(props: PublicationPageClientProps) {
  return (
    <PublicationListingPage
      {...props}
      config={{
        mediaType: "magazine",
        title: "Magazines Advertising",
        subtitle: "Advertise in leading entertainment and lifestyle magazines",
        searchPlaceholder: "Search Magazines Advertis...",
        emptyLabel: "magazines",
      
        CardComponent: NewsCard,
        DetailsDrawerComponent: DetailsDrawer,
        
      }}
    />
  );
}