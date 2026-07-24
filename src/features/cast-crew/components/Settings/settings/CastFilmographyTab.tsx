"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Camera,
  Drama,
  ExternalLink,
  Eye,
  Film,
  Image as ImageIcon,
  Info,
  LayoutGrid,
  List as ListIcon,
  Pencil,
  Plus,
  Trash2,
  Tv,
  X,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { TextField } from "@/features/cast-crew/custom-ui/TextField";
import { SelectField } from "@/features/cast-crew/custom-ui/SelectField";
import { api } from "@/lib/api/client";
import { cn } from "@/lib/utils";
import toast from "react-hot-toast";
import type { CrewProject } from "./ProjectFilmography";

interface CastFilmographyTabProps {
  projects: CrewProject[];
  setProjects: (projects: CrewProject[]) => void;
  fetchProjects: () => Promise<unknown>;
}

type ViewMode = "grid" | "list";
type LookupOption = { id: string; name: string };

interface CreditFormState {
  id?: string;
  category: string;
  month: string;
  year: string;
  title: string;
  role: string;
  characterName: string;
  productionVenueDirector: string;
  projectLink: string;
  statsViews: string;
  posterFile: File | null;
  posterPreview: string | null;
  existingImage?: string | null;
}

const EMPTY_FORM: CreditFormState = {
  category: "",
  month: "",
  year: String(new Date().getFullYear()),
  title: "",
  role: "",
  characterName: "",
  productionVenueDirector: "",
  projectLink: "",
  statsViews: "",
  posterFile: null,
  posterPreview: null,
  existingImage: null,
};

const MONTHS: LookupOption[] = [
  "JAN", "FEB", "MAR", "APR", "MAY", "JUN",
  "JUL", "AUG", "SEP", "OCT", "NOV", "DEC",
].map((m) => ({ id: m, name: m }));

// Expand the stored 3-letter month code (e.g. "OCT") to the full
// uppercase name the list view's date block shows (e.g. "OCTOBER").
const MONTH_FULL: Record<string, string> = {
  JAN: "JANUARY", FEB: "FEBRUARY", MAR: "MARCH", APR: "APRIL",
  MAY: "MAY", JUN: "JUNE", JUL: "JULY", AUG: "AUGUST",
  SEP: "SEPTEMBER", OCT: "OCTOBER", NOV: "NOVEMBER", DEC: "DECEMBER",
};
const monthFull = (m?: string): string =>
  m ? (MONTH_FULL[m.toUpperCase()] ?? m.toUpperCase()) : "";

// Category (role) options. Mirrors the `filmography_data` seeder on the BE -
// these are only a fallback for when the lookup call fails; the real rows
// (with their UUIDs) come from `?context=filmography`.
const ROLE_FALLBACK: LookupOption[] = [
  "Lead Role",
  "Parallel Lead",
  "Hero",
  "Heroine",
  "Supporting Role",
  "Character Role",
  "Villain / Antagonist",
  "Comedian",
  "Master Child Artist",
  "Junior Artist",
  "Featured Extra",
  "Special Appearance",
  "Voice Artist",
  "Action Performer",
  "Dancer",
  "Body Double / Stand in",
  "Others",
].map((name) => ({ id: name, name }));

// Project Type options - also mirrors the BE seeder.
const CATEGORY_FALLBACK: LookupOption[] = [
  "Feature Film",
  "Web Series",
  "Short Film",
  "Commercial",
  "Documentary",
  "Television",
].map((name) => ({ id: name, name }));

// Maps a category display name to a lucide icon. Falls back to Film so
// unknown categories still render a chip rather than blanking.
function iconForCategory(name: string) {
  const n = name.toLowerCase();
  if (n.includes("tv") || n.includes("television")) return Tv;
  if (n.includes("short")) return Camera;
  if (n.includes("theater") || n.includes("theatre")) return Drama;
  return Film;
}

