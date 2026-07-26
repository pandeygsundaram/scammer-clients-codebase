'use client';
// components/workspace/settings/tabs/MyProjectTab.tsx
// Displays active productions/projects for all account types (market, rental, producer)
// Integrated with filmography API

import React, { useState, useRef, useMemo, useEffect, useCallback } from 'react';
import { Search, Plus, ExternalLink, Loader2, AlertTriangle, X, Upload, Check, Edit2, Trash2, CalendarDays } from 'lucide-react';
import toast from 'react-hot-toast';
import { useQuery } from '@tanstack/react-query';
import {
  useFilmography,
  useCreateFilmography,
  useUpdateFilmography,
  useDeleteFilmography,
  useProjectTypes,
} from '@/lib/api/hooks';
import { useDepartmentList } from '@/lib/api/hooks/useTeamManagement';
import apiClient from '@/lib/api-client';
import {
  buildFilmographyFormData,
  extractUniqueYears,
  getStatusOptions,
  getMonthOptions,
  formatStatus,
  type FilmographyStatus,
  type FilmographyDetail,
} from '@/lib/api/services/filmographyService';

// ─── Types ────────────────────────────────────────────────────────────────────
interface FilterState {
  year: number | 'all';
}

interface FormData {
  project_title: string;
  month: string;
  year: string;
  character_name: string;      // User's role in the project
  production: string;
  status: FilmographyStatus;
  project_link: string;
  awards: string;
  service_type: string;        // Service type (e.g., "Equipment Rental")
  category: string;            // Project type UUID
  role_category: string;       // Cast Category UUID (e.g. "Lead Role")
  department: string;          // Crew Department UUID
  image: File | null;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
function cn(...c: (string | boolean | undefined | null)[]) {
  return c.filter(Boolean).join(' ');
}

// ─── Micro UI ─────────────────────────────────────────────────────────────────
function Card({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <div className={cn('bg-white border border-zinc-200 shadow-sm rounded-xl', className)}>{children}</div>;
}

function CardHeader({ children }: { children: React.ReactNode }) {
  return <div className="px-6 pt-6 pb-4">{children}</div>;
}

const inputCls = 'w-full h-10 px-3 text-sm rounded-lg border border-zinc-200 bg-white shadow-sm transition-colors placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-[#007FFF] focus:border-transparent';
const selectCls = 'w-full h-10 px-3 text-sm rounded-lg border border-zinc-200 bg-white shadow-sm transition-colors focus:outline-none focus:ring-2 focus:ring-[#007FFF] focus:border-transparent';

// ─── Year Dropdown ────────────────────────────────────────────────────────────
function YearDropdown({
  value,
  onChange,
  availableYears,
}: {
  value: number | 'all';
  onChange: (year: number | 'all') => void;
  availableYears: number[];
}) {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setIsOpen(false);
    };
    if (isOpen) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  const label = value === 'all' ? 'All Years' : String(value);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen(o => !o)}
        className="h-10 px-4 flex items-center gap-2 text-sm font-medium text-zinc-700 bg-white border border-zinc-200 rounded-xl hover:bg-zinc-50 transition-colors shadow-sm min-w-[130px] justify-between"
      >
        <div className="flex items-center gap-2">
          <CalendarDays className="h-4 w-4 text-zinc-400 shrink-0" />
          <span>{label}</span>
        </div>
        <svg className={cn('h-4 w-4 text-zinc-400 transition-transform shrink-0', isOpen && 'rotate-180')} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {isOpen && (
        <div className="absolute right-0 top-[calc(100%+6px)] z-50 w-[160px] bg-white border border-zinc-100 rounded-2xl shadow-xl overflow-hidden py-1">
          {(['all', ...availableYears] as (number | 'all')[]).map(yr => {
            const isSelected = yr === value;
            const displayLabel = yr === 'all' ? 'All Years' : String(yr);
            return (
              <button
                key={yr}
                type="button"
                onClick={() => { onChange(yr); setIsOpen(false); }}
                className={cn(
                  'w-full px-4 py-2.5 text-left text-sm flex items-center justify-between transition-colors',
                  isSelected ? 'bg-zinc-100 font-medium text-zinc-900' : 'text-zinc-700 hover:bg-zinc-50'
                )}
              >
                <span>{displayLabel}</span>
                {isSelected && (
                  <svg className="h-4 w-4 text-zinc-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                  </svg>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ─── Delete Confirmation Modal ────────────────────────────────────────────────
function DeleteConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  projectTitle,
  isDeleting,
}: {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  projectTitle: string;
  isDeleting: boolean;
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/30" onClick={onClose} />

      {/* Modal */}
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md">
        <div className="p-6 space-y-4">
          {/* Icon */}
          <div className="flex items-center justify-center w-12 h-12 bg-red-100 rounded-full mx-auto">
            <AlertTriangle className="h-6 w-6 text-red-600" />
          </div>

          {/* Header */}
          <div className="text-center">
            <h3 className="text-lg font-bold text-zinc-900">Delete Project</h3>
            <p className="text-sm text-zinc-500 mt-2">
              Are you sure you want to delete <span className="font-semibold">"{projectTitle}"</span>? This action cannot be undone.
            </p>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3 pt-2">
            <button
              onClick={onClose}
              disabled={isDeleting}
              className="flex-1 h-10 px-4 text-sm font-medium text-zinc-700 border border-zinc-200 rounded-lg hover:bg-zinc-50 transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              onClick={onConfirm}
              disabled={isDeleting}
              className="flex-1 h-10 px-4 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                'Delete'
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── New Project Modal ────────────────────────────────────────────────────────
function NewProjectModal({
  isOpen,
  onClose,
  onSuccess,
  editProject,
  variant = 'agency',
}: {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  editProject?: FilmographyDetail | null;
  variant?: MyProjectVariant;
}) {
  const { mutate: createProject, isPending: isCreating } = useCreateFilmography();
  const { mutate: updateProject, isPending: isUpdating } = useUpdateFilmography();
  const { data: projectTypes = [] } = useProjectTypes();

  const isCast = variant === 'cast';
  const isCrew = variant === 'crew';

  // Cast picks a Category (role_category); crew picks a Department. Only fetch
  // the lookup the current account type needs.
  const { data: roleCategories = [] } = useQuery<{ id: string; name: string }[]>({
    queryKey: ['filmography-role-categories'],
    enabled: isCast,
    staleTime: 30 * 60 * 1000,
    queryFn: async () => {
      const res: any = await apiClient.get('/api/audition-projects/role-category/', {
        params: { paginate: 'False' },
      });
      const json = res?.data ?? res;
      const list = json?.results ?? json?.data?.results ?? json ?? [];
      return Array.isArray(list)
        ? list.map((r: any) => ({ id: r.id, name: r.name }))
        : [];
    },
  });
  const { data: departments = [] } = useDepartmentList(isCrew);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const isEditMode = !!editProject;
  const isPending = isCreating || isUpdating;

  // Feature Film is the default — find its ID once types load
  const defaultCategoryId = React.useMemo(
    () => projectTypes.find(t => t.code === 'feature_film')?.id ?? '',
    [projectTypes]
  );

  const [formData, setFormData] = useState<FormData>({
    project_title: '',
    month: '',
    year: '',
    character_name: '',
    production: '',
    status: 'pre_production',
    project_link: '',
    awards: '',
    service_type: '',
    category: '',
    role_category: '',
    department: '',
    image: null,
  });

  // Initialize form with edit data
  React.useEffect(() => {
    if (editProject) {
      setFormData({
        project_title: editProject.project_title || '',
        month: editProject.month || '',
        year: editProject.year ? String(editProject.year) : '',
        character_name: editProject.character_name || '',
        production: editProject.production || '',
        status: editProject.status || 'pre_production',
        project_link: editProject.project_link || '',
        awards: editProject.awards || '',
        service_type: editProject.service_type ?? '',
        category: typeof editProject.category === 'object'
          ? (editProject.category?.id ?? defaultCategoryId)
          : (editProject.category ?? defaultCategoryId),
        role_category: typeof editProject.role_category === 'object'
          ? (editProject.role_category?.id ?? '')
          : (editProject.role_category ?? ''),
        // `department` is returned by the API but not on the type.
        department: (editProject as any).department?.id ?? '',
        image: null,
      });
      setImagePreview(editProject.image || null);
    } else {
      // Reset for new project
      setFormData({
        project_title: '',
        month: '',
        year: '',
        character_name: '',
        production: '',
        status: 'pre_production',
        project_link: '',
        awards: '',
        service_type: '',
        category: defaultCategoryId,
        role_category: '',
        department: '',
        image: null,
      });
      setImagePreview(null);
    }
  }, [editProject, isOpen, defaultCategoryId]);

  // When project types load and we're in new mode, set the default category
  React.useEffect(() => {
    if (!editProject && defaultCategoryId) {
      setFormData(prev => prev.category === '' ? { ...prev, category: defaultCategoryId } : prev);
    }
  }, [defaultCategoryId, editProject]);

  if (!isOpen) return null;

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be less than 5MB');
      return;
    }

    setFormData({ ...formData, image: file });
    setImagePreview(URL.createObjectURL(file));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Note: According to Swagger spec, all fields are nullable (x-nullable: true)
    // However, we'll keep basic validation for better UX
    // Only validate that at least project_title is provided
    if (!formData.project_title.trim()) {
      toast.error('Project title is required');
      return;
    }

    const fd = buildFilmographyFormData({
      category: formData.category || null,
      month: formData.month || null,
      year: formData.year ? parseInt(formData.year) : null,
      project_title: formData.project_title || null,
      // Cast sends the Category (role_category); crew sends the Department.
      role_category: isCast ? formData.role_category || null : null,
      department: isCrew ? formData.department || null : null,
      character_name: formData.character_name || null,
      production: formData.production || null,
      project_link: formData.project_link || null,
      service_type: formData.service_type || null,
      status: formData.status,
      awards: formData.awards || null,
      image: formData.image,
    });

    if (isEditMode && editProject) {
      // Update existing project
      updateProject({ id: editProject.id, data: fd }, {
        onSuccess: () => {
          onSuccess();
          onClose();
        },
        onError: (error) => {
          toast.error(`Failed to update project: ${error.message}`);
        },
      });
    } else {
      // Create new project
      createProject(fd, {
        onSuccess: () => {
          onSuccess();
          onClose();
        },
        onError: (error) => {
          toast.error(`Failed to create project: ${error.message}`);
        },
      });
    }
  };

  const monthOptions = getMonthOptions();
  const statusOptions = getStatusOptions();
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 50 }, (_, i) => currentYear - i);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4 py-6">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/30" onClick={onClose} />

      {/* Modal - Fixed size with scrollable content */}
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col">
        <form onSubmit={handleSubmit} className="flex flex-col h-full overflow-hidden">
          {/* Header - Fixed */}
          <div className="px-4 sm:px-6 md:px-8 pt-6 pb-4 border-b border-zinc-100 shrink-0">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-2xl font-bold text-zinc-900">
                  {isEditMode ? 'Edit Production' : 'Add New Production'}
                </h2>
                <p className="text-sm text-zinc-500 mt-1">
                  {isEditMode ? 'Update the details for this film or project.' : 'Enter the details for the new film or project.'}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="text-zinc-400 hover:text-zinc-600 transition-colors shrink-0 ml-4"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
          </div>

          {/* Form Content - Scrollable */}
          <div className="flex-1 overflow-y-auto px-4 sm:px-6 md:px-8 py-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
              {/* Project Title */}
              <div className="col-span-1 md:col-span-1 space-y-2">
                <label className="block text-sm font-semibold text-zinc-900">
                  Project Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. The Matrix 5"
                  value={formData.project_title}
                  onChange={(e) => setFormData({ ...formData, project_title: e.target.value })}
                  className={inputCls}
                />
              </div>

              {/* Production Month & Year */}
              <div className="col-span-1 md:col-span-1 space-y-2">
                <label className="block text-sm font-semibold text-zinc-900">
                  Production Month & Year
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {/* Month Select with Custom Styling */}
                  <div className="relative">
                    <select
                      value={formData.month}
                      onChange={(e) => setFormData({ ...formData, month: e.target.value })}
                      className={cn(selectCls, "appearance-none pr-10")}
                    >
                      <option value="">Month</option>
                      {monthOptions.map(opt => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                      ))}
                    </select>
                    {/* Custom Dropdown Arrow */}
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                      <svg className="h-4 w-4 text-zinc-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </div>
                  </div>

                  {/* Year Input with Validation */}
                  <input
                    type="number"
                    placeholder="Year"
                    value={formData.year}
                    onChange={(e) => {
                      const value = e.target.value;
                      // Allow empty or any number during typing
                      setFormData({ ...formData, year: value });
                    }}
                    onBlur={(e) => {
                      const value = e.target.value;
                      if (value && (parseInt(value) < 1900 || parseInt(value) > 5000)) {
                        toast.error('Year must be between 1900 and 5000');
                        setFormData({ ...formData, year: '' });
                      }
                    }}
                    min="1900"
                    max="5000"
                    className={cn(inputCls, "[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none")}
                  />
                </div>
              </div>

              {/* Role */}
              <div className="col-span-1 md:col-span-1 space-y-2">
                <label className="block text-sm font-semibold text-zinc-900">
                  Role
                </label>
                <input
                  type="text"
                  placeholder="e.g. Marketing"
                  value={formData.character_name}
                  onChange={(e) => setFormData({ ...formData, character_name: e.target.value })}
                  className={inputCls}
                />
                <p className="text-xs text-zinc-400">Your role in this project</p>
              </div>

              {/* Cast: Category (role_category). Crew: Department.
                  Agency: Service Type. */}
              {isCast ? (
                <div className="col-span-1 md:col-span-1 space-y-2">
                  <label className="block text-sm font-semibold text-zinc-900">
                    Category
                  </label>
                  <div className="relative">
                    <select
                      value={formData.role_category}
                      onChange={(e) => setFormData({ ...formData, role_category: e.target.value })}
                      className={cn(selectCls, "appearance-none pr-10")}
                    >
                      <option value="">
                        {roleCategories.length === 0 ? 'Loading...' : 'Select category'}
                      </option>
                      {roleCategories.map((rc) => (
                        <option key={rc.id} value={rc.id}>{rc.name}</option>
                      ))}
                    </select>
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                      <svg className="h-4 w-4 text-zinc-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </div>
                  </div>
                  <p className="text-xs text-zinc-400">Your casting category</p>
                </div>
              ) : isCrew ? (
                <div className="col-span-1 md:col-span-1 space-y-2">
                  <label className="block text-sm font-semibold text-zinc-900">
                    Department
                  </label>
                  <div className="relative">
                    <select
                      value={formData.department}
                      onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                      className={cn(selectCls, "appearance-none pr-10")}
                    >
                      <option value="">
                        {departments.length === 0 ? 'Loading...' : 'Select department'}
                      </option>
                      {departments.map((d) => (
                        <option key={d.id} value={d.id}>{d.name}</option>
                      ))}
                    </select>
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                      <svg className="h-4 w-4 text-zinc-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </div>
                  </div>
                  <p className="text-xs text-zinc-400">Your department</p>
                </div>
              ) : (
                <div className="col-span-1 md:col-span-1 space-y-2">
                  <label className="block text-sm font-semibold text-zinc-900">
                    Service Type
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Newspaper, PR Strategy, Market Advisor"
                    value={formData.service_type ?? ''}
                    onChange={(e) => setFormData({ ...formData, service_type: e.target.value })}
                    className={inputCls}
                  />
                  <p className="text-xs text-zinc-400">Type of service provided</p>
                </div>
              )}

              {/* Project Type + Production House - side by side */}
              <div className="col-span-1 md:col-span-1 space-y-2">
                <label className="block text-sm font-semibold text-zinc-900">
                  Project Type
                </label>
                <div className="relative">
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className={cn(selectCls, "appearance-none pr-10")}
                  >
                    {projectTypes.length === 0 && (
                      <option value="">Loading...</option>
                    )}
                    {projectTypes.map(type => (
                      <option key={type.id} value={type.id}>{type.name}</option>
                    ))}
                  </select>
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                    <svg className="h-4 w-4 text-zinc-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>
              </div>

              {/* Production House */}
              <div className="col-span-1 md:col-span-1 space-y-2">
                <label className="block text-sm font-semibold text-zinc-900">
                  Production House
                </label>
                <input
                  type="text"
                  placeholder="e.g. Warner Bros."
                  value={formData.production}
                  onChange={(e) => setFormData({ ...formData, production: e.target.value })}
                  className={inputCls}
                />
              </div>

              {/* Status */}
              <div className="col-span-1 md:col-span-1 space-y-2">
                <label className="block text-sm font-semibold text-zinc-900">
                  Status
                </label>
                <div className="relative">
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as FilmographyStatus })}
                    className={cn(selectCls, "appearance-none pr-10")}
                  >
                    {statusOptions.map(opt => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                  {/* Custom Dropdown Arrow */}
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                    <svg className="h-4 w-4 text-zinc-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>
              </div>

              {/* Movie Link */}
              <div className="col-span-1 md:col-span-1 space-y-2">
                <label className="block text-sm font-semibold text-zinc-900">
                  Movie Link
                </label>
                <input
                  type="url"
                  placeholder="e.g. https://imdb.com/..."
                  value={formData.project_link}
                  onChange={(e) => setFormData({ ...formData, project_link: e.target.value })}
                  className={inputCls}
                />
              </div>

              {/* Awards */}
              <div className="col-span-1 md:col-span-2 space-y-2">
                <label className="block text-sm font-semibold text-zinc-900">
                  Awards
                </label>
                <input
                  type="text"
                  placeholder="e.g. National Film Award"
                  value={formData.awards}
                  onChange={(e) => setFormData({ ...formData, awards: e.target.value })}
                  className={inputCls}
                />
              </div>

              {/* Movie Poster */}
              <div className="col-span-1 md:col-span-2 space-y-2">
                <label className="block text-sm font-semibold text-zinc-900">
                  Movie Poster
                </label>
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="group border-2 border-dashed border-zinc-200 rounded-lg p-6 md:p-8 text-center cursor-pointer hover:border-[#007FFF] hover:bg-zinc-50 transition-colors"
                >
                  {imagePreview ? (
                    <div className="flex flex-col items-center gap-3">
                      <img src={imagePreview} alt="Preview" className="h-24 md:h-32 w-auto rounded-lg object-cover" />
                      <p className="text-sm text-zinc-600 group-hover:scale-105 transition-transform">Click to change poster</p>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-3">
                      {/* Camera Icon in Circle */}
                      <div className="h-16 w-16 rounded-full bg-zinc-100 flex items-center justify-center group-hover:scale-110 transition-transform">
                        <svg className="h-8 w-8 text-zinc-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                          <path strokeLinecap="round" strokeLinejoin="round" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                      </div>
                      <div className="group-hover:scale-105 transition-transform">
                        <p className="text-sm font-medium text-zinc-600">Click to upload poster</p>
                        <p className="text-xs text-zinc-400 mt-1">SVG, PNG, JPG (Vertical)</p>
                      </div>
                    </div>
                  )}
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </div>
            </div>
          </div>

          {/* Actions - Fixed at bottom */}
          <div className="px-4 sm:px-6 md:px-8 py-4 border-t border-zinc-100 shrink-0">
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                disabled={isPending}
                className="h-10 px-6 text-sm font-medium text-zinc-700 border border-zinc-200 rounded-lg hover:bg-zinc-50 transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isPending}
                className="h-10 px-6 bg-[#007FFF] text-white rounded-lg text-sm font-medium hover:bg-[#0066CC] transition-colors disabled:opacity-50 flex items-center gap-2"
              >
                {isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    {isEditMode ? 'Updating...' : 'Creating...'}
                  </>
                ) : (
                  isEditMode ? 'Update Project' : 'Create Project'
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── MyProjectTab ─────────────────────────────────────────────────────────────
// `variant` controls the extra project detail shown on each row:
//   - "agency" (default): Role - Service Type, and Status below the production
//     house. Used by the Rental / Marketing / Producer agency settings.
//   - "cast": Role/Character - Category (role_category), and Project Type below
//     the production house.
//   - "crew": Role - Department, and Project Type below the production house.
type MyProjectVariant = 'agency' | 'cast' | 'crew';

export default function MyProjectTab({ variant = 'agency' }: { variant?: MyProjectVariant } = {}) {
  const isCastCrew = variant === 'cast' || variant === 'crew';
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('');
  const [filters, setFilters] = useState<FilterState>({ year: 'all' });
  const [isNewProjectModalOpen, setIsNewProjectModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<FilmographyDetail | null>(null);
  const [deletingProject, setDeletingProject] = useState<FilmographyDetail | null>(null);

  const { mutate: deleteProject, isPending: isDeleting } = useDeleteFilmography();

  // Debounce search query - wait 600ms after user stops typing
  // Increased from 500ms to 600ms for better stability
  useEffect(() => {
    // Trim and validate search query before debouncing
    const trimmedQuery = searchQuery.trim();
    
    const timer = setTimeout(() => {
      // Only set debounced query if it's different and valid
      // This prevents unnecessary API calls
      if (trimmedQuery !== debouncedSearchQuery) {
        setDebouncedSearchQuery(trimmedQuery);
      }
    }, 600);

    return () => clearTimeout(timer);
  }, [searchQuery, debouncedSearchQuery]);

  // Build API filters using debounced search with proper validation
  // Note: The backend 'search' parameter searches across multiple fields:
  // - project_title
  // - production (production house)
  // - character_name (role)
  // - stats (service type)
  // - year
  const apiFilters = useMemo(() => {
    const apiParams: {
      search?: string;
      year?: number;
    } = {};

    if (debouncedSearchQuery && debouncedSearchQuery.length > 0) {
      apiParams.search = debouncedSearchQuery;
    }

    if (filters.year !== 'all') {
      apiParams.year = filters.year;
    }

    return apiParams;
  }, [debouncedSearchQuery, filters]);

  // Fetch filmography with filters
  const { data, isLoading, error } = useFilmography(apiFilters);

  // Extract unique years for filter dropdown
  const availableYears = useMemo(() => {
    if (!data?.results) return [];
    return extractUniqueYears(data.results);
  }, [data]);

  const projects = data?.results || [];

  // Handlers with useCallback for performance optimization
  const handleEdit = useCallback((project: FilmographyDetail) => {
    setEditingProject(project);
    setIsNewProjectModalOpen(true);
  }, []);

  const handleDelete = useCallback((project: FilmographyDetail) => {
    setDeletingProject(project);
  }, []);

  const confirmDelete = useCallback(() => {
    if (!deletingProject) return;
    
    deleteProject(deletingProject.id, {
      onSuccess: () => {
        setDeletingProject(null);
      },
      onError: (error) => {
        toast.error(`Failed to delete project: ${error.message}`);
      },
    });
  }, [deletingProject, deleteProject]);

  const handleModalClose = useCallback(() => {
    setIsNewProjectModalOpen(false);
    setEditingProject(null);
  }, []);

  const handleSearchChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  }, []);

  return (
    <>
      {/* Main Container Card - Active Productions */}
      <Card className="shadow-[0_2px_8px_rgba(0,0,0,0.04),0_1px_2px_rgba(0,0,0,0.06)] border-zinc-200">
        {/* Header Section */}
        <CardHeader>
          {/* Mobile Layout - Stack vertically */}
          <div className="flex flex-col gap-4 md:hidden">
            <div className="space-y-1">
              <h2 className="settings-section-heading">Active Productions</h2>
              <p className="settings-section-subheading">
                Manage and track the films currently serviced by the agency.
              </p>
            </div>

            {/* Search Bar - Full Width on Mobile */}
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
              <input
                type="text"
                placeholder="Search projects..."
                value={searchQuery}
                onChange={handleSearchChange}
                className="h-10 pl-9 pr-10 w-full text-sm rounded-xl bg-gray-100/80 border border-zinc-200 shadow-sm transition-colors placeholder:text-zinc-400 focus:outline-none focus:ring-1 focus:ring-[#007FFF] focus:border-transparent"
              />
              {searchQuery && searchQuery !== debouncedSearchQuery && (
                <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400 animate-spin" />
              )}
            </div>

            {/* Action Buttons - Stack on Mobile */}
            <div className="flex items-center gap-3">
              {/* Year Dropdown */}
              <YearDropdown
                value={filters.year}
                onChange={(yr) => setFilters(f => ({ ...f, year: yr }))}
                availableYears={availableYears}
              />

              {/* New Project Button */}
              <button
                onClick={() => setIsNewProjectModalOpen(true)}
                className="h-10 px-5 flex items-center justify-center gap-2 bg-[#007FFF] text-white rounded-lg text-sm font-medium hover:bg-[#0066CC] transition-colors shadow-sm"
              >
                <Plus className="h-4 w-4" />
                New Project
              </button>
            </div>
          </div>

          {/* Desktop Layout - Single row with title on left, controls on right */}
          <div className="hidden md:flex items-start justify-between gap-6">
            {/* Left: Title and Subtitle */}
            <div className="space-y-1">
              <h2 className="settings-section-heading">Active Productions</h2>
              <p className="settings-section-subheading">
                Manage and track the films currently serviced by the agency.
              </p>
            </div>

            {/* Right: Search, Filter, and New Project */}
            <div className="flex flex-row items-end gap-3 min-w-0 shrink-0">
              {/* Search Bar */}
              <div className="relative w-[230px]">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
                <input
                  type="text"
                  placeholder="Search projects..."
                  value={searchQuery}
                  onChange={handleSearchChange}
                  className="h-10 pl-11 pr-11 w-full text-sm rounded-xl border bg-gray-100/80 border-zinc-200 shadow-sm transition-colors placeholder:text-zinc-400 focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500"
                />
                {searchQuery && searchQuery !== debouncedSearchQuery && (
                  <Loader2 className="absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400 animate-spin" />
                )}
              </div>

              {/* Year Dropdown + New Project */}
              <div className="flex items-center gap-3">
                <YearDropdown
                  value={filters.year}
                  onChange={(yr) => setFilters(f => ({ ...f, year: yr }))}
                  availableYears={availableYears}
                />

                {/* Vertical Divider */}
                <div className="h-8 w-px bg-zinc-200"></div>

                {/* New Project Button */}
                <button
                  onClick={() => setIsNewProjectModalOpen(true)}
                  className="h-10 px-6 flex items-center justify-center gap-2.5 bg-[#007FFF] text-white rounded-xl text-sm font-semibold hover:bg-[#0066CC] transition-colors shadow-sm"
                >
                  <Plus className="h-4 w-4" />
                  New Project
                </button>
              </div>
            </div>
          </div>
        </CardHeader>

        {/* Divider Line */}
        <div className="border-b border-zinc-200"></div>

        {/* Projects List - Inside main container with padding */}
        <div className="p-6 space-y-4">
        {isLoading ? (
          <Card className="shadow-[0_2px_8px_rgba(0,0,0,0.04),0_1px_2px_rgba(0,0,0,0.06)] border-zinc-200">
            <div className="flex items-center justify-center py-20">
              <Loader2 className="h-7 w-7 animate-spin text-[#007FFF]" />
            </div>
          </Card>
        ) : error ? (
          <Card className="shadow-[0_2px_8px_rgba(0,0,0,0.04),0_1px_2px_rgba(0,0,0,0.06)] border-zinc-200">
            <div className="flex flex-col items-center gap-4 py-16 text-center px-4">
              <AlertTriangle className="h-8 w-8 text-red-400" />
              <div className="space-y-2">
                <p className="text-sm text-zinc-600 font-medium">Failed to load projects</p>
                <p className="text-xs text-zinc-400 max-w-md">
                  {(error as any)?.response?.data?.message || 
                   (error as any)?.message || 
                   'An error occurred while fetching projects. Please try again.'}
                </p>
              </div>
              <button
                onClick={() => window.location.reload()}
                className="h-9 px-4 text-sm font-medium text-white bg-[#007FFF] rounded-lg hover:bg-[#0066CC] transition-colors"
              >
                Retry
              </button>
            </div>
          </Card>
        ) : projects.length === 0 ? (
          <Card className="shadow-[0_2px_8px_rgba(0,0,0,0.04),0_1px_2px_rgba(0,0,0,0.06)] border-zinc-200">
            <div className="flex flex-col items-center gap-3 py-16 text-center px-4">
              <AlertTriangle className="h-8 w-8 text-zinc-300" />
              <p className="text-sm text-zinc-600 font-medium">
                {debouncedSearchQuery || filters.year !== 'all'
                  ? 'No projects found matching your filters'
                  : 'No active productions yet'}
              </p>
              <p className="text-xs text-zinc-400">
                {debouncedSearchQuery || filters.year !== 'all'
                  ? 'Try adjusting your search or filters'
                  : 'Click "New Project" to add your first production'}
              </p>
            </div>
          </Card>
        ) : (
          projects.map((project) => {
            // Cast shows the Category (role_category); crew shows the Department.
            // The API returns `department` as an object but it isn't on the type.
            const departmentName = (project as any).department?.name as string | undefined;
            const categoryName = project.role_category?.name; // cast Category, e.g. "Lead Role"
            const projectTypeName = typeof project.category === 'object'
              ? project.category?.name
              : undefined; // project type, e.g. "Feature Film"

            // Line under the title: Role + (Category | Department) for cast/crew;
            // Role + Service Type for agency accounts.
            const roleLine = isCastCrew
              ? [project.character_name, variant === 'crew' ? departmentName : categoryName]
                  .filter(Boolean)
                  .join(' • ')
              : [project.character_name, project.service_type].filter(Boolean).join(' • ');

            // Line under the production house: Project Type for cast/crew;
            // Status for agency accounts.
            const secondaryLine = isCastCrew
              ? projectTypeName
              : project.status
                ? formatStatus(project.status)
                : '';

            return (
            <Card key={project.id} className="group shadow-[0_2px_8px_rgba(0,0,0,0.04),0_1px_2px_rgba(0,0,0,0.06)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.12),0_2px_8px_rgba(0,0,0,0.08)] border-zinc-200 bg-white transition-shadow duration-200">
              <div className="p-4 md:px-5 md:py-3.5">
                {/* Mobile Layout (< md) */}
                <div className="md:hidden space-y-4">
                  {/* Top Row: Date Badge + Thumbnail */}
                  <div className="flex items-start justify-between gap-4">
                    {/* Date Badge */}
                    <div className="flex flex-col items-center justify-center w-16 h-16 shrink-0">
                      <span className="text-[10px] font-bold text-[#9F9FA9] uppercase tracking-wider">
                        {project.month || 'N/A'}
                      </span>
                      <span className="text-xl font-bold text-[#18181B] leading-none mt-1">
                        {project.year || '—'}
                      </span>
                    </div>

                    {/* Thumbnail */}
                    {project.image ? (
                      <div className="w-16 h-16 rounded-lg overflow-hidden border border-zinc-200 bg-zinc-100 shrink-0">
                        <img
                          src={project.image}
                          alt={project.project_title || 'Project'}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        />
                      </div>
                    ) : (
                      <div className="w-16 h-16 rounded-lg border border-zinc-200 bg-zinc-50 flex items-center justify-center shrink-0">
                        <svg className="h-6 w-6 text-zinc-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                        </svg>
                      </div>
                    )}
                  </div>

                  {/* Project Details */}
                  <div className="space-y-2">
                    <h3 className="text-base font-bold text-zinc-900">
                      {project.project_title || 'Untitled Project'}
                    </h3>

                    {project.production && (
                      <p className="text-sm font-semibold text-zinc-700">
                        {project.production}
                      </p>
                    )}

                    {secondaryLine && (
                      <p className="text-xs text-zinc-400 uppercase tracking-wider">
                        {secondaryLine}
                      </p>
                    )}

                    {/* Tags */}
                    <div className="flex items-center gap-2 flex-wrap">
                      {/* Role + Category / Department (cast/crew) or Service Type (agency) */}
                      {roleLine && (
                        <span className="text-xs text-zinc-600 bg-zinc-50 px-2 py-1 rounded border border-zinc-200">
                          {roleLine}
                        </span>
                      )}

                      {project.awards && (
                        <span className="inline-flex items-center gap-1.5 px-2 py-1 bg-zinc-100 border border-zinc-200 rounded text-xs font-medium text-zinc-700">
                          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-3 h-3 fill-zinc-300 text-zinc-700">
                            <circle cx="12" cy="8" r="7"></circle>
                            <polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"></polyline>
                          </svg>
                          {project.awards}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center gap-3 pt-2 border-t border-zinc-100">
                    {project.project_link && (
                      <a
                        href={project.project_link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 h-9 flex items-center justify-center gap-1.5 text-xs font-medium text-[#007FFF] border border-[#007FFF] rounded-lg hover:bg-[#007FFF] hover:text-white transition-colors"
                      >
                        Watch
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                    <button
                      onClick={() => handleEdit(project)}
                      className="flex-1 h-9 flex items-center justify-center gap-1.5 text-xs font-medium text-zinc-700 border border-zinc-200 rounded-lg hover:bg-zinc-50 transition-colors"
                      title="Edit project"
                    >
                      <Edit2 className="h-3 w-3" />
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(project)}
                      className="flex-1 h-9 flex items-center justify-center gap-1.5 text-xs font-medium text-red-600 border border-red-200 rounded-lg hover:bg-red-50 transition-colors"
                      title="Delete project"
                    >
                      <Trash2 className="h-3 w-3" />
                      Delete
                    </button>
                  </div>
                </div>

                {/* Desktop Layout (>= md) - New Design */}
                <div className="hidden md:flex items-center gap-6 py-1">
                  {/* Left: Date Badge (no background) */}
                  <div className="flex flex-col items-start justify-center w-[72px] h-[72px] shrink-0">
                    <span className="pl-0.5 text-[10px] font-bold text-[#9F9FA9] uppercase tracking-wider">
                      {project.month || 'N/A'}
                    </span>
                    <span className="text-2xl font-bold text-[#18181B] leading-none">
                      {project.year || '—'}
                    </span>
                  </div>

                  {/* Vertical Divider after date */}
                  <div className="h-14 w-px bg-zinc-200 shrink-0"></div>

                  {/* Middle: Project Details */}
                  <div className="flex-1 min-w-0 space-y-1">
                    {/* Project Title - blue on hover */}
                    <h3 className="text-lg font-bold text-zinc-900 group-hover:text-[#007FFF] transition-colors">
                      {project.project_title || 'Untitled Project'}
                    </h3>

                    {/* Service Info & Award */}
                    <div className="flex items-center gap-3 flex-wrap">
                      {/* Role + Category / Department (cast/crew) or Service Type (agency) */}
                      {roleLine && (
                        <span className="text-sm font-medium text-zinc-600">
                          {roleLine}
                        </span>
                      )}

                      {/* Award Badge with proper icon */}
                      {project.awards && (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-zinc-100 border border-zinc-200 rounded-full text-xs font-normal text-[#18181B]">
                          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-3 h-3 fill-zinc-300 text-zinc-700">
                            <circle cx="12" cy="8" r="7"></circle>
                            <polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"></polyline>
                          </svg>
                          {project.awards}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Right: Production Info & Thumbnail */}
                  <div className="flex items-center gap-4 shrink-0">
                    {/* Production Company & Status */}
                    <div className="text-right space-y-1">
                      {project.production && (
                        <p className="text-sm font-bold text-[#18181B]">
                          {project.production}
                        </p>
                      )}
                      {secondaryLine && (
                        <p className="text-[10px] font-medium text-zinc-500 uppercase tracking-wider">
                          {secondaryLine}
                        </p>
                      )}
                      {/* Watch Link */}
                      {project.project_link && (
                        <a
                          href={project.project_link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#007FFF] hover:text-[#0066CC] transition-colors"
                        >
                          Watch
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>

                    {/* Thumbnail */}
                    {project.image ? (
                      <div className="w-[92px] h-[62px] rounded-xl overflow-hidden border border-zinc-200 bg-zinc-100 shrink-0 shadow-sm">
                        <img
                          src={project.image}
                          alt={project.project_title || 'Project'}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        />
                      </div>
                    ) : (
                      <div className="w-[92px] h-[62px] rounded-xl border border-zinc-200 bg-zinc-50 flex items-center justify-center shrink-0">
                        <svg className="h-10 w-10 text-zinc-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                        </svg>
                      </div>
                    )}

                    {/* Edit & Delete Icons - Hidden by default, visible on hover */}
                    <div className="flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => handleEdit(project)}
                        className="p-1.5 text-zinc-600 hover:text-[#007FFF] hover:bg-zinc-50 rounded transition-colors"
                        title="Edit project"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(project)}
                        className="p-1.5 text-zinc-600 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                        title="Delete project"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
            );
          })
        )}
        </div>
      </Card>

      {/* Modals */}

      <NewProjectModal
        isOpen={isNewProjectModalOpen}
        onClose={handleModalClose}
        onSuccess={() => {
          // Success handled by mutation hook (cache invalidation)
        }}
        editProject={editingProject}
        variant={variant}
      />

      <DeleteConfirmModal
        isOpen={!!deletingProject}
        onClose={() => setDeletingProject(null)}
        onConfirm={confirmDelete}
        projectTitle={deletingProject?.project_title || ''}
        isDeleting={isDeleting}
      />
    </>
  );
}
