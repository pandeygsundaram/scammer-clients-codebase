"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useVirtualizer } from "@tanstack/react-virtual";
import toast from "react-hot-toast";

import apiClient from "@/lib/api-client";
import { cn } from "@/lib/utils";
import {
  NewsAgency,
  newsAgencyAPI,
  publicationFilterAPI,
} from "@/features/newspaper/api/newsAgency";

import {
  CARD_HEIGHT_PX,
  COLS_DEFAULT,
  COLS_SIDEBAR,
  ITEMS_PER_PAGE,
  ROW_GAP_PX,
} from "./config/constants";
import type { SortOptionValue } from "./components/market-listing/MarketFilters";
import type {
  FilterOption,
  FilterType,
  MediaType,
  ViewMode,
} from "./config/types";

interface UsePublicationListingParams {
  mediaType: MediaType;
  emptyLabel: string;
  userName?: string;
  userEmail?: string;
  sidebarExpanded: boolean;
}

export function usePublicationListing({
  mediaType,
  emptyLabel,
  userName,
  userEmail,
  sidebarExpanded,
}: UsePublicationListingParams) {
  const router = useRouter();

  const [newspapers, setNewspapers] = useState<NewsAgency[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFetchingMore, setIsFetchingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [currentPage, setCurrentPage] = useState(1);
  const [nextPage, setNextPage] = useState<number | null>(null);
  const [totalCount, setTotalCount] = useState(0);
  const [hasMore, setHasMore] = useState(true);

  const [actualUserName, setActualUserName] = useState(userName || "User");
  const [actualUserEmail, setActualUserEmail] = useState(
    userEmail || "user@example.com",
  );

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLocations, setSelectedLocations] = useState<string[]>([]);
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>([]);
  const [selectedFormats, setSelectedFormats] = useState<string[]>([]);
  const [locationOptions, setLocationOptions] = useState<FilterOption[]>([]);
  const [languageOptions, setLanguageOptions] = useState<FilterOption[]>([]);
  const [isFilterOptionsLoading, setIsFilterOptionsLoading] = useState(false);
  const [sortOption, setSortOption] = useState<SortOptionValue>("newest");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");

  const isFetchingRef = useRef(false);
  const scrollParentRef = useRef<HTMLDivElement>(null);

  const fetchUserProfile = useCallback(async () => {
    try {
      const res: any = await apiClient.get("/api/users/profile/");
      const u = res.data ?? res.user ?? res;

      const name =
        u.name ||
        u.username ||
        u.first_name ||
        u.full_name ||
        u.display_name ||
        (u.first_name && u.last_name
          ? `${u.first_name} ${u.last_name}`
          : null) ||
        "User";

      const email =
        u.email ||
        u.mobile_number ||
        u.phone ||
        u.phone_number ||
        u.contact ||
        "user@example.com";

      setActualUserName(name);
      setActualUserEmail(email);
    } catch (e) {
      console.error("❌ Profile fetch failed:", e);
    }
  }, []);

  const loadPage = useCallback(
    async (page: number, isReset = false) => {
      if (isFetchingRef.current) return;

      isFetchingRef.current = true;

      try {
        if (isReset) setIsLoading(true);
        else setIsFetchingMore(true);

        setError(null);
const params = new URLSearchParams();
      params.set("media_type", mediaType);
params.set("page", String(page));
params.set("page_size", String(ITEMS_PER_PAGE));

        if (searchQuery.trim()) {
          params.set("search", searchQuery.trim());
        }

      
selectedLanguages.forEach((id) => {
  params.append("languages", id);
});

selectedLocations.forEach((id) => {
  params.append("city", id);
});

        if (sortOption === "price_low_to_high") {
          params.set("price_order", "min_to_max");
        } else if (sortOption === "price_high_to_low") {
          params.set("price_order", "max_to_min");
        } else if (sortOption === "oldest") {
          params.set("created_order", "old_to_new");
        } else {
          params.set("created_order", "new_to_old");
        }

        const api = await newsAgencyAPI.getListingDetails(params);

        if (!api.data.results?.length) {
          if (isReset) {
            setError(`No ${emptyLabel} available.`);
            setNewspapers([]);
            setTotalCount(0);
          }

          setHasMore(false);
          return;
        }

        const batch = api.data.results.slice(0, ITEMS_PER_PAGE);
       

        setNewspapers((prev) => (isReset ? batch : [...prev, ...batch]));
        setTotalCount(api.data.total_count);
        setNextPage(api.data.page.next);
        setHasMore(api.data.page.next !== null);
      } catch (e: any) {
        if (
          e.message?.includes("Session expired") ||
          e.message?.includes("Please login")
        ) {
          toast.error("Session expired.");
          setTimeout(() => router.push("/auth/login"), 1500);
        } else {
          setError(e.message || "Failed to load.");
          if (!isReset) toast.error("Failed to load more");
        }
      } finally {
        setIsLoading(false);
        setIsFetchingMore(false);
        isFetchingRef.current = false;
      }
    },
    [
      emptyLabel,
      mediaType,
      router,
      searchQuery,
      selectedLocations,
      selectedLanguages,
      sortOption,
    ],
  );
  const fetchFilterOptions = useCallback(async () => {
    try {
      setIsFilterOptionsLoading(true);

      const [cities, languages] = await Promise.all([
        publicationFilterAPI.getCities(),
        publicationFilterAPI.getLanguages(),
      ]);

      setLocationOptions(cities);
      setLanguageOptions(languages);
    } catch (error) {
      console.error("Failed to fetch filter options:", error);
    } finally {
      setIsFilterOptionsLoading(false);
    }
  }, []);
  useEffect(() => {
    fetchUserProfile();
    fetchFilterOptions();
  }, [fetchUserProfile, fetchFilterOptions]);

  useEffect(() => {
    setNewspapers([]);
    setCurrentPage(1);
    setNextPage(null);
    setHasMore(true);
    setError(null);
    isFetchingRef.current = false;
    loadPage(1, true);
  }, [searchQuery, selectedLocations, selectedLanguages, sortOption, loadPage]);

  const toggleLocation = useCallback((value: string) => {
    setSelectedLocations((prev) =>
      prev.includes(value)
        ? prev.filter((item) => item !== value)
        : [...prev, value],
    );
  }, []);

  const toggleLanguage = useCallback((value: string) => {
    setSelectedLanguages((prev) =>
      prev.includes(value)
        ? prev.filter((item) => item !== value)
        : [...prev, value],
    );
  }, []);

  const toggleFormat = useCallback((value: string) => {
    setSelectedFormats((prev) =>
      prev.includes(value)
        ? prev.filter((item) => item !== value)
        : [...prev, value],
    );
  }, []);

  const removeFilter = useCallback((type: FilterType, value: string) => {
    if (type === "location") {
      setSelectedLocations((prev) => prev.filter((item) => item !== value));
    }

    if (type === "language") {
      setSelectedLanguages((prev) => prev.filter((item) => item !== value));
    }

    if (type === "format") {
      setSelectedFormats((prev) => prev.filter((item) => item !== value));
    }
  }, []);

  const clearAllFilters = useCallback(() => {
    setSelectedLocations([]);
    setSelectedLanguages([]);
    setSelectedFormats([]);
    setSearchQuery("");
    setSortOption("newest");
  }, []);

  const hasActiveFilters =
    selectedLocations.length > 0 ||
    selectedLanguages.length > 0 ||
    selectedFormats.length > 0;

  const filteredNewspapers = useMemo(() => {
    return newspapers.filter((item) => {
      // Keep only format frontend filtering if format is not backend API based
      if (selectedFormats.length > 0) {
        let formatNames: string[] = [];

        if (typeof item.ad_formats === "string") {
          formatNames = [item.ad_formats.toLowerCase()];
        } else if (item.ad_formats && typeof item.ad_formats === "object") {
          Object.entries(item.ad_formats).forEach(([category, formats]) => {
            formatNames.push(category.toLowerCase());

            if (Array.isArray(formats)) {
              formats.forEach((format: any) => {
                if (format.name) formatNames.push(format.name.toLowerCase());
                if (format.category) {
                  formatNames.push(format.category.toLowerCase());
                }
              });
            }
          });
        }

        if (item.format) formatNames.push(item.format.toLowerCase());
        if (item.name) formatNames.push(item.name.toLowerCase());

        const combinedFormats = formatNames.join(" ");

        const matchesFormat = selectedFormats.some((selected) => {
          const value = selected.toLowerCase();

          return (
            combinedFormats.includes(value) ||
            combinedFormats.includes(value.replace("/", " "))
          );
        });

        if (!matchesFormat) return false;
      }

      return true;
    });
  }, [newspapers, selectedFormats]);

  const cols =
    viewMode === "list" ? 1 : sidebarExpanded ? COLS_SIDEBAR : COLS_DEFAULT;

  const rows = useMemo(() => {
    const result: NewsAgency[][] = [];

    for (let i = 0; i < filteredNewspapers.length; i += cols) {
      result.push(filteredNewspapers.slice(i, i + cols));
    }

    return result;
  }, [filteredNewspapers, cols]);

  const rowHeight = viewMode === "list" ? 140 : CARD_HEIGHT_PX;

  const virtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => scrollParentRef.current,
    estimateSize: () => rowHeight + ROW_GAP_PX,
    overscan: 3,
  });

  const virtualRows = virtualizer.getVirtualItems();

  useEffect(() => {
    if (!virtualRows.length) return;

    const lastRow = virtualRows[virtualRows.length - 1];

    if (lastRow.index >= rows.length - 3 && hasMore && !isFetchingRef.current) {
      const next = nextPage ?? currentPage + 1;

      setCurrentPage(next);
      loadPage(next, false);
    }
  }, [virtualRows, rows.length, hasMore, nextPage, currentPage, loadPage]);

