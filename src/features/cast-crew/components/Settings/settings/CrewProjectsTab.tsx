"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Award,
  Briefcase,
  Pencil,
  Plus,
  Star,
  Trash2,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { TextField } from "@/features/cast-crew/custom-ui/TextField";
import { SelectField } from "@/features/cast-crew/custom-ui/SelectField";
import { TextareaField } from "@/features/cast-crew/custom-ui/TextareaField";
import { api } from "@/lib/api/client";
import { cn } from "@/lib/utils";
import toast from "react-hot-toast";
import type { CrewProject } from "./ProjectFilmography";

interface CrewProjectsTabProps {
  projects: CrewProject[];
  setProjects: (projects: CrewProject[]) => void;
  fetchProjects: () => Promise<unknown>;
}

interface ProjectFormState {
  id?: string;
  title: string;
  role: string;
  department: string;
  projectType: string;
  year: string;
  director: string;
  productionHouse: string;
  platform: string;
  responsibilities: string;
  awards: string;
  isFeatured: boolean;
}

// Both lists mirror the `filmography_data` seeder on the BE. They are only a
// fallback for when the lookup call fails - the real rows (with the UUIDs the
// FKs need) come from `?context=filmography`.
const PROJECT_TYPE_FALLBACK: LookupOption[] = [
  "Feature Film",
  "Web Series",
  "Short Film",
  "Commercial",
  "Documentary",
  "Television",
].map((name) => ({ id: name, name }));

const EMPTY_FORM: ProjectFormState = {
  title: "",
  role: "",
  department: "",
  projectType: "",
  year: "",
  director: "",
  productionHouse: "",
  platform: "",
  responsibilities: "",
  awards: "",
  isFeatured: false,
};

type LookupOption = { id: string; name: string };

