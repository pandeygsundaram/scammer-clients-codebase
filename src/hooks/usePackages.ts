// React hooks for package management

import { useState, useEffect, useCallback } from "react";
import { PackageData } from "@/types";
import { packageApi, packageUtils } from "./packages";

// Hook for fetching packages list
export function usePackages(params?: {
  page?: number;
  pageSize?: number;
  search?: string;
  status?: string;
  platform?: string;
}) {
  const [packages, setPackages] = useState<PackageData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    pageSize: 10,
    totalPages: 0,
  });

  const fetchPackages = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await packageApi.getPackages(params);
      setPackages(response.data);
      setPagination({
        total: response.total,
        page: response.page,
        pageSize: response.pageSize,
        totalPages: response.totalPages,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch packages");
    } finally {
      setLoading(false);
    }
  }, [params]);

  useEffect(() => {
    fetchPackages();
  }, [fetchPackages]);

  return {
    packages,
    loading,
    error,
    pagination,
    refetch: fetchPackages,
  };
}

// Hook for managing single package
export function usePackage(id?: string) {
  const [packageData, setPackageData] = useState<PackageData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchPackage = useCallback(async () => {
    if (!id) return;

    try {
      setLoading(true);
      setError(null);
      const response = await packageApi.getPackage(id);
      if (response.success && response.data) {
        setPackageData(response.data);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch package");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchPackage();
  }, [fetchPackage]);

  return {
    package: packageData,
    loading,
    error,
    refetch: fetchPackage,
  };
}

// Hook for package CRUD operations
export function usePackageMutations() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createPackage = useCallback(async (data: PackageData) => {
    try {
      setLoading(true);
      setError(null);

      // Validate before creating
      const validation = packageUtils.validatePackage(data);
      if (!validation.valid) {
        throw new Error(validation.errors.join(", "));
      }

      const response = await packageApi.createPackage(data);
      if (!response.success) {
        throw new Error(response.error || "Failed to create package");
      }

      return response.data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to create package";
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const updatePackage = useCallback(async (id: string, data: Partial<PackageData>) => {
    try {
      setLoading(true);
      setError(null);

      const response = await packageApi.updatePackage(id, data);
      if (!response.success) {
        throw new Error(response.error || "Failed to update package");
      }

      return response.data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to update package";
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const deletePackage = useCallback(async (id: string) => {
    try {
      setLoading(true);
      setError(null);

      const response = await packageApi.deletePackage(id);
      if (!response.success) {
        throw new Error(response.error || "Failed to delete package");
      }

      return true;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to delete package";
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const duplicatePackage = useCallback(async (id: string) => {
    try {
      setLoading(true);
      setError(null);

      const response = await packageApi.duplicatePackage(id);
      if (!response.success) {
        throw new Error(response.error || "Failed to duplicate package");
      }

      return response.data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to duplicate package";
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const toggleStatus = useCallback(async (id: string) => {
    try {
      setLoading(true);
      setError(null);

      const response = await packageApi.toggleStatus(id);
      if (!response.success) {
        throw new Error(response.error || "Failed to toggle status");
      }

      return response.data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to toggle status";
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    createPackage,
    updatePackage,
    deletePackage,
    duplicatePackage,
    toggleStatus,
    loading,
    error,
  };
}

// Hook for package form state management
export function usePackageForm(initialData?: PackageData) {
  const [formData, setFormData] = useState<PackageData>(
    initialData || getDefaultPackageData()
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isDirty, setIsDirty] = useState(false);

  const updateField = useCallback((path: string, value: unknown) => {
    setFormData((prev) => {
      const keys = path.split(".");
      const newData = { ...prev };
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      let current: any = newData;

      for (let i = 0; i < keys.length - 1; i++) {
        current[keys[i]] = { ...current[keys[i]] };
        current = current[keys[i]];
      }

      current[keys[keys.length - 1]] = value;
      return newData;
    });
    setIsDirty(true);
  }, []);

  const validate = useCallback(() => {
    const validation = packageUtils.validatePackage(formData);
    if (!validation.valid) {
      const newErrors: Record<string, string> = {};
      validation.errors.forEach((error, index) => {
        newErrors[`error_${index}`] = error;
      });
      setErrors(newErrors);
      return false;
    }
    setErrors({});
    return true;
  }, [formData]);

  const reset = useCallback(() => {
    setFormData(initialData || getDefaultPackageData());
    setErrors({});
    setIsDirty(false);
  }, [initialData]);

  return {
    formData,
    updateField,
    errors,
    isDirty,
    validate,
    reset,
  };
}

// Hook for handling package export/import
export function usePackageIO() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const exportPackage = useCallback(async (pkg: PackageData, filename?: string) => {
    try {
      setLoading(true);
      setError(null);
      packageUtils.downloadPackageJson(pkg, filename);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to export package";
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  const importPackage = useCallback(async (file: File): Promise<PackageData | null> => {
    try {
      setLoading(true);
      setError(null);
      const data = await packageUtils.importPackageJson(file);
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to import package";
      setError(errorMessage);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    exportPackage,
    importPackage,
    loading,
    error,
  };
}

// Helper function to get default package data
function getDefaultPackageData(): PackageData {
  return {
    name: "New Package",
    price: "325000",
    status: "active",
    description: "Comprehensive multi-platform promotion package",
    platforms: {
      youtube: true,
      meta: true,
      twitter: true,
      linkedin: true,
    },
    repurposing: {
      youtubeToSocials: true,
    },
    youtube: {
      totalVideos: "10",
      unlimitedVideo: true,
      exclusiveInterview: {
        enabled: true,
        description: "In-depth interviews with cast and crew, behind-the-scenes insights",
        min: "40",
        max: "50",
        minCast: "5",
        maxCast: "10",
        count: "3",
      },
      lBands: {
        enabled: true,
        count: "8",
        description: "Promotional L-Band graphics for video corners and branding",
      },
      communityPosts: {
        enabled: true,
        count: "15",
        description: "Engaging community posts with updates, polls, and exclusive content",
      },
    },
    meta: {
      totalPosts: "25",
      postsOnDemand: true,
      stories: {
        enabled: true,
        count: "20",
        description: "Daily Instagram/Facebook stories with BTS, updates, and interactive content",
      },
      feedPosts: {
        enabled: true,
        count: "12",
        description: "High-quality feed posts with professional imagery and engaging captions",
      },
      carouselPosts: {
        enabled: true,
        count: "6",
        description: "Multi-image carousel posts showcasing different aspects of the production",
      },
      reels: {
        enabled: true,
        count: "8",
        duration: "45",
        description: "Short-form video content optimized for Instagram Reels and Facebook",
      },
      threads: {
        enabled: true,
        count: "5",
        description: "Detailed threads for in-depth stories and announcements",
      },
    },
    twitter: {
      totalTweets: "30",
      tweetsOnDemand: true,
      regularTweets: {
        enabled: true,
        count: "25",
        description: "Regular tweets with updates, announcements, and engagement content",
      },
      threads: {
        enabled: true,
        count: "5",
        description: "Detailed Twitter threads for in-depth stories and announcements",
      },
      spaces: {
        enabled: true,
        count: "3",
        duration: "60",
        description: "Live audio conversations with cast, crew, and fans",
      },
    },
    linkedin: {
      totalPosts: "20",
      postsOnDemand: true,
      articles: {
        enabled: true,
        count: "5",
        description: "Thought leadership articles, industry insights, and professional content",
      },
      videoPosts: {
        enabled: true,
        count: "6",
        duration: "3",
        description: "Professional video content, BTS clips, interviews, and promotional videos",
      },
      documentPosts: {
        enabled: true,
        count: "4",
        description: "PDFs, presentations, case studies, and professional reports",
      },
      polls: {
        enabled: true,
        count: "3",
        description: "Engaging polls for audience interaction and feedback",
      },
    },
    timelineEvents: {
      preRelease: {
        muhurtaPooja: true,
        exclusiveInterview: true,
        posterRelease: true,
        audioRelease: false,
        trailerRelease: true,
        premierCelebrityShow: false,
      },
      releaseDay: {
        day1Reactions: true,
        audienceFeedback: true,
      },
      postRelease: {
        day1ShowTheater: true,
        runningSuccessfully: true,
        successMeet: true,
      },
    },
    metaCampaignEvents: {
      preRelease: {
        titleRevealPosts: true,
        characterPosters: true,
        firstLookPosters: true,
        btsSnippets: true,
        countdownPosts: false,
        liveSessionWithCast: false,
      },
      postRelease: {
        successCelebrationPosts: true,
        audienceReactions: true,
        boxOfficeUpdates: true,
        successMeetCoverage: true,
        reviewHighlights: false,
        engagementAnalysis: false,
      },
    },
    twitterCampaignEvents: {
      preRelease: {
        announcementTweets: true,
        countdownThreads: true,
        castIntroductionThreads: true,
        teaserDrops: true,
        liveSpacesSessions: false,
      },
      postRelease: {
        reviewCompilationThreads: true,
        successAnnouncementTweets: true,
        trendingTopicCoverage: true,
        audienceEngagementTweets: true,
        celebrationSpaces: false,
      },
    },
    linkedinCampaignEvents: {
      preRelease: {
        professionalAnnouncementPosts: true,
        thoughtLeadershipArticles: true,
        teaserContent: true,
        industryInsights: false,
      },
      postRelease: {
        successCaseStudies: true,
        professionalTestimonialPosts: true,
        impactReports: true,
        engagementAnalysisReports: false,
      },
    },
  };
}