const rowGridClass  =
  viewMode === "list"
    ? "flex flex-col gap-4"
    : "flex flex-wrap gap-5 justify-start mx-auto";
  const skeletonGridClass = cn(
    "grid gap-5",
    sidebarExpanded
      ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
      : "grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
  );

  useEffect(() => {
  const handleScroll = () => {
    if (!hasMore || isFetchingRef.current || isLoading) return;

    const scrollPosition = window.innerHeight + window.scrollY;
    const threshold = document.documentElement.scrollHeight - 600;

    if (scrollPosition >= threshold) {
      const next = nextPage ?? currentPage + 1;

      setCurrentPage(next);
      loadPage(next, false);
    }
  };

  window.addEventListener("scroll", handleScroll);

  return () => window.removeEventListener("scroll", handleScroll);
}, [hasMore, isLoading, nextPage, currentPage, loadPage]);

  return {
    newspapers,
    filteredNewspapers,
    rows,
    virtualizer,
    virtualRows,
    scrollParentRef,

    isLoading,
    isFetchingMore,
    error,
    hasMore,
    totalCount,
    rowGridClass,
    skeletonGridClass,

    actualUserName,
    actualUserEmail,

    searchQuery,
    setSearchQuery,

    selectedLocations,
    selectedLanguages,
    selectedFormats,

    sortOption,
    setSortOption,

    viewMode,
    setViewMode,

    toggleLocation,
    toggleLanguage,
    toggleFormat,
    removeFilter,
    clearAllFilters,
    hasActiveFilters,

    loadPage,
    locationOptions,
    languageOptions,
    isFilterOptionsLoading,
  };
}