export function CastFilmographyTab({
  projects,
  setProjects,
  fetchProjects,
}: CastFilmographyTabProps) {
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [categories, setCategories] = useState<LookupOption[]>(CATEGORY_FALLBACK);
  const [roles, setRoles] = useState<LookupOption[]>(ROLE_FALLBACK);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState<CreditFormState>(EMPTY_FORM);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    fetchProjects();
    loadCategories();
    loadRoles();
  }, []);

  // Lookup endpoints wrap their results inside `{ status, data: { results } }`.
  // Probe the wrapped path first, then fall back to the older flat shapes.
  const unwrap = (res: any): any[] => {
    if (Array.isArray(res?.data?.results)) return res.data.results;
    if (Array.isArray(res?.results)) return res.results;
    if (Array.isArray(res?.data)) return res.data;
    if (Array.isArray(res)) return res;
    return [];
  };

  const loadCategories = async () => {
    try {
      const res: any = await api.get(
        "/audition-projects/project-type/?paginate=False&context=filmography",
      );
      const list = unwrap(res);
      if (list.length > 0) {
        // UUID as the persisted id, name as the human label. BE expects
        // the UUID on POST/PATCH `category`.
        setCategories(list.map((p: any) => ({ id: p.id, name: p.name })));
      }
    } catch (err) {
      // Hardcoded fallback already set as initial state.
    }
  };

  const loadRoles = async () => {
    try {
      const res: any = await api.get(
        "/audition-projects/role-category/?paginate=False&context=filmography",
      );
      const list = unwrap(res);
      if (list.length > 0) {
        // Same pattern: UUID as id, name as label.
        setRoles(list.map((r: any) => ({ id: r.id, name: r.name })));
      }
    } catch (err) {
      // Hardcoded fallback already set.
    }
  };

  /* ---- Group projects by category ---- */
  const groupedProjects = useMemo(() => {
    const groups: Record<string, CrewProject[]> = {};
    projects.forEach((p) => {
      const cat = p.projectType || "Other";
      if (!groups[cat]) groups[cat] = [];
      groups[cat].push(p);
    });
    // Sort each group by year desc.
    Object.values(groups).forEach((arr) =>
      arr.sort((a, b) => Number(b.year ?? 0) - Number(a.year ?? 0)),
    );
    return groups;
  }, [projects]);

  /* ---- Dialog handlers ---- */

  const openAddDialog = () => {
    setForm(EMPTY_FORM);
    setDialogOpen(true);
  };

  // Resolves a display name to the matching option's UUID. Used when
  // editing a project whose `projectTypeId` / `roleCategoryId` weren't
  // captured by an older GET mapping.
  const resolveId = (
    name: string,
    options: LookupOption[],
  ): string =>
    options.find((o) => o.name.toLowerCase() === name.toLowerCase())?.id ?? "";

  const openEditDialog = (project: CrewProject) => {
    setForm({
      id: project.id,
      // Prefer the BE-captured UUID. Fall back to looking up the UUID
      // by the display name (works once the categories/roles lookups
      // have loaded). Last resort: use the name string itself — the
      // Select will show the placeholder rather than an invalid value.
      category:
        project.projectTypeId ||
        resolveId(project.projectType ?? "", categories),
      month: project.month ?? "",
      year: project.year ?? "",
      title: project.title ?? "",
      role:
        project.roleCategoryId ||
        resolveId(project.roleCategory ?? "", roles),
      characterName: project.role ?? "",
      productionVenueDirector: project.productionHouse ?? "",
      projectLink: project.platform ?? "",
      statsViews: project.description ?? "",
      posterFile: null,
      posterPreview: null,
      existingImage: project.image ?? null,
    });
    setDialogOpen(true);
  };

  const handlePosterPick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      toast.error("Poster must be under 10MB");
      return;
    }
    setForm((s) => ({
      ...s,
      posterFile: file,
      posterPreview: URL.createObjectURL(file),
    }));
  };

  const buildPayload = (state: CreditFormState) => {
    const fd = new FormData();
    fd.append("project_title", state.title);
    if (state.category) fd.append("category", state.category);
    if (state.month) fd.append("month", state.month);
    if (state.year) fd.append("year", state.year);
    if (state.role) fd.append("role_category", state.role);
    if (state.characterName)
      fd.append("character_name", state.characterName);
    if (state.productionVenueDirector)
      fd.append("production", state.productionVenueDirector);
    if (state.projectLink) fd.append("project_link", state.projectLink);
    if (state.statsViews) fd.append("stats", state.statsViews);
    if (state.posterFile) fd.append("image", state.posterFile);
    return fd;
  };

  const handleSave = async () => {
    if (!form.category) return toast.error("Category is required");
    if (!form.year.trim()) return toast.error("Year is required");
    if (!form.title.trim()) return toast.error("Project title is required");
    if (!form.role) return toast.error("Role is required");
    if (!form.characterName.trim())
      return toast.error("Character name is required");

    setIsSaving(true);
    try {
      const fd = buildPayload(form);
      if (form.id) {
        await api.uploadPatch(`/accounts/filmography/${form.id}/`, fd);
        toast.success("Credit updated");
      } else {
        await api.uploadFile("/accounts/filmography/", fd);
        toast.success("Credit added");
      }
      await fetchProjects();
      setDialogOpen(false);
      setForm(EMPTY_FORM);
    } catch (err: any) {
      console.error("Credit save failed", err);
      toast.error(err?.message || "Couldn't save the credit. Try again.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this credit? This can't be undone.")) return;
    try {
      await api.delete(`/accounts/filmography/${id}/`);
      setProjects(projects.filter((p) => p.id !== id));
      toast.success("Credit deleted");
    } catch (err) {
      console.error("Credit delete failed", err);
      toast.error("Couldn't delete. Try again.");
    }
  };

  const totalCount = projects.length;

  return (
    <div className="space-y-6">
      {/* Header row */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-2">
          <h2 className="text-xl font-bold text-zinc-900 tracking-tight">
            Credits &amp; Experience
          </h2>
          <Info className="w-4 h-4 text-zinc-400" />
        </div>
        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-lg border border-zinc-200 bg-white p-0.5">
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              aria-pressed={viewMode === "grid"}
              className={cn(
                "px-2.5 py-1.5 rounded-md transition-colors",
                viewMode === "grid"
                  ? "bg-zinc-100 text-zinc-900"
                  : "text-zinc-400 hover:text-zinc-700",
              )}
              aria-label="Grid view"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              aria-pressed={viewMode === "list"}
              className={cn(
                "px-2.5 py-1.5 rounded-md transition-colors",
                viewMode === "list"
                  ? "bg-zinc-100 text-zinc-900"
                  : "text-zinc-400 hover:text-zinc-700",
              )}
              aria-label="List view"
            >
              <ListIcon className="w-4 h-4" />
            </button>
          </div>
          <Button
            type="button"
            onClick={openAddDialog}
            className="h-10 bg-[#2D6BE3] hover:bg-[#245AC4] text-white font-semibold rounded-xl px-4 gap-1.5"
          >
            <Plus className="w-4 h-4" />
            Add Credit
          </Button>
        </div>
      </div>

      {/* Empty state */}
      {totalCount === 0 ? (
        <Card className="border-zinc-200 rounded-2xl shadow-sm bg-white px-6 py-12 text-center">
          <Film className="w-10 h-10 text-zinc-300 mx-auto mb-3" />
          <p className="text-sm font-medium text-zinc-500">
            No credits yet. Click &quot;Add Credit&quot; to get started.
          </p>
        </Card>
      ) : (
        <div className="space-y-8">
          {Object.entries(groupedProjects).map(([category, items]) => (
            <section key={category} className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CategoryIcon category={category} />
                  <h3 className="text-base font-bold text-zinc-900 tracking-tight">
                    {category}
                  </h3>
                </div>
                <span className="text-xs text-zinc-500">
                  {items.length} {items.length === 1 ? "Credit" : "Credits"}
                </span>
              </div>

              {viewMode === "grid" ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                  {items.map((p) => (
                    <GridCard
                      key={p.id}
                      project={p}
                      category={category}
                      onEdit={() => openEditDialog(p)}
                      onDelete={() => handleDelete(p.id)}
                    />
                  ))}
                </div>
              ) : (
                <div className="space-y-3">
                  {items.map((p) => (
                    <ListRow
                      key={p.id}
                      project={p}
                      category={category}
                      onEdit={() => openEditDialog(p)}
                      onDelete={() => handleDelete(p.id)}
                    />
                  ))}
                </div>
              )}
            </section>
          ))}
        </div>
      )}

      {/* Add / Edit dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        {/* `[&>button]:hidden` suppresses DialogContent's built-in
            top-right close button — we render our own in the header below,
            so without this there were two × buttons. */}
        <DialogContent className="max-w-4xl p-0 bg-white rounded-2xl overflow-hidden [&>button]:hidden">
          <div className="px-6 py-5 flex items-start justify-between border-b border-zinc-100">
            <div>
              <DialogTitle className="text-lg font-bold text-zinc-900 tracking-tight">
                {form.id ? "Edit Credit" : "Add New Credit"}
              </DialogTitle>
              <DialogDescription className="text-sm text-zinc-500 mt-0.5">
                Add details about your project to showcase your experience.
              </DialogDescription>
            </div>
            <button
              type="button"
              onClick={() => setDialogOpen(false)}
              className="p-1 text-zinc-400 hover:text-zinc-700"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="px-6 pb-6 space-y-5 max-h-[75vh] overflow-y-auto">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-x-6 gap-y-5">
              <div className="sm:col-span-6">
                <SelectField
                  label="Project Type"
                  required
                  options={categories}
                  value={form.category}
                  onValueChange={(v) => setForm((s) => ({ ...s, category: v }))}
                  placeholder="Select project type"
                />
              </div>
              <div className="sm:col-span-3">
                <SelectField
                  label="Month"
                  options={MONTHS}
                  value={form.month}
                  onValueChange={(v) => setForm((s) => ({ ...s, month: v }))}
                  placeholder="MMM"
                />
              </div>
              <div className="sm:col-span-3">
                <TextField
                  label="Year"
                  required
                  type="number"
                  placeholder="2026"
                  value={form.year}
                  onChange={(e) =>
                    setForm((s) => ({ ...s, year: e.target.value }))
                  }
                />
              </div>
            </div>

            <TextField
              label="Project Title"
              required
              placeholder="e.g. The Dark Knight"
              value={form.title}
              onChange={(e) =>
                setForm((s) => ({ ...s, title: e.target.value }))
              }
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5">
              <SelectField
                label="Category"
                required
                options={roles}
                value={form.role}
                onValueChange={(v) => setForm((s) => ({ ...s, role: v }))}
                placeholder="Select category"
              />
              <TextField
                label="Role / Character Name"
                required
                placeholder="e.g. Joker"
                value={form.characterName}
                onChange={(e) =>
                  setForm((s) => ({ ...s, characterName: e.target.value }))
                }
              />
              <TextField
                label="Production House"
                placeholder="e.g. Warner Bros"
                value={form.productionVenueDirector}
                onChange={(e) =>
                  setForm((s) => ({
                    ...s,
                    productionVenueDirector: e.target.value,
                  }))
                }
              />
              <div>
                <label className="text-sm font-semibold text-zinc-700 block mb-1.5">
                  Project Link (Optional)
                </label>
                <div className="relative">
                  <ExternalLink className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none" />
                  <input
                    type="url"
                    value={form.projectLink}
                    onChange={(e) =>
                      setForm((s) => ({ ...s, projectLink: e.target.value }))
                    }
                    placeholder="https://..."
                    className="w-full h-11 pl-9 pr-3 rounded-xl border border-zinc-200 bg-zinc-50/50 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-[#007FFF] focus:ring-2 focus:ring-[#007FFF]/10 focus:bg-white transition-all"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="text-sm font-semibold text-zinc-700 block mb-1.5">
                Stats / Views (Optional)
              </label>
              <div className="relative">
                <Eye className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none" />
                <input
                  type="text"
                  value={form.statsViews}
                  onChange={(e) =>
                    setForm((s) => ({ ...s, statsViews: e.target.value }))
                  }
                  placeholder="e.g. 1M Views"
                  className="w-full h-11 pl-9 pr-3 rounded-xl border border-zinc-200 bg-zinc-50/50 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-[#007FFF] focus:ring-2 focus:ring-[#007FFF]/10 focus:bg-white transition-all"
                />
              </div>
            </div>

            {/* Poster upload */}
            <PosterUpload
              previewSrc={form.posterPreview ?? form.existingImage ?? null}
              onPick={handlePosterPick}
              onClear={() =>
                setForm((s) => ({
                  ...s,
                  posterFile: null,
                  posterPreview: null,
                  existingImage: null,
                }))
              }
            />
          </div>

          <div className="px-6 py-4 flex items-center justify-end gap-3 border-t border-zinc-100 bg-zinc-50/30">
            <Button
              type="button"
              variant="outline"
              onClick={() => setDialogOpen(false)}
              disabled={isSaving}
              className="h-10 border-zinc-200 text-zinc-900 font-semibold rounded-xl px-5"
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleSave}
              disabled={isSaving}
              className="h-10 bg-[#2D6BE3] hover:bg-[#245AC4] text-white font-semibold rounded-xl px-5"
            >
              {isSaving ? "Saving..." : form.id ? "Save Changes" : "Add Credit"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/* -------------------------------------------------------------------- */
/* Category icon — small blue-tinted chip */
/* -------------------------------------------------------------------- */
function CategoryIcon({ category }: { category: string }) {
  const Icon = iconForCategory(category);
  return (
    <span className="inline-flex w-7 h-7 items-center justify-center rounded-md bg-blue-50 text-[#007FFF]">
      <Icon className="w-4 h-4" />
    </span>
  );
}

/* -------------------------------------------------------------------- */
/* Grid card */
/* -------------------------------------------------------------------- */
function GridCard({
  project,
  category,
  onEdit,
  onDelete,
}: {
  project: CrewProject;
  category: string;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="group relative">
      <div className="aspect-3/4 relative rounded-xl overflow-hidden border border-zinc-200 bg-zinc-100">
        {project.image ? (
          <img
            src={project.image}
            alt={project.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-zinc-300">
            <ImageIcon className="w-8 h-8 mb-1" />
            <span className="text-[10px] font-bold tracking-wider">
              NO IMAGE
            </span>
          </div>
        )}
        {/* Category badge */}
        <span className="absolute top-2 left-2 inline-flex items-center px-2 py-0.5 rounded-md bg-black/70 text-white text-[10px] font-bold tracking-wider uppercase">
          {category}
        </span>
        {/* Hover icons */}
        <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            type="button"
            onClick={onEdit}
            className="w-6 h-6 rounded-full bg-white/95 text-zinc-700 hover:text-[#2D6BE3] flex items-center justify-center shadow"
            aria-label="Edit credit"
          >
            <Pencil className="w-3 h-3" />
          </button>
          <button
            type="button"
            onClick={onDelete}
            className="w-6 h-6 rounded-full bg-white/95 text-red-500 hover:text-red-600 flex items-center justify-center shadow"
            aria-label="Delete credit"
          >
            <Trash2 className="w-3 h-3" />
          </button>
        </div>
      </div>
      <div className="mt-2.5 px-0.5">
        <div className="flex items-start justify-between gap-2">
          <p className="text-sm font-bold text-zinc-900 truncate leading-tight">
            {project.title}
          </p>
          <span className="text-xs text-zinc-500 shrink-0">{project.year}</span>
        </div>
        {project.role && (
          <p className="text-xs text-zinc-500 mt-0.5 truncate">{project.role}</p>
        )}
        {project.productionHouse && (
          <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mt-1 truncate">
            {project.productionHouse}
          </p>
        )}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------- */
/* List row */
/* -------------------------------------------------------------------- */
function ListRow({
  project,
  category,
  onEdit,
  onDelete,
}: {
  project: CrewProject;
  category: string;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="group relative">
      <Card className="border-zinc-200 rounded-xl shadow-sm bg-white">
        <div className="px-5 py-4 flex items-center gap-5">
          {/* Month + Year block */}
          <div className="shrink-0 pr-5 border-r border-zinc-100">
            <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">
              {monthFull(project.month) || "—"}
            </p>
            <p className="text-3xl font-bold text-zinc-900 leading-none mt-1">
              {project.year || "—"}
            </p>
          </div>

          {/* Title + role name */}
          <div className="min-w-0 flex-1">
            <h4 className="text-base font-bold text-zinc-900 group-hover:text-[#2D6BE3] truncate transition-colors">
              {project.title}
            </h4>
            <div className="mt-1 flex items-center gap-2 text-sm text-zinc-500 flex-wrap">
              {project.role && <span>{project.role}</span>}
              {project.role && project.roleCategory && (
                <span className="w-1 h-1 rounded-full bg-zinc-300" />
              )}
              {project.roleCategory && <span>{project.roleCategory}</span>}
            </div>
          </div>

          {/* Production + watch link */}
          <div className="hidden sm:flex flex-col items-end text-right shrink-0">
            {project.productionHouse && (
              <p className="text-sm font-semibold text-zinc-900 truncate max-w-60">
                {project.productionHouse}
              </p>
            )}
            <p className="text-[11px] font-semibold uppercase tracking-widest text-zinc-400 mt-0.5">
              {category}
            </p>
            {project.platform && (
              <a
                href={project.platform}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#2D6BE3] hover:text-[#245AC4] mt-1"
              >
                Watch
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>

          {/* Thumbnail with hover icons */}
          <div className="shrink-0 w-16 h-16 relative rounded-lg border border-zinc-200 bg-zinc-100 overflow-hidden">
            {project.image ? (
              <img
                src={project.image}
                alt={project.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-zinc-300">
                <ImageIcon className="w-5 h-5" />
              </div>
            )}
          </div>

          {/* Edit / delete column - revealed on row hover. Kept focusable so
              keyboard users can still reach the actions while the row is not
              hovered. */}
          <div className="shrink-0 flex items-center gap-1 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
            <button
              type="button"
              onClick={onEdit}
              className="w-8 h-8 rounded-lg border border-zinc-200 bg-white text-zinc-600 hover:text-[#2D6BE3] hover:border-[#2D6BE3]/40 flex items-center justify-center transition-colors"
              aria-label="Edit credit"
            >
              <Pencil className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={onDelete}
              className="w-8 h-8 rounded-lg border border-zinc-200 bg-white text-red-500 hover:text-red-600 hover:border-red-300 flex items-center justify-center transition-colors"
              aria-label="Delete credit"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </Card>
    </div>
  );
}

/* -------------------------------------------------------------------- */
/* Poster upload tile */
/* -------------------------------------------------------------------- */
function PosterUpload({
  previewSrc,
  onPick,
  onClear,
}: {
  previewSrc: string | null;
  onPick: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onClear: () => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  return (
    <div>
      <label className="text-sm font-semibold text-zinc-700 block mb-1.5">
        Poster Image
      </label>
      <div
        onClick={() => !previewSrc && inputRef.current?.click()}
        role={!previewSrc ? "button" : undefined}
        className={cn(
          "rounded-2xl border-2 border-dashed transition-all p-8 text-center",
          previewSrc
            ? "border-emerald-200 bg-emerald-50/40"
            : "border-blue-200 bg-blue-50/30 hover:border-[#007FFF] hover:bg-blue-50/50 cursor-pointer",
        )}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/svg+xml,image/png,image/jpeg,image/gif"
          className="hidden"
          onChange={onPick}
        />
        {previewSrc ? (
          <div className="flex flex-col items-center gap-3">
            <img
              src={previewSrc}
              alt="Poster preview"
              className="max-h-48 rounded-lg shadow-sm"
            />
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={(e) => {
                  e.stopPropagation();
                  inputRef.current?.click();
                }}
                className="h-9 border-zinc-200 text-zinc-900 font-semibold rounded-lg"
              >
                Replace
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={(e) => {
                  e.stopPropagation();
                  onClear();
                }}
                className="h-9 border-red-200 text-red-600 hover:bg-red-50 font-semibold rounded-lg"
              >
                Remove
              </Button>
            </div>
          </div>
        ) : (
          <>
            <span className="inline-flex w-10 h-10 mx-auto rounded-full bg-zinc-100 items-center justify-center text-zinc-400 mb-2">
              <ImageIcon className="w-5 h-5" />
            </span>
            <p className="text-sm">
              <span className="font-semibold text-[#2D6BE3]">
                Click to upload
              </span>{" "}
              <span className="text-zinc-700">or drag and drop</span>
            </p>
            <p className="text-xs text-zinc-500 mt-1">
              SVG, PNG, JPG or GIF (max. 10MB)
            </p>
          </>
        )}
      </div>
    </div>
  );
}
