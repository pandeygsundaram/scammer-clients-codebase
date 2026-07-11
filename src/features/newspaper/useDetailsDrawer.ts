import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";

import {
  newsAgencyAPI,
  NewsAgency as APINewsAgency,
} from "@/features/newspaper/api/newsAgency";
import { adFormatsAPI, AdFormat as APIAdFormat } from "@/lib/api/adFormats";
import {
  AddSpecialDay,
  AdDay,
  AdFormat,
  AdPosition,
  NewsAgency,
  NewspaperDetails,
  newsAgencyToSavedMedia,
} from "@/types/newspaper";
import { useCartStore } from "@/store/useCartStore";
import { useNewspaperStore } from "@/store/useNewspaperStore";
import { useSavedStore } from "@/store/useSavedStore";
import { useBudgetStore } from "@/store/useBudgetStore";
import { useSelectedMovieId } from "@/hooks/useSelectedMovieId";
import { cartAPI } from "@/lib/api/cart";
import apiClient from "@/lib/api-client";
import { DJANGO_BUDGET_V2 } from "@/lib/apiRoutes";

import {
  CUSTOM_SENTINEL,
  CustomDimension,
  EnrichedAdFormat,
  MediaType,
  PriceSummary,
  PublicationDeadline,
} from "./config/types";
import {
  getFormatDisplayName,
  getFormatImages,
  getShortDayName,
  isCustomFmt,
  parseBackendJSON,
  getCategoryName,
  formatBookingDate,
  parseLocalDate,
  getFirstUpcomingBookingDateForDay,
} from "./config/detailsDrawer.helpers";

export type MagazineIssuePricing = {
  id: string;
  name: string;
  start_date: string;
  end_date: string | null;
  status: string;
  price_multiplier: string;
  is_active: boolean;
  deadline_date:string
};

