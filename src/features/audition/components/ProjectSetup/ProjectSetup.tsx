"use client";

import { useState, useEffect, useRef } from "react";

import { Button } from "@/components/ui/button";
import { Save, Check, AlertCircle } from "lucide-react";
import { projectSetupService } from "@/features/audition/lib/api/audition";
import { FilmTitleSection } from "./sections/FilmTitleSection";
import { ProjectTypeSection } from "./sections/ProjectTypeSection";
import { GenreSection } from "./sections/GenreSection";
import { DescriptionSection } from "./sections/DescriptionSection";
import { IndustrySection } from "./sections/IndustrySection";
import { LanguageSection } from "./sections/LanguageSection";
import { FilmStatusSection } from "./sections/FilmStatusSection";
import { useAuditionStore } from "@/store/useAuditionStore";
import { resolveMovieId } from "@/hooks/useSelectedMovieId";
import ContactDetails from "./sections/ContactDetails";
import toast from "react-hot-toast";
import { formatApiErrors } from "@/features/audition/lib/utils/audition";

// Payload-side length caps for buildProjectSetupForm. Mirror the
// input maxLength values (FilmTitleSection, ContactDetails,
// DescriptionSection). Kept as constants so a limit change here is
// a single-file edit that stays aligned with the UI.
const PROJECT_NAME_MAX = 250;
const PERSON_NAME_MAX = 250;
const PROJECT_DESCRIPTION_MAX = 2000;

function getPrefillDataFromMovie(data: any): Partial<ProjectData> {
  if (!data) return {};

  return {
    filmTitle:
      data?.projectName ??
      data?.project_name ?? // backend response
      data?.title ??
      "", // redux prefill
    projectType: data?.project_type || null,
    genre: data?.category || [],
    projectDescription: data?.description || "",
    industry: data?.film_industry || [],
    directorName: data.director_name || "",
    producerName: data.producer_name || "",
    language: data?.language || [],
    filmStatus: typeof data?.status === "string" ? data?.status : "",
    posterImage:
      data?.image ||
      data?.display_picture ||
      data?.posterUrl ||
      data?.display_image ||
      data?.movie?.image ||
      data?.movie?.display_picture ||
      data?.movie?.posterUrl ||
      data?.movie?.display_image ||
      null,
    customFilmIndustry: data?.custom_film_industry ? data.custom_film_industry.split(",").map((s: string) => s.trim()).filter(Boolean) : [],
    customLanguage: data?.custom_language ? data.custom_language.split(",").map((s: string) => s.trim()).filter(Boolean) : [],
  };
}

export interface ProjectData {
  filmTitle: string;
  // string → API-provided URL (see the initializer + FilmTitleSection);
  // File → a freshly uploaded image; null → none.
  posterImage: string | null | File;
  projectType: { id: string; code: string; name: string } | null; // Store full object
  genre: Array<{ id: string; code: string; name: string }>; // Store full objects
  projectDescription: string;
  industry: Array<{ id: string; code: string; name: string }>; // Store full objects
  language: Array<{ id: string; name: string }>; // Store full objects
  filmStatus: string; // Store id string
  producerName: string;
  directorName: string;
  customFilmIndustry?: string[];
  customLanguage?: string[];
}

interface ProjectSetupProps {
  onProjectSaved?: () => void;
  initialMovie?: any;
}
interface LoadingState {
  projectTypes: boolean;
  genres: boolean;
  statuses: boolean;
  industries: boolean;
  languages: boolean;
  saving: boolean;
}

interface ProjectSetupResponse {
  id: string;
  is_completed: boolean;
  [key: string]: unknown; // backend may send more
}

interface ErrorState {
  projectTypes: string | any;
  genres: string | any;
  statuses: string | any;
  industries: string | any;
  languages: string | any;
  save: string | any;
}

