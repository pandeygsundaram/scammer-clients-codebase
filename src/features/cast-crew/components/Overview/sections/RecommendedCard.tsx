"use client";

import React from "react";
import {
  SectionCard,
  SectionEmpty,
  type RecommendedAudition,
} from "@/features/dashboard";
import { ApplicationRow } from "./ApplicationRow";

export function RecommendedCard({
  recommended,
}: {
  recommended: RecommendedAudition[];
}) {
  return (
    <SectionCard
      title="Recommend New Applications"
      action={{ label: "View all", href: "/cast-crew/audition-jobs" }}
    >
      <p className="-mt-2 mb-2 text-sm text-zinc-500">
        Based on your Profile and Recent Application
      </p>
      {recommended.length === 0 ? (
        <SectionEmpty message="No recommendations right now. Complete your profile for better matches." />
      ) : (
        <div className="divide-y divide-zinc-100">
          {recommended.map((item) => (
            <ApplicationRow
              key={item.id}
              variant="recommended"
              title={item.title}
              movieName={item.movie_name}
              productionHouse={item.production_house}
              type={item.type}
              location={item.location}
              pay={item.pay}
              deadline={item.deadline}
              mode={item.mode}
              bannerUrl={item.banner_url}
              applyHref={`/cast-crew/audition-jobs/role/${item.id}`}
            />
          ))}
        </div>
      )}
    </SectionCard>
  );
}