export function useDetailsDrawer({
  open,
  onClose,
  details,
}: {
  open: boolean;
  onClose: () => void;
  details: NewsAgency | null;
}) {
  const [selectedFormat, setSelectedFormat] = useState("");
  const [selectedPosition, setSelectedPosition] = useState("");
  const [selectedDays, setSelectedDays] = useState<string[]>([]);
  const [selectedCustomDimIdx, setSelectedCustomDimIdx] = useState<number>(-1);

  const [showQuoteModal, setShowQuoteModal] = useState(false);
  const [projectName, setProjectName] = useState("");
  const [adRequirements, setAdRequirements] = useState("");
  const [deadlines, setDeadlines] = useState<PublicationDeadline[]>([]);
  const [gst, setGst] = useState<string>("");
  const [newspaperDetails, setNewspaperDetails] =
    useState<NewspaperDetails | null>(null);
  const [formats, setFormats] = useState<EnrichedAdFormat[]>([]);
  const [positions, setPositions] = useState<AdPosition[]>([]);
  const [dailyPricing, setDailyPricing] = useState<AdDay[]>([]);
  const [specialDays, setSpecialDays] = useState<AddSpecialDay[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [issuePricing, setIssuePricing] = useState<MagazineIssuePricing[]>([]);
  const [selectedIssueIds, setSelectedIssueIds] = useState<string[]>([]);
  const [selectedBookingDates, setSelectedBookingDates] = useState<string[]>(
    [],
  );
  const { addToSaved } = useSavedStore();
  const { addToCart } = useCartStore();
  const { addToCompare } = useNewspaperStore();

  // Real project budget lists (same source the budget dashboard / rental widget
  // use) so "Add to Budget List" targets an actual list, not a hardcoded stub.
  const movieId = useSelectedMovieId();
  const budgetLists = useBudgetStore((s) => s.lists);
  const fetchBudgetLists = useBudgetStore((s) => s.fetchLists);
  useEffect(() => {
    if (movieId && budgetLists.length === 0) fetchBudgetLists(movieId);
  }, [movieId, budgetLists.length, fetchBudgetLists]);
  const mediaType: MediaType =
    (details as any)?.media_type === "magazine" ? "magazine" : "newsagency";

  const isMagazine = mediaType === "magazine";

  const allCustomDimensions = useMemo<CustomDimension[]>(
    () =>
      formats.filter(isCustomFmt).flatMap((format) =>
        (format.custom_dimensions || []).map((dimension: any) => ({
          ...dimension,
          _sourceFormatId: format.id,
          _sourcePricePerSqCm: parseFloat(String(format.price)) || 0,
        })),
      ),
    [formats],
  );

  const customSentinelFormat = useMemo<EnrichedAdFormat | undefined>(() => {
    if (allCustomDimensions.length === 0) return undefined;

    const uniqueImages = [
      ...new Set(
        formats
          .filter(isCustomFmt)
          .flatMap((format) => getFormatImages(format))
          .filter(Boolean),
      ),
    ];

    return {
      id: CUSTOM_SENTINEL,
      name: "Custom Sized Ad",
      format_type: "custom",
      price: 0,
      category: "Custom",
      images: uniqueImages,
      custom_dimensions: allCustomDimensions,
    } as any;
  }, [allCustomDimensions, formats]);

  const nonCustomByCategory = useMemo(() => {
    const map: Record<string, EnrichedAdFormat[]> = {};

    formats.forEach((format) => {
      if (isCustomFmt(format)) return;

      const key = getCategoryName(format.category) || "Other";
      if (!map[key]) map[key] = [];
      map[key].push(format);
    });

    return map;
  }, [formats]);

  const isCustomSelected = selectedFormat === CUSTOM_SENTINEL;

  const selectedCustomDim =
    selectedCustomDimIdx >= 0
      ? allCustomDimensions[selectedCustomDimIdx]
      : null;

  const selectedFormatData: EnrichedAdFormat | undefined = isCustomSelected
    ? customSentinelFormat
    : formats.find((format) => format.id === selectedFormat);

  const selectedPositionData = positions.find(
    (position) => position.id === selectedPosition,
  );

  const selectedFormatImages = selectedCustomDim
    ? getFormatImages(selectedCustomDim as any)
    : getFormatImages(selectedFormatData);

  useEffect(() => {
    if (!open) return;

    setSelectedFormat("");
    setSelectedPosition("");
    setSelectedDays([]);
    setSelectedBookingDates([]);
    setSelectedIssueIds([]);
    setSelectedCustomDimIdx(-1);
  }, [details?.id, open]);

  useEffect(() => {
    if (selectedFormat !== CUSTOM_SENTINEL) setSelectedCustomDimIdx(-1);
  }, [selectedFormat]);

  const selectedDayLabels = useMemo(() => {
    const uniqueDays = new Set<string>();

    selectedBookingDates.forEach((dateString) => {
      const date = parseLocalDate(dateString);

      uniqueDays.add(
        date.toLocaleDateString("en-US", {
          weekday: "long",
        }),
      );
    });

    return Array.from(uniqueDays);
  }, [selectedBookingDates]);

  useEffect(() => {
    const loadNewspaperDetails = async () => {
      if (!details || !open) return;

      try {
        setIsLoading(true);

        const response = await newsAgencyAPI.getDetails(details.id);
        if (!response?.data) {
          toast.error("Failed to load details");
          return;
        }

        const detail = response.data;
      
        setNewspaperDetails(detail);

        let parsedFormats: AdFormat[] = [];
        const rawFormats = parseBackendJSON<any>(detail.ad_formats, null);

        if (rawFormats) {
          parsedFormats = Array.isArray(rawFormats)
            ? rawFormats
            : (Object.values(rawFormats).flat() as AdFormat[]);

          parsedFormats = parsedFormats.map((format) => ({
            ...format,
            id: String(format.id),
          }));
        }

        try {
          const globalFormats = await adFormatsAPI.getAll();
          const globalById = new Map<string, APIAdFormat>();
          const globalByName = new Map<string, APIAdFormat>();

          globalFormats.forEach((globalFormat) => {
            globalById.set(String(globalFormat.id), globalFormat);
            if (globalFormat.name)
              globalByName.set(
                globalFormat.name.trim().toLowerCase(),
                globalFormat,
              );
          });

          const enrichedFormats = parsedFormats.map((format) => {
            const global =
              globalById.get(String(format.id)) ||
              (format.name
                ? globalByName.get(format.name.trim().toLowerCase())
                : undefined);

            if (!global) return format as EnrichedAdFormat;

            const images = getFormatImages(global);
            const tagline = (global as APIAdFormat).tagline as
              | string
              | undefined;

            return {
              ...format,
              ...(global as any),
              id: String(format.id),
              images,
              tagline: tagline ?? null,
              image: images[0] || (global as any).image || format.image,
            } as EnrichedAdFormat;
          });

          setFormats(enrichedFormats);

          const firstNonCustom = enrichedFormats.find(
            (format) => !isCustomFmt(format),
          );
          const fallback =
            firstNonCustom?.id ??
            (enrichedFormats.some(isCustomFmt) ? CUSTOM_SENTINEL : "");
          setSelectedFormat((previous) => previous || fallback);
        } catch (error) {
          console.error("Error enriching ad formats:", error);

          setFormats(parsedFormats as EnrichedAdFormat[]);
          const firstNonCustom = parsedFormats.find(
            (format) => !isCustomFmt(format),
          );
          const fallback =
            firstNonCustom?.id ??
            (parsedFormats.some(isCustomFmt) ? CUSTOM_SENTINEL : "");
          setSelectedFormat((previous) => previous || fallback);
        }

        const parsedPositions = parseBackendJSON<AdPosition[]>(
          detail.ad_position,
          [],
        );
        if (Array.isArray(parsedPositions)) {
          setPositions(parsedPositions);
          setSelectedPosition(
            (previous) => previous || parsedPositions[0]?.id || "",
          );
        }

        const parsedSpecialDays = parseBackendJSON<AddSpecialDay[]>(
          (detail as any).ad_special_day_pricing,
          [],
        );
        if (Array.isArray(parsedSpecialDays)) {
          setSpecialDays(
            parsedSpecialDays.filter((specialDay) => specialDay.is_active),
          );
        }

        const parsedDays = parseBackendJSON<AdDay[]>(
          detail.ad_day_pricing,
          [],
        );
        if (Array.isArray(parsedDays)) {
          setDailyPricing(parsedDays);

          if (!isMagazine && parsedDays.length > 0) {
            const monday = parsedDays.find((day) => day.day === "Monday");
            const defaultDay = monday ? "Monday" : parsedDays[0].day;

            const today = new Date();
            today.setHours(0, 0, 0, 0);

            let defaultBookingDate = "";

            for (let index = 0; index < 7; index += 1) {
              const date = new Date(today);
              date.setDate(today.getDate() + index);

              const dayName = date.toLocaleDateString("en-US", {
                weekday: "long",
              });

              if (dayName.toLowerCase() === defaultDay.toLowerCase()) {
                defaultBookingDate = formatBookingDate(date);
                break;
              }
            }

            setSelectedDays((previous) =>
              previous.length > 0 ? previous : [defaultDay],
            );

            setSelectedBookingDates((previous) =>
              previous.length > 0 || !defaultBookingDate
                ? previous
                : [defaultBookingDate],
            );
          }
        }
        const parsedIssues = parseBackendJSON<MagazineIssuePricing[]>(
          (detail as any).ad_issue_pricing,
          [],
        );
       
      
        if (Array.isArray(parsedIssues)) {
          const activeIssues = parsedIssues
            

          setIssuePricing(activeIssues);

          if (isMagazine && activeIssues.length > 0) {
            setSelectedIssueIds((previous) =>
              previous.length > 0 ? previous : [],
            );
          }
        }
        const parsedDeadlines = parseBackendJSON<PublicationDeadline[]>(
          (detail as any).deadline,
          [],
        );

        if (Array.isArray(parsedDeadlines)) {
          setDeadlines(parsedDeadlines);
        }
        const parsedGst = parseBackendJSON<string>(
          (detail as any).gst,
          "",
        );

      
          setGst(parsedGst);
        
      } catch (error) {
        console.error("Error loading details:", error);
        toast.error("Failed to load details");
      } finally {
        setIsLoading(false);
      }
    };

    loadNewspaperDetails();
  }, [details?.id, open]);

  const getEffectiveBasePrice = (): number => {
    if (isCustomSelected) {
      if (!selectedCustomDim) return 0;

      return typeof selectedCustomDim.price === "string"
        ? parseFloat(selectedCustomDim.price) || 0
        : selectedCustomDim.price || 0;
    }

    if (!selectedFormatData) return 0;
    return parseFloat(String(selectedFormatData.price)) || 0;
  };

  const calculateTotalPrice = () => {
    const base = getEffectiveBasePrice();
    if (!base) return 0;

    const positionMultiplier =
      parseFloat(String(selectedPositionData?.price_multiplier)) || 1;

    if (isMagazine) {
      const total = selectedIssueIds.reduce((sum, issueId) => {
        const issue = issuePricing.find((item) => item.id === issueId);

        const issueMultiplier =
          parseFloat(String(issue?.price_multiplier)) || 1;

        return sum + base * positionMultiplier * issueMultiplier;
      }, 0);

      return Math.round(total);
    }

    const total = selectedBookingDates.reduce((sum, bookingDate) => {
      const date = parseLocalDate(bookingDate);

      const dayName = date.toLocaleDateString("en-US", {
        weekday: "long",
      });

      const dayMultiplier =
        parseFloat(
          String(
            dailyPricing.find(
              (day) => day.day.toLowerCase() === dayName.toLowerCase(),
            )?.price_multiplier,
          ),
        ) || 1;

      return sum + base * positionMultiplier * dayMultiplier;
    }, 0);

    return Math.round(total);
  };

  const getDayPrice = (dayName: string) => {
    const base = getEffectiveBasePrice();
    if (!base) return { price: 0, multiplier: 1 };

    const positionMultiplier =
      parseFloat(String(selectedPositionData?.price_multiplier)) || 1;
    const dayMultiplier =
      parseFloat(
        String(
          dailyPricing.find((day) => day.day === dayName)?.price_multiplier,
        ),
      ) || 1;

    return {
      price: Math.round(base * positionMultiplier * dayMultiplier),
      multiplier: dayMultiplier,
    };
  };
  const getIssuePrice = (issueId: string) => {
    const base = getEffectiveBasePrice();
    if (!base) return { price: 0, multiplier: 1 };

    const positionMultiplier =
      parseFloat(String(selectedPositionData?.price_multiplier)) || 1;

    const issue = issuePricing.find((item) => item.id === issueId);

    const issueMultiplier = parseFloat(String(issue?.price_multiplier)) || 1;

    return {
      price: Math.round(base * positionMultiplier * issueMultiplier),
      multiplier: issueMultiplier,
    };
  };
  const baseAmount = calculateTotalPrice();
 const gstRate = parseFloat(gst);
const safeGstRate = Number.isFinite(gstRate) ? gstRate : 0;
const gstAmount = Math.round(baseAmount * safeGstRate / 100);

  const priceSummary: PriceSummary = {
    baseAmount,
    gstAmount,
    totalWithGst: baseAmount + gstAmount,
  };

  const handleIssueToggle = (issueId: string) => {
    setSelectedIssueIds((previous) =>
      previous.includes(issueId)
        ? previous.filter((id) => id !== issueId)
        : [...previous, issueId],
    );
  };
  const handleBookingDateToggle = (date: Date) => {
    const bookingDate = formatBookingDate(date);

    setSelectedBookingDates((previousDates) => {
      const nextDates = previousDates.includes(bookingDate)
        ? previousDates.filter((item) => item !== bookingDate)
        : [...previousDates, bookingDate];

      const nextSelectedDays = Array.from(
        new Set(
          nextDates.map((dateString) => {
            const parsedDate = parseLocalDate(dateString);

            return parsedDate.toLocaleDateString("en-US", {
              weekday: "long",
            });
          }),
        ),
      );

      setSelectedDays(nextSelectedDays);

      return nextDates.sort();
    });
  };
  const handleCompareClick = () => {
    if (!details) return;
    addToCompare(details as APINewsAgency);
    toast.success(`${details.name} added to comparison`);
  };

  const handleSaveClick = () => {
    if (!details) return;
    addToSaved(newsAgencyToSavedMedia(details));
    toast.success(`${details.name} saved`);
  };

  // Validate the current selection and build the cart-item payload, or null
  // (with a toast) when something is missing. Shared by Add to Cart + Budget.
  const buildCartItemPayload = () => {
    if (!details) return null;
    if (isMagazine && selectedIssueIds.length === 0) {
      toast.error("Please select at least one publication issue");
      return null;
    }
    if (!isMagazine && selectedBookingDates.length === 0) {
      toast.error("Please select at least one booking date");
      return null;
    }
    if (!selectedFormatData) {
      toast.error("Please select a format");
      return null;
    }
    if (isCustomSelected && selectedCustomDimIdx < 0) {
      toast.error("Please select a dimension");
      return null;
    }

    return {
      newspaper_id: details.id,
      newspaper_name: details.name,
      newspaper_description: details.description,
      format: selectedFormat,
      format_id: selectedCustomDim?._sourceFormatId ?? selectedFormat,
      format_display: getFormatDisplayName(selectedFormatData),
      position: selectedPosition,
      position_id: selectedPosition,
      position_display: selectedPositionData?.name || "Regular",

      selected_days: isMagazine
        ? (selectedIssueIds
            .map(
              (issueId) =>
                issuePricing.find((issue) => issue.id === issueId)?.name,
            )
            .filter(Boolean) as string[])
        : selectedDayLabels.map(getShortDayName),

      booking_dates: isMagazine ? [] : selectedBookingDates,
      ad_issue_price: isMagazine ? selectedIssueIds : [],
      insertions: isMagazine
        ? selectedIssueIds.length
        : selectedBookingDates.length,
      base_price: getEffectiveBasePrice(),
    };
  };

  const handleAddToCart = async () => {
    const payload = buildCartItemPayload();
    if (!payload) return;
    await addToCart(payload);
    onClose();
  };

  // Add to a specific budget list: create the cart item, then attach it to the
  // chosen budget (2-step, same as the rental / SEO budget flows).
  const handleAddToBudget = async (budgetId: string) => {
    const payload = buildCartItemPayload();
    if (!payload) return;
    const toastId = toast.loading("Adding to budget list...");
    try {
      const created: any = await cartAPI.create(payload);
      const cartItemId = created?.id ?? created?.cart_item_id;
      if (!cartItemId) throw new Error("Could not create the cart item");
      await apiClient.post(DJANGO_BUDGET_V2.marketingBudget(), {
        cartitem: cartItemId,
        budget: budgetId,
      });
      if (movieId) await fetchBudgetLists(movieId);
      toast.success("Added to budget list", { id: toastId });
      onClose();
    } catch (e: any) {
      toast.error(e?.message || "Failed to add to budget list", { id: toastId });
    }
  };

  const handleQuoteRequest = () => {
    if (!projectName.trim() || !adRequirements.trim()) {
      toast.error("Please fill in all fields");
      return;
    }

    toast.success("Quote request submitted successfully!");
    setShowQuoteModal(false);
    setProjectName("");
    setAdRequirements("");
  };

  const isBookDisabled =
    !selectedFormatData ||
    (isMagazine
      ? selectedIssueIds.length === 0
      : selectedBookingDates.length === 0) ||
    (isCustomSelected && selectedCustomDimIdx < 0);

  return {
    state: {
      selectedFormat,
      selectedPosition,
      selectedDays,
      selectedBookingDates,
      selectedDayLabels,
      selectedCustomDimIdx,
      showQuoteModal,
      projectName,
      adRequirements,
      newspaperDetails,
      formats,
      positions,
      dailyPricing,
      deadlines,
      gst,
      specialDays,
      isLoading,
      allCustomDimensions,
      customSentinelFormat,
      nonCustomByCategory,
      isCustomSelected,
      selectedCustomDim,
      selectedFormatData,
      selectedPositionData,
      selectedFormatImages,
      priceSummary,
      isBookDisabled,
      mediaType,
      issuePricing,
      selectedIssueIds,
    },
    actions: {
      setSelectedFormat,
      setSelectedPosition,
      setSelectedCustomDimIdx,
      setShowQuoteModal,
      setProjectName,
      setAdRequirements,
      handleBookingDateToggle,
      handleIssueToggle,
      getIssuePrice,
      handleCompareClick,
      handleSaveClick,
      handleAddToCart,
      handleAddToBudget,
      handleQuoteRequest,
      getDayPrice,
    },
    budgetLists,
  };
}