export const FILM_STATUS = [
  { id: "planning", name: "Planning" },
  { id: "script_development", name: "Script Development" },
  { id: "pre_production", name: "Pre Production" },
  { id: "production", name: "Production" },
  { id: "post_production", name: "Post Production" },
  { id: "distribution", name: "Distribution" },
  { id: "released", name: "Released" },
];

export function ProjectSetup({ onProjectSaved, initialMovie }: ProjectSetupProps) {
  const selectMovie = useAuditionStore((state) => state.selectMovie);
  const [projectData, setProjectData] = useState<ProjectData>({
    filmTitle: "",
    posterImage: null,
    projectType: null,
    genre: [],
    projectDescription: "",
    industry: [],
    language: [],
    filmStatus: "",
    producerName: "",
    directorName: "",
  });

  // Visible keys to count towards progress (adjust if you want to exclude/add fields)
  const visibleFieldKeys: (keyof ProjectData)[] = [
    "filmTitle",
    "posterImage",
    "projectType",
    "genre",
    "projectDescription",
    "industry",
    "language",
    "filmStatus",
    "producerName",
    "directorName",
  ];

  // Dynamic counts used in the header
  const completedCount = visibleFieldKeys.filter((key) => {
    const value = projectData[key];
    if (Array.isArray(value)) return value.length > 0;
    if (value === null || value === undefined) return false;
    if (typeof value === "string") return value.trim() !== "";
    return !!value;
  }).length;

  const totalFields = visibleFieldKeys.length;
  const [originalData, setOriginalData] = useState<ProjectData | null>(null);
  const [apiData, setApiData] = useState<any>({});
  const storeMovie = useAuditionStore((state) => state.selectedMovie);
  const selectedMovie = initialMovie || storeMovie;
  const [characterCount, setCharacterCount] = useState(0);
  const [isSaved, setIsSaved] = useState(false);
  const [expandedSections, setExpandedSections] = useState<string[]>([
    "filmTitle",
  ]);

  const [loadingState, setLoadingState] = useState<LoadingState>({
    projectTypes: false,
    genres: false,
    statuses: false,
    industries: false,
    languages: false,
    saving: false,
  });

  const [errorState, setErrorState] = useState<ErrorState>({
    projectTypes: null,
    genres: null,
    statuses: null,
    industries: null,
    languages: null,
    save: null,
  });

  // Check if data has changed from original
  const hasChanges = () => {
    if (!originalData) return true;
    return JSON.stringify(projectData) !== JSON.stringify(originalData);
  };

  useEffect(() => {
    const loadProjectTypes = async () => {
      try {
        setLoadingState((prev) => ({ ...prev, projectTypes: true }));
        const res: any = await projectSetupService.loadProjectTypes();
        // The structure from provided JSON is res.data.results
        const types = res.data?.results || res.results || [];
        console.log("Loaded project types:", types);
        setApiData((prev: any) => ({
          ...prev,
          projectTypes: types,
        }));
      } catch (error: any) {
        const errorMessage = error?.message || "Failed to load project types";
        setErrorState((prev) => ({ ...prev, projectTypes: errorMessage }));
        console.error("Failed to load project types:", error);
      } finally {
        setLoadingState((prev) => ({ ...prev, projectTypes: false }));
      }
    };

    loadProjectTypes();
  }, []);

  // 2. Load genres based on project type change
  useEffect(() => {
    const loadGenres = async () => {
      if (!projectData.projectType) return;

      try {
        setLoadingState((prev) => ({ ...prev, genres: true }));
        setErrorState((prev) => ({ ...prev, genres: null }));

        const typeParam = typeof projectData.projectType === "string"
          ? projectData.projectType
          : (projectData.projectType.code || (projectData.projectType as any).id);

        const res: any = await projectSetupService.loadGenres(
          typeParam,
          false,
        );

        const genres = res.data?.results || res.results || [];
        setApiData((prev: any) => ({
          ...prev,
          genres: genres,
        }));
      } catch (error: any) {
        const errorMessage = error?.message || "Failed to load genres";
        setErrorState((prev) => ({ ...prev, genres: errorMessage }));
        setApiData((prev: any) => ({
          ...prev,
          genres: [],
        }));
        console.error("Failed to load genres:", error);
      } finally {
        setLoadingState((prev) => ({ ...prev, genres: false }));
      }
    };

    loadGenres();
  }, [projectData.projectType]);

  // Industries and languages come from a global master list, not a
  // filtered-by-projectType list. Fetch once on mount instead of
  // re-hitting the API every time the user changes projectType, which
  // both wasted requests and caused the checkbox grid to flicker.
  useEffect(() => {
    const loadIndustries = async () => {
      try {
        setLoadingState((prev) => ({ ...prev, industries: true }));
        setErrorState((prev) => ({ ...prev, industries: null }));

        const res: any = await projectSetupService.loadIndustries(false);

        const industries = res.data?.results || res.results || [];
        setApiData((prev: any) => ({
          ...prev,
          industries: industries,
        }));
      } catch (error: any) {
        const errorMessage = error?.message || "Failed to load industries";
        setErrorState((prev) => ({ ...prev, industries: errorMessage }));
        setApiData((prev: any) => ({
          ...prev,
          industries: [],
        }));
        console.error("Failed to load industries:", error);
      } finally {
        setLoadingState((prev) => ({ ...prev, industries: false }));
      }
    };

    loadIndustries();
    // Empty deps: master list is not project-type-scoped.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 5. Load languages
  useEffect(() => {
    const loadLanguages = async () => {
      try {
        setLoadingState((prev) => ({ ...prev, languages: true }));
        setErrorState((prev) => ({ ...prev, languages: null }));

        const res: any = await projectSetupService.loadLanguages(false);
        const languages = res.data?.results || res.results || [];
        setApiData((prev: any) => ({
          ...prev,
          languages: languages,
        }));
      } catch (error: any) {
        const errorMessage = error?.message || "Failed to load languages";
        setErrorState((prev) => ({ ...prev, languages: errorMessage }));
        setApiData((prev: any) => ({
          ...prev,
          languages: [],
        }));
        console.error("Failed to load languages:", error);
      } finally {
        setLoadingState((prev) => ({ ...prev, languages: false }));
      }
    };

    loadLanguages();
    // Same reason as loadIndustries above.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);


  const lastPrefilledMovieId = useRef<string | null>(null);

  // 6. Prefill form data from selectedMovie (Redux) on mount
  useEffect(() => {
    if (selectedMovie && selectedMovie.id !== lastPrefilledMovieId.current) {
      console.log("Selected movie for prefill:", selectedMovie);
      const prefillData = getPrefillDataFromMovie(selectedMovie);
      const newProjectData = {
        ...prefillData,
      };
      setProjectData((pre) => ({ ...pre, ...newProjectData }));
      // Do NOT merge with the closed-over `projectData` here - the effect
      // deps are [selectedMovie] so `projectData` is stale on any change
      // after the first, and the merge would silently reintroduce the
      // previous prefill's fields into 'originalData'. The unsaved-edits
      // indicator was wrong for anyone who switched movies in the same
      // session. Use the fresh prefill only.
      setOriginalData(newProjectData as ProjectData);
      setCharacterCount(prefillData.projectDescription?.length || 0);
      setIsSaved(true);
      lastPrefilledMovieId.current = selectedMovie.id;
    }
  }, [selectedMovie]);

  // ============ HANDLERS ============

  const updateField = (field: keyof ProjectData, value: any) => {
    setProjectData((prev) => {
      const updated = { ...prev, [field]: value };

      // Reset dependent fields when project type changes
      if (field === "projectType") {
        updated.genre = [];
        updated.filmStatus = "";
      }

      return updated;
    });

    setIsSaved(false);
    setErrorState((prev) => ({ ...prev, save: null }));
  };

  const toggleArrayItem = (field: keyof ProjectData, value: any) => {
    setProjectData((prev) => {
      const current = (prev[field] as any[]) || [];
      const exists = current.some((item) => item.id === value.id);

      return {
        ...prev,
        [field]: exists
          ? current.filter((item: any) => item.id !== value.id)
          : [...current, value],
      };
    });

    setIsSaved(false);
    setErrorState((prev) => ({ ...prev, save: null }));
  };

  const toggleSection = (sectionId: string) => {
    setExpandedSections((prev) =>
      prev.includes(sectionId)
        ? prev.filter((id) => id !== sectionId)
        : [...prev, sectionId],
    );
  };

  const isSectionExpanded = (sectionId: string) =>
    expandedSections.includes(sectionId);

  // Check if section is complete
  const isSectionComplete = (sectionId: string): boolean => {
    switch (sectionId) {
      case "filmTitle":
        return !!projectData.filmTitle;
      case "projectType":
        return !!projectData.projectType; // Works with null check
      case "filmStatus":
        return !!projectData.filmStatus; // Works with null check
      case "genre":
        return projectData.genre && projectData.genre.length > 0;
      case "description":
        return !!projectData.projectDescription;
      case "industry":
        return !!(
          (projectData.industry && projectData.industry.length > 0) ||
          (projectData.customFilmIndustry && projectData.customFilmIndustry.length > 0)
        );
      case "language":
        return !!(
          (projectData.language && projectData.language.length > 0) ||
          (projectData.customLanguage && projectData.customLanguage.length > 0)
        );
      case "production":
        return (
          !!projectData.producerName?.trim() &&
          !!projectData.directorName?.trim()
        );
      default:
        return false;
    }
  };

  function buildProjectSetupForm(data: ProjectData, movieId: string | undefined) {
    const formData = new FormData();

    const validMovieId = movieId || resolveMovieId(selectedMovie);
    if (!selectedMovie?.is_completed && validMovieId && validMovieId !== "undefined") {
      formData.append("movie", validMovieId);
    }
    // Payload-side length cap. The input maxLength attributes already
    // enforce 250 / 2000, but a programmatic prefill (draft hydration,
    // paste-with-newlines that bypasses maxLength, or a URL prefill)
    // can still ship a longer value. Clamp at the FormData boundary
    // so the wire always matches the declared BE column widths.
    if (data.filmTitle !== undefined) formData.append("project_name", (data.filmTitle ?? "").slice(0, PROJECT_NAME_MAX));
    if (data.directorName !== undefined) formData.append("director_name", (data.directorName ?? "").slice(0, PERSON_NAME_MAX));
    if (data.producerName !== undefined) formData.append("producer_name", (data.producerName ?? "").slice(0, PERSON_NAME_MAX));
    if (data.projectType) formData.append("project_type", data.projectType.id);
    if (data.projectDescription !== undefined)
      formData.append("description", (data.projectDescription ?? "").slice(0, PROJECT_DESCRIPTION_MAX));
    if (data.filmStatus && typeof data.filmStatus === "string" && data.filmStatus !== "true" && data.filmStatus !== "false") {
      formData.append("status", data.filmStatus);
    }

    // Multi-value fields - extract IDs
    if (data.genre && data.genre.length > 0) {
      data.genre.forEach((genre) => {
        if (genre?.id) formData.append("category", genre.id);
      });
    }

    if (data.industry && data.industry.length > 0) {
      data.industry.forEach((ind) => {
        if (ind?.id) formData.append("film_industry", ind.id);
      });
    }

    if (data.language && data.language.length > 0) {
      data.language.forEach((lang) => {
        if (lang?.id) formData.append("language", lang.id);
      });
    }

    if (data.customFilmIndustry && data.customFilmIndustry.length > 0) {
      formData.append("custom_film_industry", data.customFilmIndustry.join(","));
    }
    if (data.customLanguage && data.customLanguage.length > 0) {
      formData.append("custom_language", data.customLanguage.join(","));
    }

    if (data.posterImage && data.posterImage instanceof File) {
      formData.append("image", data.posterImage, data.posterImage.name);
    }

    return formData;
  }

  const handleSaveProject = async () => {
    try {
      setLoadingState((prev) => ({ ...prev, saving: true }));
      setErrorState((prev) => ({ ...prev, save: null }));

      // Validate required fields
      if (!projectData.filmTitle) {
        setErrorState((prev) => ({
          ...prev,
          save: "Project name is required",
        }));
        return;
      }

      // if (!selectedMovie?.movie?.id) {
      //   setErrorState((prev) => ({ ...prev, save: "No movie selected" }));
      //   return;
      // }
      // console.log("Saving project for movie ID:", selectedMovie);

      // buildProjectSetupForm expects the MOVIE id, not the setup record id.
      // (When selectedMovie is nested post-completion, `.id` is the setup id.)
      const payload: any = buildProjectSetupForm(
        projectData, // Use the main state
        selectedMovie?.id,
      );
      let response = null;
      if (selectedMovie?.is_completed) {
        console.log("UPDATING...");
        response = await projectSetupService.saveProjectAgain(
          payload,
          selectedMovie?.id,
        );
        toast.success("Project saved");
      } else {
        console.log("FIRST TIME SAVING...");
        response = await projectSetupService.saveProject(payload);
        toast.success("Project saved");
      }

      setOriginalData(projectData);
      setIsSaved(true);

      if (onProjectSaved) {
        onProjectSaved();
      }

      selectMovie(response.data || response);
    } catch (error: any) {
      // Parse Django REST Framework field-level errors if present
      const drf = error?.response?.data || error?.data;
      const errorMessage = formatApiErrors(drf) || error?.message || "Failed to save project. Please try again.";
      setErrorState((prev) => ({ ...prev, save: errorMessage }));
      console.error("Failed to save project:", error);
    } finally {
      setLoadingState((prev) => ({ ...prev, saving: false }));
    }
  };

  return (
    <div className="max-w-6xl font-medium mx-auto">
      {/* Professional Header with Progress */}
      <div className="mb-10">
        <div className="flex items-start border bg-white rounded-2xl shadow-sm justify-between p-5">
          <div>
            <h2 className="flex items-center gap-4 text-slate-900 text-[26px] font-bold tracking-tight leading-tight">
              Project Setup
            </h2>
            <p className="text-[15px] text-slate-500 mt-1 leading-normal font-medium">
              Complete project information for streamlined audition creation
            </p>
          </div>
          {/* Progress Indicator */}
          <div className="text-right bg-slate-50 px-5 py-3 rounded-xl border border-slate-100">
            <div className="text-[24px] font-bold text-[#4880FF] leading-none">
              {completedCount}{" "}
              <span className="text-[14px] font-medium text-slate-400 relative -top-1">
                / {totalFields}
              </span>
            </div>
            <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mt-1">
              fields completed
            </div>
          </div>
        </div>
      </div>

      {/* Error Alert for Save */}
      {errorState.save && (
        <div className="mb-6 p-4 bg-red-50 border border-red-300 rounded-lg flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 mt-0.5 shrink-0" />
          <div>
            <h4 className="text-[14px] font-semibold text-red-900">
              Error Saving Project
            </h4>
            <p className="text-[13px] text-red-700 mt-1">{errorState.save}</p>
          </div>
        </div>
      )}

      {/* Professional Accordion Sections */}
      <div className="space-y-2.5">
        {/* Section 1: Film/Project Name */}
        <FilmTitleSection
          data={projectData}
          onFieldChange={updateField}
          isExpanded={isSectionExpanded("filmTitle")}
          onToggle={() => toggleSection("filmTitle")}
          isComplete={isSectionComplete("filmTitle")}
        />

        {/* Project Type Section */}
        <ProjectTypeSection
          data={projectData}
          onFieldChange={(field, value) => updateField(field, value)}
          isExpanded={isSectionExpanded("projectType")}
          onToggle={() => toggleSection("projectType")}
          isComplete={isSectionComplete("projectType")}
          isLoading={loadingState.projectTypes}
          projectTypes={apiData?.projectTypes}
          error={errorState.projectTypes}
        />

        {/* Genre/Category Section */}
        <GenreSection
          data={projectData}
          onToggleItem={toggleArrayItem}
          isExpanded={isSectionExpanded("genre")}
          onToggle={() => toggleSection("genre")}
          isComplete={isSectionComplete("genre")}
          isLoading={loadingState.genres}
          genres={apiData?.genres}
          error={errorState.genres}
          genreLabel={"Categories"}
          projectType={projectData.projectType}
        />

        {/* Project Description Section */}
        <DescriptionSection
          data={projectData}
          onFieldChange={updateField}
          isExpanded={isSectionExpanded("description")}
          onToggle={() => toggleSection("description")}
          isComplete={isSectionComplete("description")}
          descriptionPlaceholder={
            "Provide a compelling synopsis of your film, including the main plot, themes, and unique selling points..."
          }
          descriptionHint={
            "Describe the story, characters, themes, and what makes this film unique"
          }
        />

        {/* Film Industry Section */}
        <IndustrySection
          data={projectData}
          onToggleItem={toggleArrayItem}
          onFieldChange={updateField}
          isExpanded={isSectionExpanded("industry")}
          onToggle={() => toggleSection("industry")}
          isComplete={isSectionComplete("industry")}
          isLoading={loadingState.industries}
          industries={apiData?.industries}
          error={errorState.industries || undefined}
        />

        {/* Languages Section */}
        <LanguageSection
          data={projectData}
          onToggleItem={toggleArrayItem}
          onFieldChange={updateField}
          isExpanded={isSectionExpanded("language")}
          onToggle={() => toggleSection("language")}
          isComplete={isSectionComplete("language")}
          isLoading={loadingState.languages}
          languages={apiData?.languages}
          error={errorState.languages || undefined}
        />

        {/* Film/Project Status Section */}
        <FilmStatusSection
          data={projectData}
          onFieldChange={(field, value) => updateField(field, value)}
          isExpanded={isSectionExpanded("filmStatus")}
          onToggle={() => toggleSection("filmStatus")}
          isComplete={isSectionComplete("filmStatus")}
          isLoading={loadingState.statuses}
          statuses={FILM_STATUS}
          error={errorState.statuses}
        />

        <ContactDetails
          projectData={projectData}
          updateField={updateField}
          isSectionExpanded={() => isSectionExpanded("production")}
          toggleSection={() => toggleSection("production")}
          isSectionComplete={() => isSectionComplete("production")}
          isLoading={loadingState.statuses}
          error={errorState.statuses}
        />
      </div>

      {/* Save Button */}
      <div className="mt-10 flex items-center justify-between p-6 bg-white border-2 border-slate-200 rounded-2xl shadow-sm">
        <div>
          <h3 className="text-[16px] font-semibold text-slate-900 leading-snug">
            Ready to save your project?
          </h3>
          <p className="text-[13px] text-slate-600 mt-1 leading-relaxed">
            Your project information will be saved and used for creating
            auditions
          </p>
        </div>
        <Button
          onClick={handleSaveProject}
          disabled={loadingState.saving || !hasChanges()}
          className={`h-12 px-8 text-[15px] font-medium shadow-lg transition-all ${isSaved && !hasChanges()
            ? "bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/25"
            : "bg-linear-to-r from-[#4880FF] to-[#4880FF] hover:from-[#3a66cc] hover:to-[#3a66cc] shadow-[#4880FF]/25"
            }`}
        >
          {isSaved && !hasChanges() ? (
            <>
              <Check className="w-5 h-5 mr-2" />
              Saved Successfully
            </>
          ) : loadingState.saving ? (
            <>
              <div className="w-5 h-5 mr-2 border-2 border-white border-t-transparent rounded-full animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="w-5 h-5 mr-2" />
              Save Project
            </>
          )}
        </Button>
      </div>
    </div>
  );
}