export function CrewProjectsTab({
  projects,
  setProjects,
  fetchProjects,
}: CrewProjectsTabProps) {
  const [departments, setDepartments] = useState<LookupOption[]>([]);
  const [projectTypes, setProjectTypes] = useState<LookupOption[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState<ProjectFormState>(EMPTY_FORM);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    fetchProjects();
    loadDepartments();
    loadProjectTypes();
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

  const loadDepartments = async () => {
    try {
      const res: any = await api.getWithParams("/department-list", {
        paginate: false,
      });
      const list = unwrap(res);
      setDepartments(list.map((d: any) => ({ id: d.id, name: d.name })));
    } catch (err) {
      console.error("Failed to load departments", err);
    }
  };

  const loadProjectTypes = async () => {
    try {
      const res: any = await api.get(
        "/audition-projects/project-type/?paginate=False&context=filmography",
      );
      const list = unwrap(res);
      if (list.length > 0) {
        setProjectTypes(list.map((p: any) => ({ id: p.id, name: p.name })));
      } else {
        throw new Error("No project types returned");
      }
    } catch (err) {
      // Fall back to a hardcoded list so the dropdown isn't empty if
      // the endpoint isn't available yet. These ids are placeholder
      // strings — they won't round-trip on save, but at least the UI
      // doesn't crash.
      setProjectTypes(PROJECT_TYPE_FALLBACK);
    }
  };

  const openAddDialog = () => {
    setForm(EMPTY_FORM);
    setDialogOpen(true);
  };

  // Resolves a display name to the matching option's UUID. Used when
  // editing a project whose UUIDs weren't captured by an older GET
  // mapping.
  const resolveId = (
    name: string,
    options: LookupOption[],
  ): string =>
    options.find((o) => o.name.toLowerCase() === name.toLowerCase())?.id ?? "";

  const openEditDialog = (project: CrewProject) => {
    setForm({
      id: project.id,
      title: project.title ?? "",
      role: project.role ?? "",
      // Department + Project Type Selects need UUIDs. Prefer the BE
      // UUID when present, otherwise resolve from the loaded options.
      department:
        project.departmentId ||
        resolveId(project.department ?? "", departments),
      projectType:
        project.projectTypeId ||
        resolveId(project.projectType ?? "", projectTypes),
      year: project.year ?? "",
      director: (project as any).director ?? "",
      productionHouse: project.productionHouse ?? "",
      platform: project.platform ?? "",
      responsibilities:
        (project as any).responsibilities ?? project.description ?? "",
      awards: (project as any).awards ?? "",
      isFeatured: !!(project as any).isFeatured,
    });
    setDialogOpen(true);
  };

  // Map FE form → BE shape. Keys follow the same pattern the existing
  // filmography endpoint uses (see Settings.tsx GET mapping).
  const buildPayload = (state: ProjectFormState) => {
    const fd = new FormData();
    fd.append("project_title", state.title);
    if (state.role) fd.append("character_name", state.role);
    // Crew writes the `department` FK. `role_category` is the cast-side
    // Category field - the two are different tables on the BE, and this
    // form previously sent Department ids into role_category.
    if (state.department) fd.append("department", state.department);
    if (state.projectType) fd.append("category", state.projectType);
    if (state.year) fd.append("year", state.year);
    if (state.director) fd.append("director", state.director);
    if (state.productionHouse) fd.append("production", state.productionHouse);
    if (state.platform) fd.append("project_link", state.platform);
    if (state.responsibilities) fd.append("stats", state.responsibilities);
    if (state.awards) fd.append("awards", state.awards);
    fd.append("is_featured", state.isFeatured ? "true" : "false");
    return fd;
  };

  const handleSave = async () => {
    if (!form.title.trim()) {
      toast.error("Project title is required");
      return;
    }
    if (!form.role.trim()) {
      toast.error("Role / Position is required");
      return;
    }
    if (!form.department) {
      toast.error("Department is required");
      return;
    }
    if (!form.projectType) {
      toast.error("Project type is required");
      return;
    }
    if (!form.year.trim()) {
      toast.error("Year is required");
      return;
    }

    setIsSaving(true);
    try {
      const fd = buildPayload(form);
      if (form.id) {
        await api.uploadPatch(`/accounts/filmography/${form.id}/`, fd);
        toast.success("Project updated");
      } else {
        await api.uploadFile("/accounts/filmography/", fd);
        toast.success("Project added");
      }
      await fetchProjects();
      setDialogOpen(false);
      setForm(EMPTY_FORM);
    } catch (err: any) {
      console.error("Project save failed", err);
      toast.error(err?.message || "Couldn't save the project. Try again.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this project? This can't be undone.")) return;
    try {
      await api.delete(`/accounts/filmography/${id}/`);
      setProjects(projects.filter((p) => p.id !== id));
      toast.success("Project deleted");
    } catch (err: any) {
      console.error("Project delete failed", err);
      toast.error("Couldn't delete. Try again.");
    }
  };

  const handleToggleFeatured = async (project: CrewProject) => {
    const next = !((project as any).isFeatured ?? false);
    try {
      const fd = new FormData();
      fd.append("is_featured", next ? "true" : "false");
      await api.uploadPatch(`/accounts/filmography/${project.id}/`, fd);
      setProjects(
        projects.map((p) =>
          p.id === project.id ? ({ ...p, isFeatured: next } as any) : p,
        ),
      );
    } catch (err) {
      console.error("Failed to toggle featured", err);
    }
  };

  const projectsCount = projects.length;

  const departmentLabel = (key: string) =>
    departments.find((d) => d.id === key)?.name ?? key;
  const projectTypeLabel = (key: string) =>
    projectTypes.find((p) => p.id === key)?.name ?? key;

  return (
    <div className="space-y-6">
      {/* Header card */}
      <Card className="border-zinc-200 rounded-2xl shadow-sm overflow-hidden bg-white">
        <div className="px-6 py-5 flex items-start justify-between gap-4">
          <div className="flex items-start gap-3 min-w-0">
            <Briefcase className="w-6 h-6 p-1 text-[#007FFF] bg-blue-50 rounded-md shrink-0" />
            <div className="min-w-0">
              <h2 className="text-lg font-bold text-zinc-900 tracking-tight">
                Previous Projects &amp; Work Experience
              </h2>
              <p className="text-sm text-zinc-500 mt-0.5">
                Add your professional credits, roles, and production experience
              </p>
            </div>
          </div>
          <Button
            type="button"
            onClick={openAddDialog}
            className="h-10 bg-[#2D6BE3] hover:bg-[#245AC4] text-white font-semibold rounded-xl px-4 gap-1.5 shrink-0"
          >
            <Plus className="w-4 h-4" />
            Add Project
          </Button>
        </div>
        <div className="px-6 pb-4 text-xs text-zinc-500">
          {projectsCount} {projectsCount === 1 ? "project" : "projects"} added
        </div>
      </Card>

      {/* Project list */}
      {projectsCount === 0 ? (
        <Card className="border-zinc-200 rounded-2xl shadow-sm bg-white px-6 py-12 text-center">
          <Briefcase className="w-10 h-10 text-zinc-300 mx-auto mb-3" />
          <p className="text-sm font-medium text-zinc-500">
            No projects yet. Click "Add Project" to get started.
          </p>
        </Card>
      ) : (
        <div className="space-y-4">
          {projects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              departmentLabel={departmentLabel}
              projectTypeLabel={projectTypeLabel}
              onEdit={() => openEditDialog(project)}
              onDelete={() => handleDelete(project.id)}
              onToggleFeatured={() => handleToggleFeatured(project)}
            />
          ))}
        </div>
      )}

      {/* Add / Edit dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-3xl p-0 bg-white rounded-2xl overflow-hidden">
          <div className="px-6 py-5 border-b border-zinc-100">
            <DialogTitle className="text-lg font-bold text-zinc-900 tracking-tight">
              {form.id ? "Edit Project" : "Add New Project"}
            </DialogTitle>
          </div>

          <div className="px-6 py-6 space-y-5 max-h-[70vh] overflow-y-auto">
            <TextField
              label="Project Title"
              required
              placeholder="e.g., The Family Man, Drishyam 2, etc."
              value={form.title}
              onChange={(e) =>
                setForm((s) => ({ ...s, title: e.target.value }))
              }
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5">
              <TextField
                label="Role"
                required
                placeholder="e.g., Director of Photography, Sound Designer"
                value={form.role}
                onChange={(e) =>
                  setForm((s) => ({ ...s, role: e.target.value }))
                }
              />
              <SelectField
                label="Department"
                required
                options={departments}
                value={form.department}
                onValueChange={(v) =>
                  setForm((s) => ({ ...s, department: v }))
                }
                placeholder={
                  departments.length === 0 ? "Loading..." : "Select department"
                }
                disabled={departments.length === 0}
              />
              <SelectField
                label="Project Type"
                required
                options={projectTypes}
                value={form.projectType}
                onValueChange={(v) =>
                  setForm((s) => ({ ...s, projectType: v }))
                }
                placeholder={
                  projectTypes.length === 0 ? "Loading..." : "Select type"
                }
                disabled={projectTypes.length === 0}
              />
              <TextField
                label="Year / Completion Year"
                required
                type="number"
                placeholder="2023"
                value={form.year}
                onChange={(e) =>
                  setForm((s) => ({ ...s, year: e.target.value }))
                }
              />
              <TextField
                label="Director"
                placeholder="Director name"
                value={form.director}
                onChange={(e) =>
                  setForm((s) => ({ ...s, director: e.target.value }))
                }
              />
              <TextField
                label="Production House"
                placeholder="e.g., Yash Raj Films, Red Chillies Entertainment"
                value={form.productionHouse}
                onChange={(e) =>
                  setForm((s) => ({ ...s, productionHouse: e.target.value }))
                }
              />
            </div>

            <TextField
              label="Project Link (Optional)"
              type="url"
              placeholder="https://..."
              value={form.platform}
              onChange={(e) =>
                setForm((s) => ({ ...s, platform: e.target.value }))
              }
            />

            <TextareaField
              label="Responsibilities & Contributions"
              placeholder="Describe your role, responsibilities, team size, technical challenges, creative contributions..."
              value={form.responsibilities}
              onChange={(e) =>
                setForm((s) => ({ ...s, responsibilities: e.target.value }))
              }
            />

            <TextField
              label="Awards / Recognition (Optional)"
              placeholder="e.g., Best Cinematography - Filmfare Awards 2023"
              value={form.awards}
              onChange={(e) =>
                setForm((s) => ({ ...s, awards: e.target.value }))
              }
            />

            {/* Featured checkbox. `w-fit` keeps the button only as wide
                as its content (label + checkbox) so the text doesn't
                wrap/center; `text-left` on the label is a belt-and-
                braces guard against parent text-align inheritance. */}
            <button
              type="button"
              onClick={() =>
                setForm((s) => ({ ...s, isFeatured: !s.isFeatured }))
              }
              className="w-fit flex items-center gap-3 group"
            >
              <span
                className={cn(
                  "inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors",
                  form.isFeatured
                    ? "bg-[#2D6BE3] border-[#2D6BE3] text-white"
                    : "bg-white border-zinc-300 group-hover:border-zinc-400",
                )}
              >
                {form.isFeatured && (
                  <svg
                    className="h-3.5 w-3.5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={3}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                )}
              </span>
              <span className="text-sm font-medium text-zinc-900 text-left">
                Mark as Featured Project (will appear prominently on your
                profile)
              </span>
            </button>
          </div>

          <div className="px-6 py-4 flex items-center gap-3 border-t border-zinc-100 bg-zinc-50/30">
            <Button
              type="button"
              onClick={handleSave}
              disabled={isSaving}
              className="h-10 bg-[#2D6BE3] hover:bg-[#245AC4] text-white font-semibold rounded-xl px-5"
            >
              {isSaving ? "Saving..." : form.id ? "Save Changes" : "Add Project"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setDialogOpen(false)}
              disabled={isSaving}
              className="h-10 border-zinc-200 text-zinc-900 font-semibold rounded-xl px-5"
            >
              Cancel
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/* -------------------------------------------------------------------- */
/* Card */
/* -------------------------------------------------------------------- */

function ProjectCard({
  project,
  departmentLabel,
  projectTypeLabel,
  onEdit,
  onDelete,
  onToggleFeatured,
}: {
  project: CrewProject;
  departmentLabel: (key: string) => string;
  projectTypeLabel: (key: string) => string;
  onEdit: () => void;
  onDelete: () => void;
  onToggleFeatured: () => void;
}) {
  const responsibilities = useMemo(
    () => (project as any).responsibilities ?? project.description ?? "",
    [project],
  );
  const director = (project as any).director ?? "";
  const awards = (project as any).awards ?? "";
  const isFeatured = !!(project as any).isFeatured;

  return (
    <Card className="border-zinc-200 rounded-2xl shadow-sm overflow-hidden bg-white">
      <div className="px-6 py-5 space-y-4">
        {/* Top row: title + meta + actions */}
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h3 className="text-lg font-bold text-zinc-900 tracking-tight">
              {project.title}
            </h3>
            <div className="mt-1 flex items-center gap-2 flex-wrap text-sm text-zinc-500">
              {project.role && (
                <span className="font-medium text-zinc-700">
                  {project.role}
                </span>
              )}
              {project.department ? (
                <>
                  <span className="w-1 h-1 rounded-full bg-zinc-300" />
                  <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-zinc-100 text-[12px] font-medium text-zinc-700">
                    {departmentLabel(project.department)}
                  </span>
                </>
              ) : null}
              {project.projectType && (
                <>
                  <span className="w-1 h-1 rounded-full bg-zinc-300" />
                  <span>{projectTypeLabel(project.projectType)}</span>
                </>
              )}
              {project.year && (
                <>
                  <span className="w-1 h-1 rounded-full bg-zinc-300" />
                  <span>{project.year}</span>
                </>
              )}
            </div>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <IconButton
              onClick={onToggleFeatured}
              aria-label={
                isFeatured ? "Unmark as featured" : "Mark as featured"
              }
              tone="zinc"
            >
              <Star
                className={cn(
                  "w-4 h-4",
                  isFeatured && "fill-amber-400 text-amber-400",
                )}
              />
            </IconButton>
            <IconButton onClick={onEdit} aria-label="Edit project" tone="blue">
              <Pencil className="w-4 h-4" />
            </IconButton>
            <IconButton
              onClick={onDelete}
              aria-label="Delete project"
              tone="red"
            >
              <Trash2 className="w-4 h-4" />
            </IconButton>
          </div>
        </div>

        {/* Director / Production / Platform grid */}
        {(director || project.productionHouse || project.platform) && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2 text-sm">
            {director && (
              <MetaRow label="Director" value={director} />
            )}
            {project.productionHouse && (
              <MetaRow label="Production" value={project.productionHouse} />
            )}
            {project.platform && (
              <MetaRow label="Platform" value={project.platform} />
            )}
          </div>
        )}

        {/* Responsibilities */}
        {responsibilities && (
          <div className="space-y-1.5">
            <p className="text-[11px] font-semibold uppercase tracking-widest text-zinc-500">
              Responsibilities
            </p>
            <p className="text-sm text-zinc-700 leading-relaxed">
              {responsibilities}
            </p>
          </div>
        )}

        {/* Awards pill */}
        {awards && (
          <div className="rounded-lg bg-blue-50/70 border border-blue-100 px-3 py-2.5 flex items-center gap-2 text-sm font-medium text-[#2D6BE3]">
            <Award className="w-4 h-4 shrink-0" />
            <span className="truncate">{awards}</span>
          </div>
        )}
      </div>
    </Card>
  );
}

function MetaRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline gap-2">
      <span className="text-zinc-500">{label}:</span>
      <span className="font-semibold text-zinc-900 truncate">{value}</span>
    </div>
  );
}

function IconButton({
  children,
  onClick,
  tone,
  ...rest
}: {
  children: React.ReactNode;
  onClick: () => void;
  tone: "zinc" | "blue" | "red";
} & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "p-2 rounded-lg transition-colors",
        tone === "zinc" && "text-zinc-400 hover:text-amber-500 hover:bg-zinc-50",
        tone === "blue" && "text-zinc-400 hover:text-[#2D6BE3] hover:bg-blue-50",
        tone === "red" && "text-red-500 hover:text-red-600 hover:bg-red-50",
      )}
      {...rest}
    >
      {children}
    </button>
  );
}
