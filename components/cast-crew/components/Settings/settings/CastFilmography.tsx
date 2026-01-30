import { useState } from "react";
import { Card } from "../../../ui/card";
import { Button } from "../../../ui/button";
import { Input } from "../../../ui/input";
import { Label } from "../../../ui/label";
import { Textarea } from "../../../ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../ui/select";
import { Film, Plus, Star, Trash2, Edit, Award, X } from "lucide-react";

interface Project {
  id: string;
  title: string;
  role: string;
  projectType: string;
  year: string;
  director: string;
  productionHouse: string;
  platform: string;
  languages: string[];
  description: string;
  awards: string;
  featured: boolean;
}

export function CastFilmography() {
  const [projects, setProjects] = useState<Project[]>([
    {
      id: "1",
      title: "Mumbai Diaries",
      role: "Dr. Kaushiki Oberoi",
      projectType: "Web Series",
      year: "2023",
      director: "Nikkhil Advani",
      productionHouse: "Emmay Entertainment",
      platform: "Amazon Prime Video",
      languages: ["Hindi", "English"],
      description:
        "Lead role as a dedicated doctor managing emergency cases during a crisis. Character-driven performance highlighting emotional depth.",
      awards: "Nominated - Best Actress (Filmfare OTT Awards 2023)",
      featured: true,
    },
    {
      id: "2",
      title: "Rang De",
      role: "Pallavi",
      projectType: "Feature Film",
      year: "2022",
      director: "Anurag Singh",
      productionHouse: "Yash Raj Films",
      platform: "Theatrical Release",
      languages: ["Hindi"],
      description:
        "Supporting role in a romantic drama. Portrayal of a complex character dealing with family dynamics.",
      awards: "",
      featured: false,
    },
  ]);

  const [showAddForm, setShowAddForm] = useState(false);
  const [editingProject, setEditingProject] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    title: "",
    role: "",
    projectType: "Feature Film",
    year: "",
    director: "",
    productionHouse: "",
    platform: "",
    languages: [] as string[],
    description: "",
    awards: "",
    featured: false,
  });

  const resetForm = () => {
    setFormData({
      title: "",
      role: "",
      projectType: "Feature Film",
      year: "",
      director: "",
      productionHouse: "",
      platform: "",
      languages: [],
      description: "",
      awards: "",
      featured: false,
    });
    setShowAddForm(false);
    setEditingProject(null);
  };

  const handleAddProject = () => {
    const newProject: Project = {
      id: Date.now().toString(),
      ...formData,
    };
    setProjects([newProject, ...projects]);
    resetForm();
  };

  const handleUpdateProject = () => {
    if (editingProject) {
      setProjects(
        projects.map((p) =>
          p.id === editingProject ? { ...p, ...formData } : p,
        ),
      );
      resetForm();
    }
  };

  const handleEditProject = (project: Project) => {
    setFormData({
      title: project.title,
      role: project.role,
      projectType: project.projectType,
      year: project.year,
      director: project.director,
      productionHouse: project.productionHouse,
      platform: project.platform,
      languages: project.languages,
      description: project.description,
      awards: project.awards,
      featured: project.featured,
    });
    setEditingProject(project.id);
    setShowAddForm(true);
  };

  const handleDeleteProject = (id: string) => {
    setProjects(projects.filter((p) => p.id !== id));
  };

  const toggleFeatured = (id: string) => {
    setProjects(
      projects.map((p) => (p.id === id ? { ...p, featured: !p.featured } : p)),
    );
  };

  const toggleLanguage = (lang: string) => {
    setFormData({
      ...formData,
      languages: formData.languages.includes(lang)
        ? formData.languages.filter((l) => l !== lang)
        : [...formData.languages, lang],
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Film className="w-6 h-6 text-[#4880FF]" />
            <h3 className="text-[#111827] font-semibold text-lg">
              Filmography & Previous Projects
            </h3>
          </div>
          <p className="text-[#6B7280] text-sm mt-1">
            Add your acting credits, roles, and notable performances
          </p>
        </div>
        {!showAddForm && (
          <Button
            onClick={() => setShowAddForm(true)}
            className="bg-[#4880FF] hover:bg-[#3D6FE6] text-white rounded-lg h-10 px-4 font-semibold"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Project
          </Button>
        )}
      </div>

      {/* Add/Edit Project Form */}
      {showAddForm && (
        <Card className="p-6 rounded-xl border-2 border-[#4880FF] shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-[#111827] font-semibold text-base">
              {editingProject ? "Edit Project" : "Add New Project"}
            </h4>
            <button
              onClick={resetForm}
              className="text-[#6B7280] hover:text-[#111827]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2 space-y-2">
              <Label className="text-[#374151] text-sm font-medium">
                Project Title *
              </Label>
              <Input
                value={formData.title}
                onChange={(e) =>
                  setFormData({ ...formData, title: e.target.value })
                }
                placeholder="e.g., Mumbai Diaries, Sacred Games, etc."
                className="rounded-lg border-[#E5E7EB] h-11"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-[#374151] text-sm font-medium">
                Your Role / Character Name *
              </Label>
              <Input
                value={formData.role}
                onChange={(e) =>
                  setFormData({ ...formData, role: e.target.value })
                }
                placeholder="e.g., Dr. Kaushiki Oberoi, Pallavi"
                className="rounded-lg border-[#E5E7EB] h-11"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-[#374151] text-sm font-medium">
                Project Type *
              </Label>
              <Select
                value={formData.projectType}
                onValueChange={(value) =>
                  setFormData({ ...formData, projectType: value })
                }
              >
                <SelectTrigger className="rounded-lg border-[#E5E7EB] h-11">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Feature Film">Feature Film</SelectItem>
                  <SelectItem value="Web Series">Web Series</SelectItem>
                  <SelectItem value="Short Film">Short Film</SelectItem>
                  <SelectItem value="TV Show">TV Show</SelectItem>
                  <SelectItem value="Commercial">Commercial</SelectItem>
                  <SelectItem value="Music Video">Music Video</SelectItem>
                  <SelectItem value="Theatre">Theatre</SelectItem>
                  <SelectItem value="Documentary">Documentary</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-[#374151] text-sm font-medium">
                Year / Release Year *
              </Label>
              <Input
                value={formData.year}
                onChange={(e) =>
                  setFormData({ ...formData, year: e.target.value })
                }
                placeholder="2023"
                type="number"
                className="rounded-lg border-[#E5E7EB] h-11"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-[#374151] text-sm font-medium">
                Director
              </Label>
              <Input
                value={formData.director}
                onChange={(e) =>
                  setFormData({ ...formData, director: e.target.value })
                }
                placeholder="Director name"
                className="rounded-lg border-[#E5E7EB] h-11"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-[#374151] text-sm font-medium">
                Production House
              </Label>
              <Input
                value={formData.productionHouse}
                onChange={(e) =>
                  setFormData({ ...formData, productionHouse: e.target.value })
                }
                placeholder="e.g., Yash Raj Films, Red Chillies Entertainment"
                className="rounded-lg border-[#E5E7EB] h-11"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-[#374151] text-sm font-medium">
                Platform / Release
              </Label>
              <Input
                value={formData.platform}
                onChange={(e) =>
                  setFormData({ ...formData, platform: e.target.value })
                }
                placeholder="e.g., Netflix, Theatrical Release, Amazon Prime"
                className="rounded-lg border-[#E5E7EB] h-11"
              />
            </div>

            <div className="col-span-2 space-y-2">
              <Label className="text-[#374151] text-sm font-medium">
                Languages
              </Label>
              <div className="flex flex-wrap gap-2">
                {[
                  "Hindi",
                  "English",
                  "Tamil",
                  "Telugu",
                  "Malayalam",
                  "Kannada",
                  "Bengali",
                  "Marathi",
                ].map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => toggleLanguage(lang)}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                      formData.languages.includes(lang)
                        ? "bg-[#4880FF] text-white"
                        : "bg-[#F3F4F6] text-[#374151] hover:bg-[#E5E7EB]"
                    }`}
                  >
                    {lang}
                  </button>
                ))}
              </div>
            </div>

            <div className="col-span-2 space-y-2">
              <Label className="text-[#374151] text-sm font-medium">
                Character/Role Description
              </Label>
              <Textarea
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                placeholder="Describe your character, performance highlights, or notable scenes..."
                className="rounded-lg border-[#E5E7EB] min-h-[100px]"
              />
            </div>

            <div className="col-span-2 space-y-2">
              <Label className="text-[#374151] text-sm font-medium">
                Awards / Recognition (Optional)
              </Label>
              <Input
                value={formData.awards}
                onChange={(e) =>
                  setFormData({ ...formData, awards: e.target.value })
                }
                placeholder="e.g., Best Actress - Filmfare Awards 2023"
                className="rounded-lg border-[#E5E7EB] h-11"
              />
            </div>

            <div className="col-span-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.featured}
                  onChange={(e) =>
                    setFormData({ ...formData, featured: e.target.checked })
                  }
                  className="rounded border-[#E5E7EB] w-4 h-4"
                />
                <span className="text-[#374151] text-sm font-medium">
                  Mark as Featured Project (will appear prominently on your
                  profile)
                </span>
              </label>
            </div>
          </div>

          <div className="flex items-center gap-3 mt-6 pt-6 border-t border-[#E5E7EB]">
            <Button
              onClick={editingProject ? handleUpdateProject : handleAddProject}
              className="bg-[#4880FF] hover:bg-[#3D6FE6] text-white rounded-lg h-11 px-6 font-semibold"
            >
              {editingProject ? "Update Project" : "Add Project"}
            </Button>
            <Button
              onClick={resetForm}
              variant="outline"
              className="rounded-lg border-[#E5E7EB] h-11 px-6 font-semibold"
            >
              Cancel
            </Button>
          </div>
        </Card>
      )}

      {/* Projects List */}
      <div className="space-y-4">
        <p className="text-[#6B7280] text-sm">
          {projects.length} {projects.length === 1 ? "project" : "projects"}{" "}
          added
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {projects.map((project) => (
            <Card
              key={project.id}
              className={`p-6 rounded-xl border shadow-sm hover:shadow-md transition-shadow flex flex-col ${project.featured ? "border-[#FCD34D] bg-gradient-to-br from-[#FFFBEB] to-white" : "border-[#E5E7EB]"}`}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h4 className="text-[#111827] font-semibold text-lg line-clamp-1">
                      {project.title}
                    </h4>
                    {project.featured && (
                      <div className="flex items-center gap-1 px-2 py-0.5 bg-[#FCD34D] text-[#92400E] rounded-full text-xs font-semibold flex-shrink-0">
                        <Star className="w-3 h-3 fill-current" />
                        Featured
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-2 text-sm text-[#6B7280] mb-3 flex-wrap">
                    <span className="font-medium text-[#111827]">
                      {project.role}
                    </span>
                    <span>•</span>
                    <span>{project.projectType}</span>
                    <span>•</span>
                    <span>{project.year}</span>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => toggleFeatured(project.id)}
                    className={`p-1.5 rounded-lg hover:bg-[#F9FAFB] ${project.featured ? "text-[#F59E0B]" : "text-[#9CA3AF]"}`}
                    title={
                      project.featured
                        ? "Remove from featured"
                        : "Mark as featured"
                    }
                  >
                    <Star
                      className={`w-5 h-5 ${project.featured ? "fill-current" : ""}`}
                    />
                  </button>
                  <button
                    onClick={() => handleEditProject(project)}
                    className="p-1.5 rounded-lg hover:bg-[#F9FAFB] text-[#4880FF]"
                  >
                    <Edit className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => handleDeleteProject(project.id)}
                    className="p-1.5 rounded-lg hover:bg-[#FEE2E2] text-[#EF4444]"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-x-4 gap-y-2 mb-4 text-sm flex-1">
                {project.director && (
                  <div className="col-span-2">
                    <span className="text-[#6B7280]">Director:</span>
                    <span className="text-[#111827] font-medium ml-2">
                      {project.director}
                    </span>
                  </div>
                )}
                {project.productionHouse && (
                  <div className="col-span-2">
                    <span className="text-[#6B7280]">Production:</span>
                    <span className="text-[#111827] font-medium ml-2">
                      {project.productionHouse}
                    </span>
                  </div>
                )}
                {project.platform && (
                  <div className="col-span-2">
                    <span className="text-[#6B7280]">Platform:</span>
                    <span className="text-[#111827] font-medium ml-2">
                      {project.platform}
                    </span>
                  </div>
                )}
              </div>

              {project.awards && (
                <div className="flex items-start gap-2 p-3 bg-[#EFF6FF] border border-[#BFDBFE] rounded-lg mt-auto">
                  <Award className="w-4 h-4 text-[#4880FF] mt-0.5 flex-shrink-0" />
                  <p className="text-sm text-[#1E40AF] font-medium line-clamp-2">
                    {project.awards}
                  </p>
                </div>
              )}
            </Card>
          ))}

          {/* Add New Project Card - Visible when there are projects */}
          {projects.length > 0 && !showAddForm && (
            <button
              onClick={() => setShowAddForm(true)}
              className="flex flex-col items-center justify-center p-6 rounded-xl border-2 border-dashed border-[#E5E7EB] hover:border-[#4880FF] hover:bg-[#F9FAFB] transition-all min-h-[250px] group"
            >
              <div className="w-14 h-14 bg-[#F3F4F6] group-hover:bg-[#EFF6FF] rounded-full flex items-center justify-center mb-4 transition-colors">
                <Plus className="w-7 h-7 text-[#9CA3AF] group-hover:text-[#4880FF] transition-colors" />
              </div>
              <h4 className="text-[#111827] font-semibold text-base mb-1">
                Add Another Project
              </h4>
              <p className="text-[#6B7280] text-sm text-center px-4">
                Add more credits to your filmography
              </p>
            </button>
          )}
        </div>

        {projects.length === 0 && !showAddForm && (
          <Card className="p-12 rounded-xl border-2 border-dashed border-[#E5E7EB] text-center">
            <Film className="w-12 h-12 text-[#9CA3AF] mx-auto mb-4" />
            <h4 className="text-[#111827] font-semibold text-base mb-2">
              No Projects Added Yet
            </h4>
            <p className="text-[#6B7280] text-sm mb-4">
              Add your acting credits, films, web series, and other projects to
              showcase your work
            </p>
            <Button
              onClick={() => setShowAddForm(true)}
              className="bg-[#4880FF] hover:bg-[#3D6FE6] text-white rounded-lg h-10 px-6 font-semibold"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Your First Project
            </Button>
          </Card>
        )}
      </div>
    </div>
  );
}
