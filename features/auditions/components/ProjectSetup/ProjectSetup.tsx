"use client";

import { useState, useEffect, useRef } from "react";
import { useAppSelector } from "@/shared/store/hooks";
import { Button } from "../ui/button";
import { Film, Save, Check, AlertCircle } from "lucide-react";
import { projectSetupService } from "@/features/auditions/lib/api/audition";
import { FilmTitleSection } from "./sections/FilmTitleSection";
import { ProjectTypeSection } from "./sections/ProjectTypeSection";
import { GenreSection } from "./sections/GenreSection";
import { DescriptionSection } from "./sections/DescriptionSection";
import { IndustrySection } from "./sections/IndustrySection";
import { LanguageSection } from "./sections/LanguageSection";
import { FilmStatusSection } from "./sections/FilmStatusSection";
import { unknown } from "zod";

// Prefill form data from selectedMovie (Redux)
function getPrefillDataFromMovie(data: any): Partial<ProjectData> {
  if (!data) return {};

  return {
    filmTitle: data.project_name || "",
    projectType: data.project_type || { id: "", code: "", name: "" },
    genre: data.category || [],
    projectDescription: data.description || "",
    industry: data.film_industry || [],
    language: data.language || [],
    filmStatus: data.status,
    posterImage: data.image,
  };
}

export interface ProjectData {
  filmTitle: string;
  posterImage: null | File;
  projectType: { id: string; code: string; name: string } | null; // Store full object
  genre: Array<{ id: string; code: string; name: string }>; // Store full objects
  projectDescription: string;
  industry: Array<{ id: string; code: string; name: string }>; // Store full objects
  language: Array<{ id: string; name: string }>; // Store full objects
  filmStatus: unknown; // Store full object
}

interface ProjectSetupProps {
  onProjectSaved?: () => void;
}

interface ApiData {
  projectTypes: string[];
  genres: string[];
  statuses: string[];
  industries: string[];
  languages: string[];
  genreLabel: string;
  statusLabel: string;
  descriptionPlaceholder: string;
  descriptionHint: string;
}

interface LoadingState {
  projectTypes: boolean;
  genres: boolean;
  statuses: boolean;
  industries: boolean;
  languages: boolean;
  saving: boolean;
}

