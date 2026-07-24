"use client";

import React from "react";
import {
  SectionCard,
  SectionEmpty,
  type CastApplication,
} from "@/features/dashboard";
import { ApplicationRow } from "./ApplicationRow";

export function RecentApplicationsCard({
  applications,
}: {
  applications: CastApplication[];
}) {
  return (
    <SectionCard
      title="Recent applied audition"
      action={{ label: "View all", href: "/cast-crew/audition-jobs" }}
    >
      <p className="-mt-2 mb-2 text-sm text-zinc-500">
        Track your submission status
      </p>
      {applications.length === 0 ? (
        <SectionEmpty message="You have not applied to any auditions yet." />
      ) : (
        <div className="divide-y divide-zinc-100">
          {applications.map((app) => (
            <ApplicationRow
              key={app.id}
              variant="applied"
              title={app.title}
              movieName={app.movie_name}
              productionHouse={app.production_house}
              type={app.type}
              location={app.location}
              pay={app.pay}
              deadline={app.deadline}
              status={app.status}
              bannerUrl={app.banner_url}
            />
          ))}
        </div>
      )}
    </SectionCard>
  );
}
