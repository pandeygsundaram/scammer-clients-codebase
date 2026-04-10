"use client";

import React, { useState, useMemo, useCallback, useEffect } from "react";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { Card } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Clock, MessageCircle, TrendingUp, Users } from "lucide-react";
// import { useGetOfferListingsQuery } from "../../lib/api";
import { useIntersection } from "@/hooks/cast-crew/hooks";
import { InterestCard } from "./InterestCard";
import { useGetOfferListingsQuery } from "@/features/cast-crew/api";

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
    status:
      interestedStatusFilter === "all" ? undefined : interestedStatusFilter,
  });

  useEffect(() => {
    console.log("THI DATA", data);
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

  console.log("sortedInterests", sortedInterests);

  return (
    <div>
      <Tabs>
        <TabsContent value="interested" className="mt-0 space-y-6">
          <div className="w-full space-y-6">
            {/* Filters */}
            <Card className="border border-zinc-200 rounded-[24px] shadow-sm bg-white">
              <div className="p-6">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
                  <div>
                    <h2 className="font-bold text-zinc-900 text-xl mb-1">
                      Productions Interested in You
                    </h2>
                    <p className="text-zinc-500 text-sm">
                      {totalInterests} productions • {newInterests} new
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:w-auto w-full">
                    <div>
                      <label className="text-[10px] font-bold text-zinc-400 uppercase flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" /> Status
                      </label>
                      <Select
                        value={interestedStatusFilter}
                        onValueChange={(v) => {
                          setPage(1);
                          setInterests([]);
                          setInterestedStatusFilter(v);
                        }}
                      >
                        <SelectTrigger className="h-11 rounded-[14px]">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All</SelectItem>
                          <SelectItem value="new">New</SelectItem>
                          <SelectItem value="read">Read</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-zinc-400 uppercase flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5" /> Role Type
                      </label>
                      <Select
                        value={interestedRoleTypeFilter}
                        onValueChange={setInterestedRoleTypeFilter}
                      >
                        <SelectTrigger className="h-11 rounded-[14px]">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All</SelectItem>
                          <SelectItem value="Lead">Lead</SelectItem>
                          <SelectItem value="Supporting">Supporting</SelectItem>
                          <SelectItem value="Commercial">Commercial</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-zinc-400 uppercase flex items-center gap-1.5">
                        <TrendingUp className="w-3.5 h-3.5" /> Sort
                      </label>
                      <Select
                        value={interestedSortBy}
                        onValueChange={setInterestedSortBy}
                      >
                        <SelectTrigger className="h-11 rounded-[14px]">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="newest">Newest</SelectItem>
                          <SelectItem value="pay">Highest Pay</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
              </div>
            </Card>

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
          </div>
        </TabsContent>
      </Tabs>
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