interface ErrorState {
  projectTypes: string | null;
  genres: string | null;
  statuses: string | null;
  industries: string | null;
  languages: string | null;
  save: string | null;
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

export function ProjectSetup({ onProjectSaved }: ProjectSetupProps) {
  const [projectData, setProjectData] = useState<ProjectData>({
    filmTitle: "",
    posterImage: null,
    projectType: null,
    genre: [],
    projectDescription: "",
    industry: [],
    language: [],
    filmStatus: null,
  });

  const [originalData, setOriginalData] = useState<ProjectData | null>(null);
  const [apiData, setApiData] = useState([]);
  // const fileInputRef = useRef<HTMLInputElement>(null);
  // const [imagePreview, setImagePreview] = useState<string>("");
  // const [uploadingImage, setUploadingImage] = useState(false);
  const selectedMovie = useAppSelector((state) => state.audition.selectedMovie);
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
        // setLoadingState((prev) => ({ ...prev, projectTypes: true }));
        // setErrorState((prev) => ({ ...prev, projectTypes: null }));

        const res = await projectSetupService.loadProjectTypes();
        const types = res.results || [];
        console.log(types, "Loaded project types:");
        setApiData((prev) => ({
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

        // const projectTypeParam = projectData.projectType;

        const res = await projectSetupService.loadGenres(
          projectData.projectType.code,
          false,
        );

        const genres = res.results || [];
        setApiData((prev) => ({
          ...prev,
          genres: genres,
        }));

        // Reset genre selection when project type changes
        setProjectData((prev) => ({
          ...prev,
          genre: [],
        }));
      } catch (error: any) {
        const errorMessage = error?.message || "Failed to load genres";
        setErrorState((prev) => ({ ...prev, genres: errorMessage }));
        setApiData((prev) => ({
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

  // 3. Load statuses based on project type change
  // useEffect(() => {
  //   const loadStatuses = async () => {
  //     if (!projectData.projectType) return;

  //     try {
  //       setLoadingState((prev) => ({ ...prev, statuses: true }));
  //       setErrorState((prev) => ({ ...prev, statuses: null }));

  //       const projectTypeParam = projectData.projectType;

  //       const res = await api.getWithParams(
  //         "/audition-projects/audition-status/",
  //         {
  //           project_type: projectTypeParam,
  //         },
  //       );

  //       const statuses = Array.isArray(res) ? res : res.data || [];
  //       setApiData((prev) => ({
  //         ...prev,
  //         statuses: statuses,
  //         statusLabel: res.statusLabel || "Project Status",
  //       }));

  //       // Set default status to first option
  //       if (statuses.length > 0) {
  //         setProjectData((prev) => ({
  //           ...prev,
  //           filmStatus: statuses[0],
  //         }));
  //       }
  //     } catch (error: any) {
  //       const errorMessage = error?.message || "Failed to load statuses";
  //       setErrorState((prev) => ({ ...prev, statuses: errorMessage }));
  //       setApiData((prev) => ({
  //         ...prev,
  //         statuses: [],
  //       }));
  //       console.error("Failed to load statuses:", error);
  //     } finally {
  //       setLoadingState((prev) => ({ ...prev, statuses: false }));
  //     }
  //   };

  //   loadStatuses();
  // }, [projectData.projectType]);

  // 4. Load industries

  useEffect(() => {
    const loadIndustries = async () => {
      try {
        setLoadingState((prev) => ({ ...prev, industries: true }));
        setErrorState((prev) => ({ ...prev, industries: null }));

        const res = await projectSetupService.loadIndustries(false);

        const industries = res.results || [];
        setApiData((prev) => ({
          ...prev,
          industries: industries,
        }));
      } catch (error: any) {
        const errorMessage = error?.message || "Failed to load industries";
        setErrorState((prev) => ({ ...prev, industries: errorMessage }));
        setApiData((prev) => ({
          ...prev,
          industries: [],
        }));
        console.error("Failed to load industries:", error);
      } finally {
        setLoadingState((prev) => ({ ...prev, industries: false }));
      }
    };

    loadIndustries();
  }, [projectData.projectType]);

  // 5. Load languages
  useEffect(() => {
    const loadLanguages = async () => {
      try {
        setLoadingState((prev) => ({ ...prev, languages: true }));
        setErrorState((prev) => ({ ...prev, languages: null }));

        const res = await projectSetupService.loadLanguages(false);
        const languages = res.results || [];
        console.log(languages, "Loaded languages:");
        setApiData((prev) => ({
          ...prev,
          languages: languages,
        }));
      } catch (error: any) {
        const errorMessage = error?.message || "Failed to load languages";
        setErrorState((prev) => ({ ...prev, languages: errorMessage }));
        setApiData((prev) => ({
          ...prev,
          languages: [],
        }));
        console.error("Failed to load languages:", error);
      } finally {
        setLoadingState((prev) => ({ ...prev, languages: false }));
      }
    };

    loadLanguages();
  }, [projectData.projectType]);

  // 6. Prefill form data from selectedMovie (Redux) on mount
  useEffect(() => {
    console.log("Selected movie for prefill:", selectedMovie);
    if (selectedMovie) {
      const prefillData = getPrefillDataFromMovie(selectedMovie);
      const newProjectData = {
        ...prefillData,
      };
      setProjectData((pre) => ({ ...pre, ...newProjectData }));
      setOriginalData((pre) => ({ ...pre, ...newProjectData }));
      setCharacterCount(prefillData.projectDescription?.length || 0);
      setIsSaved(true);
    }
  }, [selectedMovie]);

  // ============ HANDLERS ============

  const updateField = (field: keyof ProjectData, value: any) => {
    setProjectData((prev) => {
      const updated = { ...prev, [field]: value };

      // Reset dependent fields when project type changes
      if (field === "projectType") {
        updated.genre = [];
        updated.filmStatus = { id: "", name: "" };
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
        return projectData.industry && projectData.industry.length > 0;
      case "language":
        return projectData.language && projectData.language.length > 0;
      default:
        return false;
    }
  };

  // const handleSaveProject = async () => {
  //   try {
  //     setLoadingState((prev) => ({ ...prev, saving: true }));
  //     setErrorState((prev) => ({ ...prev, save: null }));

  //     const response = await api.post(
  //       "/audition-projects/project-setup/",
  //       projectData,
  //     );
  //     console.log(response, "Save project response:");
  //     localStorage.setItem("projectData", JSON.stringify(projectData));
  //     setOriginalData(projectData);
  //     setIsSaved(true);

  //     if (onProjectSaved) {
  //       onProjectSaved();
  //     }

  //     console.log("Project saved successfully:", response);
  //   } catch (error: any) {
  //     const errorMessage =
  //       error?.message || "Failed to save project. Please try again.";
  //     setErrorState((prev) => ({ ...prev, save: errorMessage }));
  //     console.error("Failed to save project:", error);
  //   } finally {
  //     setLoadingState((prev) => ({ ...prev, saving: false }));
  //   }
  // };

  // function buildProjectSetupForm(data: ProjectData, movieId: string) {
  //   const formData = new FormData();

  //   // 🔹 Single value fields
  //   formData.append("movie", movieId);
  //   formData.append("project_name", data.filmTitle);
  //   formData.append("project_type", data.projectType);
  //   formData.append("description", data.projectDescription);
  //   formData.append("status", data.filmStatus);

  //   // 🔹 Multi-value fields (repeat SAME key)
  //   data.genre.forEach((id) => {
  //     formData.append("category", id);
  //   });

  //   data.industry.forEach((id) => {
  //     formData.append("film_industry", id);
  //   });

  //   data.language.forEach((id) => {
  //     formData.append("language", id);
  //   });

  //   // 🔹 File
  //   if (data.posterImage) {
  //     formData.append("image", data.posterImage);
  //   }

  //   return formData;
  // }

  // const handleSaveProject = async () => {
  //   try {
  //     setLoadingState((prev) => ({ ...prev, saving: true }));
  //     setErrorState((prev) => ({ ...prev, save: null }));

  //     const payload = buildProjectSetupForm(
  //       projectDataCodes,
  //       selectedMovie?.id,
  //     );
  //     console.log("Payload to be sent:");
  //     for (const pair of payload.entries()) {
  //       console.log(pair[0], pair[1]);
  //     }

  //     const response = await api.uploadFile(
  //       "/audition-projects/project-setup/",
  //       payload,
  //     );
  //     console.log(response, "Save project response:");
  //     localStorage.setItem("projectData", JSON.stringify(projectData));
  //     localStorage.setItem("projectDataCode", JSON.stringify(projectDataCodes));
  //     setOriginalData(projectData);
  //     setIsSaved(true);
  //     if (onProjectSaved) {
  //       onProjectSaved();
  //     }

  //     console.log("Project saved successfully:", response);
  //   } catch (error: any) {
  //     const errorMessage =
  //       error?.message || "Failed to save project. Please try again.";
  //     setErrorState((prev) => ({ ...prev, save: errorMessage }));
  //     console.error("Failed to save project:", error);
  //   } finally {
  //     setLoadingState((prev) => ({ ...prev, saving: false }));
  //   }
  // };

  function buildProjectSetupForm(data: ProjectData, movieId: string) {
    const formData = new FormData();

    if (movieId) formData.append("movie", movieId);
    if (data.filmTitle) formData.append("project_name", data.filmTitle);
    if (data.projectType) formData.append("project_type", data.projectType.id); // Extract ID
    if (data.projectDescription)
      formData.append("description", data.projectDescription);
    if (data.filmStatus) formData.append("status", data.filmStatus.id); // Extract ID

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

      if (!selectedMovie?.id) {
        setErrorState((prev) => ({ ...prev, save: "No movie selected" }));
        return;
      }

      const payload = buildProjectSetupForm(
        projectData, // Use the main state
        selectedMovie.id,
      );

      // Log FormData for debugging
      // console.log("FormData contents:");
      // for (const [key, value] of payload.entries()) {
      //   if (value instanceof File) {
      //     console.log(
      //       `${key}: [File] ${value.name} (${value.size} bytes, ${value.type})`,
      //     );
      //   } else {
      //     console.log(`${key}: ${value}`);
      //   }
      // }

      const response = await projectSetupService.saveProject(payload);

      setOriginalData(projectData);
      setIsSaved(true);

      if (onProjectSaved) {
        onProjectSaved();
      }

      console.log("Project saved successfully:", response);
    } catch (error: any) {
      const errorMessage =
        error?.message || "Failed to save project. Please try again.";
      setErrorState((prev) => ({ ...prev, save: errorMessage }));
      console.error("Failed to save project:", error);
    } finally {
      setLoadingState((prev) => ({ ...prev, saving: false }));
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      {/* Professional Header with Progress */}
      <div className="mb-10">
        <div className="flex items-start justify-between bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div>
            <h2 className="flex items-center gap-4 text-slate-900 text-[26px] font-bold tracking-tight leading-tight">
              <div className="flex items-center justify-center w-12 h-12 bg-gradient-to-br from-[#4880FF] to-[#3a66cc] rounded-2xl shadow-lg shadow-[#4880FF]/25 ring-1 ring-white/50">
                <Film className="w-6 h-6 text-white" />
              </div>
              Project Setup
            </h2>
            <p className="text-[15px] text-slate-500 mt-1 ml-[64px] leading-normal font-medium">
              Complete project information for streamlined audition creation
            </p>
          </div>
          {/* Progress Indicator */}
          <div className="text-right bg-slate-50 px-5 py-3 rounded-xl border border-slate-100">
            <div className="text-[24px] font-bold text-[#4880FF] leading-none">
              {
                Object.keys(projectData).filter((key) => {
                  const value = projectData[key as keyof ProjectData];
                  return Array.isArray(value) ? value.length > 0 : !!value;
                }).length
              }{" "}
              <span className="text-[14px] font-medium text-slate-400 relative -top-1">
                / 11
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
          <AlertCircle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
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
          projectType={projectData.projectType}
        />

        {/* Project Description Section */}
        <DescriptionSection
          data={projectData}
          onFieldChange={updateField}
          isExpanded={isSectionExpanded("description")}
          onToggle={() => toggleSection("description")}
          isComplete={isSectionComplete("description")}
          characterCount={characterCount}
          descriptionPlaceholder={apiData?.descriptionPlaceholder}
          descriptionHint={apiData?.descriptionHint}
        />

        {/* Film Industry Section */}
        <IndustrySection
          data={projectData}
          onToggleItem={toggleArrayItem}
          isExpanded={isSectionExpanded("industry")}
          onToggle={() => toggleSection("industry")}
          isComplete={isSectionComplete("industry")}
          isLoading={loadingState.industries}
          industries={apiData?.industries}
          error={errorState.industries}
        />

        {/* Languages Section */}
        <LanguageSection
          data={projectData}
          onToggleItem={toggleArrayItem}
          isExpanded={isSectionExpanded("language")}
          onToggle={() => toggleSection("language")}
          isComplete={isSectionComplete("language")}
          isLoading={loadingState.languages}
          languages={apiData?.languages}
          error={errorState.languages}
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
          className={`h-12 px-8 text-[15px] font-medium shadow-lg transition-all ${
            isSaved && !hasChanges()
              ? "bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/25"
              : "bg-gradient-to-r from-[#4880FF] to-[#4880FF] hover:from-[#3a66cc] hover:to-[#3a66cc] shadow-[#4880FF]/25"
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
