"use client";

import React, { useState, useMemo, useCallback, useEffect } from "react";
import { MessageCircle } from "lucide-react";
import { Card } from "@/components/ui/card";
import { useIntersection } from "@/hooks/cast-crew/hooks";
import { InterestCard } from "./InterestCard";
import { useGetOfferListingsQuery } from "@/features/cast-crew/api";
import { IntrestedFilters } from "./IntrestedFilters";

export default function IntrestedInYou() {
  const [page, setPage] = useState(1);
  const [interests, setInterests] = useState<any[]>([]);
  const [hasMore, setHasMore] = useState(true);

  const [interestedStatusFilter, setInterestedStatusFilter] = useState("all");
  const [interestedRoleTypeFilter, setInterestedRoleTypeFilter] =
    useState("all");
  const [interestedSortBy, setInterestedSortBy] = useState("newest");

  const { data, isFetching, isLoading } = useGetOfferListingsQuery({
    page,
  });

  useEffect(() => {
    if (!data?.results) return;

    setInterests((prev) =>
      page === 1 ? data.results : [...prev, ...data.results],
    );

    setHasMore(!!data.links?.next);
  }, [data]);

  // 🔥 Infinite scroll callback
  const loadMore = useCallback(() => {
    if (!isFetching && hasMore) {
      setPage((p) => p + 1);
    }
  }, [isFetching, hasMore]);

  const loadMoreRef = useIntersection(loadMore);

  // 🔥 Filters + sorting
  const sortedInterests = useMemo(() => {
    let list = [...interests];

    if (interestedRoleTypeFilter !== "all") {
      list = list.filter((i) => i.role_type === interestedRoleTypeFilter);
    }

    if (interestedSortBy === "newest") {
      list.sort(
         (a, b) =>
           new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
       );
    }

    return list;
  }, [interests, interestedRoleTypeFilter, interestedSortBy]);

  const totalInterests = interests.length;
  const newInterests = interests.filter((i) => i.status === "new").length;

  return (
    <div className="space-y-6">
      <IntrestedFilters 
        totalInterests={totalInterests}
        newInterests={newInterests}
        statusFilter={interestedStatusFilter}
        onStatusChange={(v) => {
          setPage(1);
          setInterests([]);
          setInterestedStatusFilter(v);
        }}
        roleTypeFilter={interestedRoleTypeFilter}
        onRoleTypeChange={setInterestedRoleTypeFilter}
        sortBy={interestedSortBy}
        onSortByChange={setInterestedSortBy}
      />

      {/* List */}
      <div className="space-y-6">
        {sortedInterests.map((interest) => (
          <InterestCard key={interest.id} interest={interest} />
        ))}

        {/* 🔥 Intersection Observer Target */}
        {hasMore && <div ref={loadMoreRef} className="h-10 w-full" />}

        {(isLoading || isFetching) && (
          <div className="text-center text-sm text-zinc-400 py-6">
            Loading more...
          </div>
        )}
      </div>

      {/* Empty */}
      {!sortedInterests.length && !isLoading && (
        <Card className="border border-dashed rounded-[24px] bg-zinc-50">
          <div className="p-16 text-center">
            <MessageCircle className="w-8 h-8 text-zinc-300 mx-auto mb-4" />
            <h3 className="font-bold text-zinc-900 text-lg mb-2">
              No interests found
            </h3>
            <p className="text-zinc-500 text-sm">Try adjusting filters</p>
          </div>
        </Card>
      )}
    </div>
  );
}
