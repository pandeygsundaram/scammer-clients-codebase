"use client";

import { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Plus,
  ExternalLink,
  Camera,
  Search,
  Filter,
  X,
  FolderOpen,
  BadgePlus,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Separator } from "@/components/ui/seperator";
import { api } from "@/lib/api/client";
import { projectSetupService } from "@/features/audition/lib";
import Image from "next/image";


interface Option {
  id: string;
  name: string;
}

export interface CrewProject {
  id: string;
  title: string;
  role: string;
  roleCategory: string;
  projectType: string;
  // Backend UUIDs for the two lookup fields. Optional because older
  // mappings of CrewProject may not have set them. The new Cast
  // Filmography / Crew Projects tabs prefer these when present so that
  // the Add/Edit dialog binds Select fields to UUIDs instead of names.
  projectTypeId?: string;
  roleCategoryId?: string;
  // Crew projects carry a Department instead of a cast Category. This is a
  // separate FK on the BE (`department`), not the `role_category` one.
  department?: string;
  departmentId?: string;
  month: string;
  year: string;
  productionHouse: string;
  platform: string;
  description: string;
  status: string;
  image?: string;
}

export function CrewProjects({
  projects,
  profileType,
  setProjects,
  fetchProjects,
}: any) {
  const [projectTypes, setProjectTypes] = useState<Option[]>([]);
  const [roleCategories, setRoleCategories] = useState<Option[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [departments, setDepartments] = useState<any[]>([]);
  const [selectedDepartment, setSelectedDepartment] = useState<any>(null);

  useEffect(() => {
    fetchProjects();
    loadProjectTypes();
    loadRoleCategories();
    loadDepartments(); // 👈 add this
  }, []);

  const loadDepartments = async () => {
    try {
      const res: any = await api.getWithParams("/department-list", {
        paginate: false,
      });

      setDepartments(res.results || []);
    } catch (err) {
      console.error("Failed to load departments", err);
    }
  };

  const [filters, setFilters] = useState<{
    projectType: string;
    year: string;
  }>({
    projectType: "all",
    year: "all",
  });

  const [formData, setFormData] = useState({
    title: "",
    role: "",
    roleCategory: "",
    projectType: "",
    position: "",
    departments: "",
    month: "",
    year: "",
    productionHouse: "",
    platform: "",
    description: "",
    status: "development",
    file: null as File | null,
  });

  const handleDepartmentChange = (value: string) => {
    const dept = departments.find((d) => d.id === value);

    setFormData((prev) => ({
      ...prev,
      department: value,
      position: "", // reset subdepartment
    }));

    setSelectedDepartment(dept);
  };

  useEffect(() => {
    fetchProjects();
    loadProjectTypes();
    loadRoleCategories();
  }, []);

  const loadProjectTypes = async () => {
    const res: any = await projectSetupService.loadProjectTypes();
    setProjectTypes(res.results || []);
  };

  const loadRoleCategories = async () => {
    const res: any = await api.get(
      "/audition-projects/role-category/?paginate=False",
    );
    setRoleCategories(res.results || []);
  };

  const resetForm = () => {
    setFormData({
      title: "",
      role: "",
      roleCategory: "",
      projectType: "",
      departments: "",
      position: "",
      month: "",
      year: "",
      productionHouse: "",
      platform: "",
      description: "",
      status: "development",
      file: null,
    });
    setEditingId(null);
    setIsOpen(false);
  };

  const submitProject = async (e: React.FormEvent) => {
    e.preventDefault();

    const fd = new FormData();
    fd.append("category", formData.projectType);
    fd.append("month", formData.month);
    fd.append("year", formData.year);
    fd.append("project_title", formData.title);
    if (profileType === "crew") {
      fd.append("role_category", formData.position); // ✅ sub-department id only
    } else {
      fd.append("role_category", formData.roleCategory); // ✅ normal category
    }
    fd.append("character_name", formData.role);
    fd.append("production", formData.productionHouse);
    fd.append("project_link", formData.platform);
    fd.append("stats", formData.description);
    fd.append("status", formData.status);

    if (formData.file) {
      fd.append("image", formData.file);
    }
    let apiProject: any;
    if (editingId) {
      await api.uploadPatch(`/accounts/filmography/${editingId}/`, fd);
    } else {
      apiProject = await api.uploadFile("/accounts/filmography/", fd);
    }

    const mappedProject = {
      id: apiProject.id,
      title: apiProject.project_title,
      role: apiProject.character_name,
      projectType: apiProject.category?.name || "",
      roleCategory: apiProject.role_category?.name || "",
      month: apiProject.month,
      year: String(apiProject.year),
      productionHouse: apiProject.production,
      platform: apiProject.project_link || "",
      description: apiProject.stats || "",
      status: apiProject.status,
      image: apiProject.image ?? null,
    };

    setProjects((prev: any[]) => [...prev, mappedProject]);
    resetForm();
  };

  const deleteProject = async (id: string) => {
    await api.delete(`/accounts/filmography/${id}/`);
    setProjects((prev: any) => prev.filter((p: any) => p.id !== id));
  };

  const editProject = (p: CrewProject) => {
    setFormData({
      title: p.title,
      role: p.role,
      roleCategory: p.roleCategory,
      projectType: p.projectType,
      position: "",
      departments: "",
      month: p.month,
      year: p.year,
      productionHouse: p.productionHouse,
      platform: p.platform,
      description: p.description,
      status: p.status,
      file: null,
    });
    setEditingId(p.id);
    setIsOpen(true);
  };

  const filteredProjects = projects.filter((p: any) => {
    const matchesSearch =
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.productionHouse.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesProjectType =
      filters.projectType === "all" || p.projectType === filters.projectType;
    const matchesYear = filters.year === "all" || p.year === filters.year;

    return matchesSearch && matchesProjectType && matchesYear;
  });

  const availableYears = Array.from(
    new Set(projects.map((p: any) => p.year).filter(Boolean)),
  ).sort((a, b) => Number(b) - Number(a));

  return (
    <div className="grid grid-cols-1 md:grid-cols-1 space-y-6">
      <Card className="w-full shadow-sm border-zinc-200 rounded-xl">
        {/* HEADER */}
        <CardHeader className="flex flex-row items-center justify-between pb-4">
          <div className="space-y-1">
            <CardTitle>Active Productions</CardTitle>
            <CardDescription>
              Manage and track the films currently serviced.
            </CardDescription>
          </div>

          <div className="flex items-center gap-2">
            {/* SEARCH */}
            <div className="relative group">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400 group-focus-within:text-[#007FFF] transition-colors" />
              <Input
                placeholder="Search projects..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 rounded-md w-full h-9 bg-zinc-50/50 border-zinc-200 focus:bg-white transition-colors text-sm"
              />
            </div>

            {/* FILTER */}
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-9 gap-2 text-zinc-600 bg-white border-zinc-200 shadow-sm hover:bg-zinc-50"
                >
                  <Filter className="h-3.5 w-3.5" />
                  Filter
                </Button>
              </PopoverTrigger>

              <PopoverContent className="w-[280px] p-0" align="end">
                <div className="p-4 border-b border-zinc-100 pb-3">
                  <h4 className="font-semibold text-sm">Filter Projects</h4>
                </div>
                <div className="p-3 space-y-3">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-medium text-zinc-500">
                      Project type
                    </Label>
                    <Select
                      value={filters.projectType}
                      onValueChange={(value) =>
                        setFilters((prev) => ({ ...prev, projectType: value }))
                      }
                    >
                      <SelectTrigger className="h-8 w-full text-xs">
                        <SelectValue placeholder="Select project type" />
                      </SelectTrigger>

                      <SelectContent>
                        <SelectItem value="all">All Types</SelectItem>

                        {projectTypes.map((type) => (
                          <SelectItem key={type.id} value={type.name}>
                            {type.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-medium text-zinc-500">
                      Year
                    </Label>
                    <Select
                      value={filters.year}
                      onValueChange={(value) =>
                        setFilters((prev) => ({ ...prev, year: value }))
                      }
                    >
                      <SelectTrigger className="h-8 w-full text-xs">
                        <SelectValue placeholder="Select year" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Years</SelectItem>

                        {availableYears.map((year: any) => (
                          <SelectItem key={year} value={year}>
                            {year}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="p-3 bg-zinc-50/50 border-t border-zinc-100 flex items-center justify-between gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 text-xs px-2 text-zinc-500 hover:text-zinc-900"
                    onClick={() => {
                      setFilters({ projectType: "all", year: "all" });
                      setSearchQuery("");
                    }}
                  >
                    Reset
                  </Button>
                </div>
              </PopoverContent>
            </Popover>

            <div className="w-px h-6 bg-zinc-200 mx-1" />

            {/* NEW PROJECT */}
            <Dialog open={isOpen} onOpenChange={setIsOpen}>
              <DialogTrigger asChild>
                <Button className="h-9 bg-[#007FFF] hover:bg-[#0066CC] text-white gap-1.5 px-4">
                  <Plus className="h-4 w-4" />
                  New Project
                </Button>
              </DialogTrigger>

              <DialogContent className="sm:max-w-[600px]">
                {" "}
                <DialogHeader>
                  {" "}
                  <DialogTitle>
                    {" "}
                    {editingId ? "Edit Project" : "Add Project"}{" "}
                  </DialogTitle>{" "}
                </DialogHeader>{" "}
                <form onSubmit={submitProject} className="space-y-4 py-4">
                  {" "}
                  <div className="grid grid-cols-2 gap-4">
                    {" "}
                    <div className="space-y-2">
                      {" "}
                      <Label htmlFor="title">Project Title</Label>{" "}
                      <Input
                        id="title"
                        placeholder="e.g. The Matrix 5"
                        value={formData.title}
                        onChange={(e) =>
                          setFormData({ ...formData, title: e.target.value })
                        }
                        required
                      />{" "}
                    </div>{" "}
                    <div className="space-y-2">
                      {" "}
                      <Label>Project Type</Label>{" "}
                      <Select
                        value={formData.projectType}
                        onValueChange={(value) =>
                          setFormData({ ...formData, projectType: value })
                        }
                      >
                        {" "}
                        <SelectTrigger>
                          {" "}
                          <SelectValue placeholder="Select project type" />{" "}
                        </SelectTrigger>{" "}
                        <SelectContent>
                          {" "}
                          {projectTypes.map((type) => (
                            <SelectItem key={type.id} value={type.id}>
                              {" "}
                              {type.name}{" "}
                            </SelectItem>
                          ))}{" "}
                        </SelectContent>{" "}
                      </Select>{" "}
                    </div>{" "}
                    <div className="space-y-2">
                      {" "}
                      <Label>Production House</Label>{" "}
                      <Input
                        placeholder="e.g. Warner Bros."
                        value={formData.productionHouse}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            productionHouse: e.target.value,
                          })
                        }
                        required
                      />{" "}
                    </div>{" "}
                    <div className="space-y-2">
                      {" "}
                      <Label>Production Month & Year</Label>{" "}
                      <div className="grid grid-cols-2 gap-2">
                        {" "}
                        <Select
                          value={formData.month}
                          onValueChange={(value) =>
                            setFormData({ ...formData, month: value })
                          }
                        >
                          {" "}
                          <SelectTrigger>
                            {" "}
                            <SelectValue placeholder="Month" />{" "}
                          </SelectTrigger>{" "}
                          <SelectContent>
                            {" "}
                            <SelectItem value="January">
                              January
                            </SelectItem>{" "}
                            <SelectItem value="February">February</SelectItem>{" "}
                            <SelectItem value="March">March</SelectItem>{" "}
                            <SelectItem value="April">April</SelectItem>{" "}
                            <SelectItem value="May">May</SelectItem>{" "}
                            <SelectItem value="June">June</SelectItem>{" "}
                            <SelectItem value="July">July</SelectItem>{" "}
                            <SelectItem value="August">August</SelectItem>{" "}
                            <SelectItem value="September">September</SelectItem>{" "}
                            <SelectItem value="October">October</SelectItem>{" "}
                            <SelectItem value="November">November</SelectItem>{" "}
                            <SelectItem value="December">
                              December
                            </SelectItem>{" "}
                          </SelectContent>{" "}
                        </Select>{" "}
                        <Input
                          placeholder="Year"
                          value={formData.year}
                          onChange={(e) =>
                            setFormData({ ...formData, year: e.target.value })
                          }
                          required
                        />{" "}
                      </div>{" "}
                    </div>{" "}
                  </div>{" "}
                  <div className="grid grid-cols-2 gap-4">
                    {" "}
                    <div className="space-y-2">
                      {" "}
                      <Label htmlFor="role">Role</Label>{" "}
                      <Input
                        id="role"
                        placeholder="e.g. Owner"
                        value={formData.role}
                        onChange={(e) =>
                          setFormData({ ...formData, role: e.target.value })
                        }
                        required
                      />{" "}
                    </div>{" "}
                    <div className="space-y-2">
                      {" "}
                      {profileType === "crew" ? (
                        <>
                          {/* Department */}
                          <div className="space-y-2">
                            <Label>Department</Label>
                            <Select
                              value={formData.departments}
                              onValueChange={handleDepartmentChange}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Select department" />
                              </SelectTrigger>
                              <SelectContent>
                                {departments.map((dept) => (
                                  <SelectItem key={dept.id} value={dept.id}>
                                    {dept.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>

                          {/* Sub Department (Position) */}
                          <div className="space-y-2">
                            <Label>Sub Department</Label>
                            <Select
                              value={formData.position}
                              onValueChange={(value) =>
                                setFormData({ ...formData, position: value })
                              }
                              disabled={!selectedDepartment}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Select sub department" />
                              </SelectTrigger>
                              <SelectContent>
                                {selectedDepartment?.sub_departments?.map(
                                  (sub: any) => (
                                    <SelectItem key={sub.id} value={sub.id}>
                                      {sub.name}
                                    </SelectItem>
                                  ),
                                )}
                              </SelectContent>
                            </Select>
                          </div>
                        </>
                      ) : (
                        <div className="space-y-2">
                          <Label>Categories</Label>
                          <Select
                            value={formData.roleCategory}
                            onValueChange={(value) =>
                              setFormData({ ...formData, roleCategory: value })
                            }
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select category" />
                            </SelectTrigger>
                            <SelectContent>
                              {roleCategories.map((cat) => (
                                <SelectItem key={cat.id} value={cat.id}>
                                  {cat.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      )}
                    </div>{" "}
                  </div>{" "}
                  <div className="grid grid-cols-2 gap-4">
                    {" "}
                    <div className="space-y-2">
                      {" "}
                      <Label>Movie Link</Label>{" "}
                      <Input
                        placeholder="e.g. https://imdb.com/..."
                        value={formData.platform}
                        onChange={(e) =>
                          setFormData({ ...formData, platform: e.target.value })
                        }
                      />{" "}
                    </div>{" "}
                  </div>{" "}
                  <div className="space-y-2">
                    <Label>Movie Poster</Label>

                    <div className="flex items-center justify-center w-full">
                      <label
                        htmlFor="image"
                        className={`group relative flex flex-col items-center justify-center w-full h-40 border-2 border-dashed rounded-xl cursor-pointer transition-all duration-300 ${
                          formData.file
                            ? "border-zinc-300 bg-white"
                            : "border-zinc-200 bg-zinc-50/30 hover:bg-zinc-50 hover:border-zinc-400"
                        }`}
                      >
                        {!formData.file ? (
                          <div className="flex flex-col items-center justify-center pt-5 pb-6 text-zinc-500 group-hover:scale-105 transition-transform duration-300">
                            <div className="p-3 mb-3 rounded-full bg-zinc-100 group-hover:bg-zinc-200 transition-colors">
                              <Camera className="w-6 h-6 text-zinc-400 group-hover:text-zinc-600" />
                            </div>
                            <p className="text-sm font-medium text-zinc-700">
                              Click to upload poster
                            </p>
                            <p className="text-[11px] text-zinc-400 mt-1">
                              SVG, PNG, JPG (Vertical)
                            </p>
                          </div>
                        ) : (
                          <>
                            {/* Preview */}
                            <div className="absolute inset-2 overflow-hidden rounded-lg">
                              <Image
                                src={URL.createObjectURL(formData.file)}
                                alt="Poster preview"
                                fill
                                className="object-cover"
                              />
                            </div>

                            {/* Overlay actions */}
                            <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity" />
                            <button
                              type="button"
                              onClick={(e) => {
                                e.preventDefault();
                                setFormData({ ...formData, file: null });
                              }}
                              className="absolute top-2 right-2 z-10 inline-flex items-center justify-center rounded-full bg-white/90 p-1.5 text-zinc-600 shadow hover:bg-white"
                              aria-label="Remove image"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </>
                        )}

                        <Input
                          id="image"
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0] || null;
                            setFormData({ ...formData, file });
                          }}
                        />
                      </label>
                    </div>
                  </div>
                  <DialogFooter className="pt-4">
                    {" "}
                    <Button type="button" variant="outline" onClick={resetForm}>
                      {" "}
                      Cancel{" "}
                    </Button>{" "}
                    <Button
                      type="submit"
                      className="bg-[#007FFF] hover:bg-[#0066CC] text-white"
                    >
                      {" "}
                      {editingId ? "Update Project" : "Create Project"}{" "}
                    </Button>{" "}
                  </DialogFooter>{" "}
                </form>{" "}
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>

        <Separator />

        {/* LIST */}
        <CardContent className="flex items-center justify-center">
          {filteredProjects.length > 0 ? (
            <div className="flex flex-col gap-4 mt-6 w-full">
              {filteredProjects.map((p: any) => (
                <div
                  key={p.id}
                  className="group flex w-full border items-center p-2.5 bg-white border-zinc-200 rounded-xl shadow-sm hover:shadow-md transition-all"
                >
                  {/* DATE */}
                  {/* <div className="flex flex-col min-w-[80px] pr-6 border-r border-zinc-100"> */}
                  <div className="flex flex-col items-center min-w-20 pr-5 pl-3 border-r border-zinc-100">
                    <span className="text-[10px] text-center font-bold text-zinc-400 uppercase tracking-wider">
                      {p.month}
                    </span>
                    <span className="text-2xl font-bold text-zinc-900 leading-none">
                      {p.year}
                    </span>
                  </div>

                  {/* INFO */}
                  <div className="flex-1 px-6">
                    <h3 className="text-xl font-semibold text-zinc-900 group-hover:text-[#007FFF] transition-colors">
                      {p.title}
                    </h3>
                    <div className="flex flex-wrap font-semibold text-sm items-center gap-x-1">
                      <p className="text-zinc-500">{p.role}</p>
                      <span className="text-gray-500 text-sm">•</span>
                      <p className="text-zinc-500">{p.roleCategory}</p>
                    </div>
                  </div>

                  {/* META */}
                  <div className="flex items-center mr-6">
                    <div className="text-right flex flex-col items-end">
                      <span className="block text-sm font-bold text-zinc-900 leading-tight">
                        {p.productionHouse}
                      </span>
                      <span className="block text-[10px] text-zinc-400 font-bold uppercase tracking-wide mt-1">
                        {p.projectType}
                      </span>

                      <button className="flex items-center gap-1.5 mt-1.5 text-xs font-semibold text-[#007FFF] hover:text-[#0066CC] transition-colors group/link">
                        <span>Watch</span>
                        <ExternalLink className="h-3 w-3 transition-transform group-hover/link:translate-x-0.5" />
                      </button>
                    </div>
                  </div>

                  {/* IMAGE */}
                  <div className="h-16 w-24 rounded-lg relative overflow-hidden border border-zinc-100 group">
                    <Image
                      src={p.image || "/avatar-placeholder.png"}
                      alt={p.title}
                      width={112}
                      height={112}
                      className="h-full w-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />

                    <button className="absolute w-5 items-center justify-center h-5 top-0 right-0 rounded-bl bg-red-600/80 hidden group-hover:flex">
                      <X
                        className="size-4 text-white"
                        onClick={() => deleteProject(p.id)}
                      />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center text-center py-14 animate-in fade-in zoom-in-95 duration-500">
              {/* ICON */}
              <div
                className="relative mb-6"
                onClick={() => setIsOpen((pre) => !pre)}
              >
                <div className="w-20 h-20 rounded-full bg-blue-50 flex items-center justify-center">
                  <FolderOpen className="w-10 h-10 text-[#007FFF]" />
                </div>

                {/* pulse ring */}
                <div className="absolute inset-0 rounded-full border-2 border-blue-200 animate-ping opacity-30" />
                <BadgePlus className="absolute -top-0 text-blue-500 -right-0" />
              </div>

              {/* TITLE */}
              <h2 className="text-xl font-semibold text-zinc-900 mb-2">
                No Projects Yet
              </h2>

              {/* DESCRIPTION */}
              <p className="text-sm text-zinc-500 max-w-sm mb-2 leading-relaxed">
                Start building your portfolio by adding your first project.
                Showcase your work and stand out.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

