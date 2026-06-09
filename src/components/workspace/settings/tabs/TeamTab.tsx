'use client';
// components/workspace/settings/tabs/TeamTab.tsx
// Two sections with SINGLE API call:
// 1. Team Management (internal members - user_type: 'members')
// 2. Meet the Team (external experts - user_type: 'experts')

import React, { useState, useRef, useCallback, useMemo, useEffect } from 'react';
import { Loader2, Plus, Trash2, Upload, X, Users, AlertTriangle, ExternalLink, Edit2, Search } from 'lucide-react';
import {
  useAllTeamMembers,
  useUserList,
  useCreateTeamMember,
  useUpdateTeamMember,
  useDeleteTeamMember,
} from '@/lib/api/hooks';
import type { TeamMemberV2, UserListItem } from '@/lib/api/services/accountService';

// ─── Custom Permission Dropdown ───────────────────────────────────────────────
function PermissionDropdown({
  value,
  onChange,
  memberId,
}: {
  value: 'viewer' | 'editor';
  onChange: (newValue: 'viewer' | 'editor') => void;
  memberId: string;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isOpen]);

  const options: Array<{ value: 'viewer' | 'editor'; label: string }> = [
    { value: 'editor', label: 'Editor' },
    { value: 'viewer', label: 'Viewer' },
  ];

  return (
    <div ref={dropdownRef} className="relative w-[180px]">
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "w-full h-10 pl-4 pr-10 text-sm font-medium text-zinc-900 bg-white rounded-full appearance-none cursor-pointer transition-all text-left capitalize",
          isOpen
            ? "border-2 border-emerald-500 ring-2 ring-emerald-500/20"
            : "border-2 border-zinc-200 hover:bg-zinc-50"
        )}
      >
        {value}
        <svg
          className={cn(
            "absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400 transition-transform",
            isOpen && "rotate-180"
          )}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute z-50 w-full mt-2 bg-white border border-zinc-200 rounded-2xl shadow-lg overflow-hidden p-2">
          {options.map((option) => {
            const isSelected = option.value === value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => {
                  onChange(option.value);
                  setIsOpen(false);
                }}
                className={cn(
                  "w-full px-4 py-3 text-left text-sm font-medium transition-colors flex items-center justify-between gap-3 rounded-xl",
                  isSelected
                    ? "bg-white text-zinc-900"
                    : "text-zinc-700 hover:bg-zinc-100"
                )}
              >
                <span className="capitalize flex-1">{option.label}</span>
                {isSelected && (
                  <svg
                    className="h-5 w-5 text-zinc-900 shrink-0"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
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

// ─── Helpers ──────────────────────────────────────────────────────────────────
function cn(...c: (string | boolean | undefined | null)[]) {
  return c.filter(Boolean).join(' ');
}

// ─── Micro UI ─────────────────────────────────────────────────────────────────
function Card({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <div className={cn('bg-white border border-zinc-200 shadow-sm rounded-xl', className)}>{children}</div>;
}

const inputCls = 'w-full h-10 px-3 text-sm rounded-lg border border-zinc-200 bg-white shadow-sm transition-colors placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-[#007FFF] focus:border-transparent';

// ─── Invite Member Modal ──────────────────────────────────────────────────────
function InviteMemberModal({
  isOpen,
  onClose,
  onSuccess,
  existingMembers = [],
}: {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  existingMembers?: TeamMemberV2[];
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTab, setSelectedTab] = useState('All');

  // Enable query only when modal is open
  const { data: users = [], isLoading, refetch } = useUserList(isOpen);
  const { mutate: addMember, isPending: isAdding } = useCreateTeamMember();
  const { mutate: deleteMember, isPending: isDeleting } = useDeleteTeamMember();

  // Refetch users when modal opens (in case data is stale)
  React.useEffect(() => {
    if (isOpen) {
      console.log('[InviteMemberModal] Modal opened, refetching users...');
      refetch();
    }
  }, [isOpen, refetch]);

  // Filter tabs (integration-ready for sub_department)
  const filterTabs = ['All', 'Voice Artist', 'Dubbing Engineer', 'Director', 'Asst Director'];

  // Check if a user is already added as a member
  const isUserAdded = useCallback((userId: string) => {
    return existingMembers.some(member =>
      typeof member.user === 'string' ? member.user === userId : member.user?.id === userId
    );
  }, [existingMembers]);

  // Get the member ID for a user (for deletion)
  const getMemberId = useCallback((userId: string) => {
    const member = existingMembers.find(m =>
      typeof m.user === 'string' ? m.user === userId : m.user?.id === userId
    );
    return member?.id;
  }, [existingMembers]);

  // Filter users by search and tab
  const filteredUsers = useMemo(() => {
    let filtered = users;

    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter((user: UserListItem) => {
        const fullName = (user.full_name || '').toLowerCase();
        const email = (user.email || '').toLowerCase();
        return fullName.includes(query) || email.includes(query);
      });
    }

    // Tab filter (integration-ready for sub_department)
    // When backend adds sub_department field, uncomment:
    // if (selectedTab !== 'All') {
    //   filtered = filtered.filter(user => user.sub_department === selectedTab);
    // }

    return filtered;
  }, [users, searchQuery, selectedTab]);

  const handleAddMember = useCallback((userId: string) => {
    const fd = new FormData();
    fd.append('user', userId);
    fd.append('user_type', 'members'); // Internal team member
    fd.append('access_type', 'can_view'); // Default
    fd.append('permission', 'viewer'); // Default

    addMember(fd, {
      onSuccess: () => {
        onSuccess();
      },
      onError: (error: any) => {
        alert(`Failed to add member: ${error.message || 'Unknown error'}`);
      },
    });
  }, [addMember, onSuccess]);

  const handleDeleteMember = useCallback((memberId: string) => {
    deleteMember(memberId, {
      onSuccess: () => {
        onSuccess();
      },
      onError: (error: any) => {
        alert(`Failed to remove member: ${error.message || 'Unknown error'}`);
      },
    });
  }, [deleteMember, onSuccess]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/30">
      {/* Modal */}
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[80vh] flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-zinc-100">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h3 className="text-xl font-bold text-zinc-900">Add Team Member Talent Data Base</h3>
              <p className="text-sm text-zinc-500 mt-1">Search by name or role</p>
            </div>
            <button
              onClick={onClose}
              className="text-zinc-400 hover:text-zinc-600 transition-colors"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          {/* Search Bar */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
            <input
              type="text"
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-11 pl-10 pr-4 text-sm rounded-lg border border-zinc-200 bg-zinc-50 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-[#007FFF] focus:bg-white"
            />
          </div>

          {/* Filter Tabs */}
          <div className="flex items-center gap-2 mt-4 overflow-x-auto pb-2">
            {filterTabs.map(tab => (
              <button
                key={tab}
                onClick={() => setSelectedTab(tab)}
                className={cn(
                  'px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors',
                  selectedTab === tab
                    ? 'bg-zinc-900 text-white'
                    : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
                )}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* User List */}
        <div className="flex-1 overflow-y-auto p-6">
          {isLoading && (
            <div className="flex items-center justify-center gap-2 text-zinc-400 text-sm py-12">
              <Loader2 className="h-5 w-5 animate-spin" />
              Loading users...
            </div>
          )}

          {!isLoading && filteredUsers.length === 0 && (
            <div className="text-center py-12">
              <Users className="h-12 w-12 mx-auto mb-3 text-zinc-300" />
              <p className="text-sm font-medium text-zinc-600">No users found</p>
              <p className="text-xs text-zinc-400 mt-1">Try adjusting your search</p>
            </div>
          )}

          {!isLoading && filteredUsers.length > 0 && (
            <div className="space-y-2">
              {filteredUsers.map((user: UserListItem) => {
                const isAdded = isUserAdded(user.id);
                const memberId = getMemberId(user.id);
                const isPending = isAdding || isDeleting;

                return (
                  <div
                    key={user.id}
                    className="flex items-center justify-between p-3 rounded-lg border border-zinc-200 hover:bg-zinc-50 transition-colors"
                  >
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      {/* Avatar */}
                      {user.image ? (
                        <img
                          src={user.image}
                          alt={user.full_name || 'User'}
                          className="h-10 w-10 rounded-full object-cover shrink-0"
                        />
                      ) : (
                        <div className="h-10 w-10 rounded-full bg-zinc-100 flex items-center justify-center shrink-0">
                          <Users className="h-5 w-5 text-zinc-400" />
                        </div>
                      )}

                      {/* Name & Email - Show blank if not present */}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-zinc-900 truncate">
                          {user.full_name || ''}
                        </p>
                        <p className="text-xs text-zinc-500 truncate">
                          {user.email || ''}
                        </p>
                      </div>

                      {/* Selected Badge */}
                      {isAdded && (
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="px-3 py-1 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-full uppercase tracking-wider">
                            Selected
                          </span>
                          <img 
                            src="/icons/checkCircle.svg" 
                            alt="Selected" 
                            className="h-8 w-8"
                          />
                        </div>
                      )}
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center gap-2 ml-3 shrink-0">
                      {isAdded ? (
                        // Delete button for already-added members
                        <button
                          onClick={() => memberId && handleDeleteMember(memberId)}
                          disabled={isPending}
                          className="h-8 w-8 flex items-center justify-center text-red-500 hover:text-red-600 hover:bg-red-50 rounded-lg border border-zinc-200 hover:border-red-600 transition-colors disabled:opacity-50"
                          title="Remove member"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      ) : (
                        // Add button for new members
                        <button
                          onClick={() => handleAddMember(user.id)}
                          disabled={isPending}
                          className="h-8 w-8 flex items-center justify-center text-zinc-600 hover:text-[#007FFF] hover:bg-blue-50 rounded-lg border border-zinc-200 hover:border-[#007FFF] transition-colors disabled:opacity-50"
                          title="Add member"
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}


// ─── Add/Edit Expert Modal ────────────────────────────────────────────────────
function AddExpertModal({
  isOpen,
  onClose,
  onSuccess,
  editMember,
}: {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  editMember?: TeamMemberV2 | null;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const { mutate: createMember, isPending: isCreating } = useCreateTeamMember();
  const { mutate: updateMember, isPending: isUpdating } = useUpdateTeamMember();
  const [formData, setFormData] = useState({
    name: '',
    designation: '',
    experience: '',
    image: null as File | null,
  });

  const isEditMode = !!editMember;
  const isPending = isCreating || isUpdating;

  // Initialize form with edit data
  React.useEffect(() => {
    if (editMember) {
      setFormData({
        name: editMember.name || '',
        designation: editMember.designation || '',
        experience: editMember.experience || '',
        image: null,
      });
      setImagePreview(editMember.image || null);
    } else {
      setFormData({
        name: '',
        designation: '',
        experience: '',
        image: null,
      });
      setImagePreview(null);
    }
  }, [editMember, isOpen]);

  if (!isOpen) return null;

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      alert('Image must be less than 5MB');
      return;
    }

    setFormData({ ...formData, image: file });
    setImagePreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    if (!formData.name.trim()) {
      alert('Full Name is required');
      return;
    }
    if (!formData.designation.trim()) {
      alert('Role/Designation is required');
      return;
    }
    if (!formData.experience.trim()) {
      alert('Experience is required');
      return;
    }
    if (!isEditMode && !formData.image) {
      alert('Profile Photo is required');
      return;
    }

    const fd = new FormData();
    fd.append('name', formData.name.trim());
    fd.append('designation', formData.designation.trim());
    fd.append('experience', formData.experience.trim());
    fd.append('user_type', 'experts'); // External expert
    if (formData.image) {
      fd.append('image', formData.image);
    }

    if (isEditMode && editMember) {
      updateMember({ id: editMember.id, data: fd }, {
        onSuccess: () => {
          setFormData({ name: '', designation: '', experience: '', image: null });
          setImagePreview(null);
          onSuccess();
          onClose();
        },
        onError: (error: any) => {
          alert(`Failed to update member: ${error.message || 'Unknown error'}`);
        },
      });
    } else {
      createMember(fd, {
        onSuccess: () => {
          setFormData({ name: '', designation: '', experience: '', image: null });
          setImagePreview(null);
          onSuccess();
          onClose();
        },
        onError: (error: any) => {
          alert(`Failed to add member: ${error.message || 'Unknown error'}`);
        },
      });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/30">
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md">
        <form onSubmit={handleSubmit}>
          <div className="p-6 space-y-5">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-xl font-bold text-zinc-900">
                  {isEditMode ? 'Edit Member' : 'Add Member'}
                </h3>
                <p className="text-sm text-zinc-500 mt-1">
                  {isEditMode ? 'Update expert information' : 'Add a new expert to your team'}
                </p>
              </div>
              <button type="button" onClick={onClose} className="text-zinc-400 hover:text-zinc-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-semibold text-zinc-900">
                Upload Profile Photo {!isEditMode && <span className="text-red-500">*</span>}
              </label>
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-zinc-200 rounded-lg p-8 text-center cursor-pointer hover:border-[#007FFF] hover:bg-zinc-50 transition-colors"
              >
                {imagePreview ? (
                  <div className="flex flex-col items-center gap-3">
                    <img src={imagePreview} alt="Preview" className="h-24 w-24 rounded-full object-cover" />
                    <p className="text-sm text-zinc-600">Click to change photo</p>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-3">
                    <Upload className="h-10 w-10 text-zinc-300" />
                    <div>
                      <p className="text-sm font-medium text-zinc-600">Click to upload photo</p>
                      <p className="text-xs text-zinc-400 mt-1">PNG, JPG (max 5MB)</p>
                    </div>
                  </div>
                )}
              </div>
              <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-semibold text-zinc-900">
                Full Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                placeholder="Enter full name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className={inputCls}
              />
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-semibold text-zinc-900">
                Role/Designation <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                placeholder="e.g. Senior Director"
                value={formData.designation}
                onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                className={inputCls}
              />
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-semibold text-zinc-900">
                Experience <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                placeholder="e.g. 10+ years in film production"
                value={formData.experience}
                onChange={(e) => setFormData({ ...formData, experience: e.target.value })}
                className={inputCls}
              />
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                disabled={isPending}
                className="flex-1 h-10 px-4 text-sm font-medium text-zinc-700 border border-zinc-200 rounded-lg hover:bg-zinc-50 transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isPending}
                className="flex-1 h-10 px-4 bg-[#007FFF] text-white rounded-lg text-sm font-medium hover:bg-[#0066CC] transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    {isEditMode ? 'Updating...' : 'Adding...'}
                  </>
                ) : (
                  isEditMode ? 'Update Member' : 'Add Member'
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}


// ─── Delete Confirmation Modal ────────────────────────────────────────────────
function DeleteConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  memberName,
  isDeleting,
}: {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  memberName: string;
  isDeleting: boolean;
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/30">
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md">
        <div className="p-6 space-y-4">
          <div className="flex items-center justify-center w-12 h-12 bg-red-100 rounded-full mx-auto">
            <AlertTriangle className="h-6 w-6 text-red-600" />
          </div>

          <div className="text-center">
            <h3 className="text-lg font-bold text-zinc-900">Delete Member</h3>
            <p className="text-sm text-zinc-500 mt-2">
              Are you sure you want to remove <span className="font-semibold">"{memberName}"</span> from the team? This action cannot be undone.
            </p>
          </div>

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

// ─── Permission Change Confirmation Modal ─────────────────────────────────────
function PermissionChangeModal({
  isOpen,
  onClose,
  onConfirm,
  memberName,
  currentPermission,
  newPermission,
  isUpdating,
}: {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  memberName: string;
  currentPermission: string;
  newPermission: string;
  isUpdating: boolean;
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/30">
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md">
        <div className="p-6 space-y-4">
          <div className="flex items-center justify-center w-12 h-12 bg-blue-100 rounded-full mx-auto">
            <AlertTriangle className="h-6 w-6 text-blue-600" />
          </div>

          <div className="text-center">
            <h3 className="text-lg font-bold text-zinc-900">Change Permission</h3>
            <p className="text-sm text-zinc-500 mt-2">
              Are you sure you want to change <span className="font-semibold">"{memberName}"</span>'s permission from{' '}
              <span className="font-semibold capitalize">{currentPermission}</span> to{' '}
              <span className="font-semibold capitalize">{newPermission}</span>?
            </p>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button
              onClick={onClose}
              disabled={isUpdating}
              className="flex-1 h-10 px-4 text-sm font-medium text-zinc-700 border border-zinc-200 rounded-lg hover:bg-zinc-50 transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              onClick={onConfirm}
              disabled={isUpdating}
              className="flex-1 h-10 px-4 bg-[#007FFF] text-white rounded-lg text-sm font-medium hover:bg-[#0066CC] transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {isUpdating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Updating...
                </>
              ) : (
                'Confirm'
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Role Change Confirmation Modal ───────────────────────────────────────────
function RoleChangeModal({
  isOpen,
  onClose,
  onConfirm,
  memberName,
  currentRole,
  newRole,
  isUpdating,
}: {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  memberName: string;
  currentRole: string;
  newRole: string;
  isUpdating: boolean;
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/30">
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md">
        <div className="p-6 space-y-4">
          <div className="flex items-center justify-center w-12 h-12 bg-blue-100 rounded-full mx-auto">
            <AlertTriangle className="h-6 w-6 text-blue-600" />
          </div>

          <div className="text-center">
            <h3 className="text-lg font-bold text-zinc-900">Change Role</h3>
            <p className="text-sm text-zinc-500 mt-2">
              Are you sure you want to change <span className="font-semibold">"{memberName}"</span>'s role from{' '}
              <span className="font-semibold">"{currentRole}"</span> to{' '}
              <span className="font-semibold">"{newRole}"</span>?
            </p>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button
              onClick={onClose}
              disabled={isUpdating}
              className="flex-1 h-10 px-4 text-sm font-medium text-zinc-700 border border-zinc-200 rounded-lg hover:bg-zinc-50 transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              onClick={onConfirm}
              disabled={isUpdating}
              className="flex-1 h-10 px-4 bg-[#007FFF] text-white rounded-lg text-sm font-medium hover:bg-[#0066CC] transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {isUpdating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Updating...
                </>
              ) : (
                'Confirm'
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}


// ─── TeamTab Main Component ───────────────────────────────────────────────────
export default function TeamTab() {
  // Modals state
  const [isInviteMemberModalOpen, setIsInviteMemberModalOpen] = useState(false);
  const [isAddExpertModalOpen, setIsAddExpertModalOpen] = useState(false);
  const [editingExpert, setEditingExpert] = useState<TeamMemberV2 | null>(null);
  const [deletingMember, setDeletingMember] = useState<TeamMemberV2 | null>(null);

  // Permission change state
  const [permissionChangeState, setPermissionChangeState] = useState<{
    member: TeamMemberV2;
    newPermission: 'viewer' | 'editor';
    newAccessType: 'can_view' | 'can_edit';
  } | null>(null);

  // Role change state
  const [roleChangeState, setRoleChangeState] = useState<{
    member: TeamMemberV2;
    newRole: string;
  } | null>(null);

  // Role editing state
  const [editingRoleId, setEditingRoleId] = useState<string | null>(null);
  const [tempRole, setTempRole] = useState<string>('');

  // Single API call for both sections
  const { data, isLoading, error, refetch } = useAllTeamMembers();
  const { mutate: deleteMember, isPending: isDeleting } = useDeleteTeamMember();
  const { mutate: updateMember, isPending: isUpdatingPermission } = useUpdateTeamMember();

  // Separate members and experts with deduplication
  const members = React.useMemo(() => {
    const membersList = data?.members || [];

    console.log('[TeamTab] Members from API:', membersList.length);
    console.log('[TeamTab] Members data:', membersList);

    // Deduplicate by ID
    const uniqueMembers = membersList.filter((member, index, self) =>
      index === self.findIndex((m) => m.id === member.id)
    );

    console.log('[TeamTab] After deduplication:', uniqueMembers.length);

    return uniqueMembers;
  }, [data?.members]);

  const experts = React.useMemo(() => {
    const expertsList = data?.experts || [];

    console.log('[TeamTab] Experts from API:', expertsList.length);
    console.log('[TeamTab] Experts data:', expertsList);

    // No deduplication for experts - show all including duplicates if any
    return expertsList;
  }, [data?.experts]);

  // Handlers
  const handleEditExpert = useCallback((member: TeamMemberV2) => {
    setEditingExpert(member);
    setIsAddExpertModalOpen(true);
  }, []);

  const handleDeleteMember = useCallback((member: TeamMemberV2) => {
    setDeletingMember(member);
  }, []);

  const handlePermissionChange = useCallback((member: TeamMemberV2, newPermission: 'viewer' | 'editor') => {
    // Map permission to access_type
    const accessTypeMap: Record<'viewer' | 'editor', 'can_view' | 'can_edit'> = {
      viewer: 'can_view',
      editor: 'can_edit',
    };

    setPermissionChangeState({
      member,
      newPermission,
      newAccessType: accessTypeMap[newPermission],
    });
  }, []);

  const confirmPermissionChange = useCallback(() => {
    if (!permissionChangeState) return;

    const { member, newPermission, newAccessType } = permissionChangeState;

    // Create FormData for PATCH request
    const fd = new FormData();
    fd.append('permission', newPermission);
    fd.append('access_type', newAccessType);

    updateMember({ id: member.id, data: fd }, {
      onSuccess: () => {
        setPermissionChangeState(null);
        refetch();
      },
      onError: (error: any) => {
        alert(`Failed to update permission: ${error.message || 'Unknown error'}`);
        setPermissionChangeState(null);
      },
    });
  }, [permissionChangeState, updateMember, refetch]);

  const handleRoleChange = useCallback((member: TeamMemberV2, newRole: string) => {
    if (newRole.trim() === (member.designation || '')) {
      setEditingRoleId(null);
      return;
    }

    setRoleChangeState({
      member,
      newRole: newRole.trim(),
    });
  }, []);

  const confirmRoleChange = useCallback(() => {
    if (!roleChangeState) return;

    const { member, newRole } = roleChangeState;

    // Create FormData for PATCH request
    const fd = new FormData();
    fd.append('designation', newRole);

    // Also need to include user_type to maintain the member type
    fd.append('user_type', 'members');

    updateMember({ id: member.id, data: fd }, {
      onSuccess: () => {
        setRoleChangeState(null);
        setEditingRoleId(null);
        setTempRole('');
        refetch();
      },
      onError: (error: any) => {
        alert(`Failed to update role: ${error.message || 'Unknown error'}`);
        setRoleChangeState(null);
        setEditingRoleId(null);
        setTempRole('');
      },
    });
  }, [roleChangeState, updateMember, refetch]);

  const confirmDelete = useCallback(() => {
    if (!deletingMember) return;

    deleteMember(deletingMember.id, {
      onSuccess: () => {
        setDeletingMember(null);
      },
      onError: (error: any) => {
        alert(`Failed to delete member: ${error.message || 'Unknown error'}`);
      },
    });
  }, [deletingMember, deleteMember]);

  const handleModalSuccess = useCallback(() => {
    console.log('[TeamTab] Member added/updated, manually refetching...');
    refetch();
  }, [refetch]);

  const handleModalClose = useCallback(() => {
    setIsAddExpertModalOpen(false);
    setEditingExpert(null);
  }, []);

  return (
    <div className="space-y-8">
      {/* ═══════════════════════════════════════════════════════════════════════
          SECTION 1: TEAM MANAGEMENT (Internal Members)
          ═══════════════════════════════════════════════════════════════════════ */}
      <Card>
        <div className="px-6 py-5 border-b border-zinc-100">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="space-y-1">
              <h3 className="text-xl font-bold text-zinc-900">Team Management</h3>
              <p className="text-sm text-zinc-500">Manage access and permissions for your agency members.</p>
            </div>
            <button
              onClick={() => setIsInviteMemberModalOpen(true)}
              className="h-10 px-5 bg-[#007FFF] hover:bg-[#0066CC] text-white rounded-lg text-sm font-medium flex items-center gap-2 shadow-sm transition-colors"
            >
              <Plus className="h-4 w-4" />
              Invite Member
            </button>
          </div>
        </div>

        <div className="px-6 py-6">
          {/* Loading State */}
          {isLoading && (
            <div className="flex items-center justify-center gap-2 text-zinc-400 text-sm py-12">
              <Loader2 className="h-5 w-5 animate-spin" />
              Loading team members...
            </div>
          )}

          {/* Error State */}
          {error && (
            <div className="flex flex-col items-center gap-3 py-12 text-center">
              <AlertTriangle className="h-8 w-8 text-red-400" />
              <p className="text-sm text-zinc-600">{error.message || 'Failed to load team members'}</p>
              <button
                onClick={() => refetch()}
                className="h-9 px-5 bg-[#007FFF] text-white rounded-lg text-sm font-medium hover:bg-[#0066CC]"
              >
                Retry
              </button>
            </div>
          )}

          {/* Empty State */}
          {!isLoading && !error && members.length === 0 && (
            <div className="text-center py-12">
              <Users className="h-12 w-12 mx-auto mb-3 text-zinc-300" />
              <p className="text-sm font-medium text-zinc-600">No team members yet</p>
              <p className="text-xs text-zinc-400 mt-1">Invite your first team member to get started</p>
            </div>
          )}

          {/* Member List */}
          {!isLoading && !error && members.length > 0 && (
            <div className="space-y-3">
              {members.map((member, index) => {
                // Handle user field which can be string (UUID) or object
                const userObj = typeof member.user === 'object' ? member.user : null;
                const displayName = userObj?.full_name || member.name || '';
                const email = userObj?.email || member.email || '';
                const initials = displayName ? displayName.slice(0, 2).toUpperCase() : '';
                const isActive = member.is_active ?? true;
                const currentPermission = member.permission || 'viewer';

                return (
                  <div
                    key={`team-member-${member.id}-${index}`}
                    className="flex items-center gap-4 p-4 rounded-lg border border-zinc-200 hover:border-gray-300 transition-colors"
                  >
                    {/* Avatar */}
                    {member.image ? (
                      <img
                        src={member.image}
                        alt={displayName}
                        className="h-12 w-12 rounded-full object-cover shrink-0"
                      />
                    ) : (
                      <div className="h-12 w-12 rounded-full bg-blue-100 text-[#007FFF] flex items-center justify-center text-sm font-bold shrink-0">
                        {initials}
                      </div>
                    )}

                    {/* Name & Email */}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-zinc-900 truncate">{displayName}</p>
                      <p className="text-xs text-zinc-500 truncate">{email}</p>
                    </div>

                    {/* Active/Inactive Status Badge */}
                    <div className="flex items-center gap-2 shrink-0">
                      <span className={cn(
                        "flex items-center gap-1.5 text-sm font-medium",
                        isActive ? "text-green-700" : "text-[#52525C]"
                      )}>
                        <span className={cn(
                          "h-2 w-2 rounded-full",
                          isActive ? "bg-green-500" : "bg-[#FB2C36]"
                        )} />
                        {isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>

                    {/* Vertical Divider */}
                    <div className="h-8 w-px bg-zinc-200 shrink-0"></div>

                    {/* Permission Dropdown */}
                    <div className="shrink-0">
                      <PermissionDropdown
                        value={currentPermission}
                        onChange={(newPermission) => {
                          if (newPermission !== currentPermission) {
                            handlePermissionChange(member, newPermission);
                          }
                        }}
                        memberId={member.id}
                      />
                    </div>

                    {/* Vertical Divider */}
                    <div className="h-8 w-px bg-zinc-200 shrink-0"></div>

                    {/* Role Input - Editable */}
                    <div className="shrink-0 w-[180px]">
                      {editingRoleId === member.id ? (
                        <input
                          type="text"
                          value={tempRole}
                          onChange={(e) => setTempRole(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              handleRoleChange(member, tempRole);
                            } else if (e.key === 'Escape') {
                              setEditingRoleId(null);
                              setTempRole('');
                            }
                          }}
                          onBlur={() => {
                            setEditingRoleId(null);
                            setTempRole('');
                          }}
                          autoFocus
                          className="w-full h-10 px-4 text-sm font-medium text-zinc-900 bg-white border-2 border-emerald-500 rounded-full focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all"
                          placeholder="Enter role"
                        />
                      ) : (
                        <button
                          onClick={() => {
                            setEditingRoleId(member.id);
                            setTempRole(member.designation || 'Role');
                          }}
                          className="w-full h-10 px-4 text-sm font-medium text-zinc-900 bg-white border-2 border-zinc-200 rounded-full hover:bg-zinc-50 hover:border-emerald-500 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all text-left truncate"
                        >
                          {member.designation || 'Role'}
                        </button>
                      )}
                    </div>

                    {/* Vertical Divider */}
                    <div className="h-8 w-px bg-zinc-200 shrink-0"></div>

                    {/* Delete Button */}
                    <button
                      onClick={() => handleDeleteMember(member)}
                      className="h-10 w-10 flex items-center justify-center text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors shrink-0"
                      title="Remove member"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </Card>


      {/* ═══════════════════════════════════════════════════════════════════════
          SECTION 2: MEET THE TEAM (External Experts)
          ═══════════════════════════════════════════════════════════════════════ */}
      <Card>
        <div className="px-6 py-5 border-b border-zinc-100">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="space-y-1">
              <h3 className="text-xl font-bold text-zinc-900">Meet the Team</h3>
              <p className="text-sm text-zinc-500">External experts and collaborators working with your team.</p>
            </div>
            <button
              onClick={() => setIsAddExpertModalOpen(true)}
              className="h-10 px-5 bg-[#007FFF] hover:bg-[#0066CC] text-white rounded-lg text-sm font-medium flex items-center gap-2 shadow-sm transition-colors"
            >
              <Plus className="h-4 w-4" />
              Add Manual Team
            </button>
          </div>
        </div>

        <div className="px-6 py-6">
          {/* Loading State */}
          {isLoading && (
            <div className="flex items-center justify-center gap-2 text-zinc-400 text-sm py-12">
              <Loader2 className="h-5 w-5 animate-spin" />
              Loading team members...
            </div>
          )}

          {/* Error State */}
          {error && (
            <div className="flex flex-col items-center gap-3 py-12 text-center">
              <AlertTriangle className="h-8 w-8 text-red-400" />
              <p className="text-sm text-zinc-600">{error.message || 'Failed to load team members'}</p>
              <button
                onClick={() => refetch()}
                className="h-9 px-5 bg-[#007FFF] text-white rounded-lg text-sm font-medium hover:bg-[#0066CC]"
              >
                Retry
              </button>
            </div>
          )}

          {/* Empty State */}
          {!isLoading && !error && experts.length === 0 && (
            <div className="text-center py-12">
              <Users className="h-12 w-12 mx-auto mb-3 text-zinc-300" />
              <p className="text-sm font-medium text-zinc-600">No team members yet</p>
              <p className="text-xs text-zinc-400 mt-1">Add your first expert to get started</p>
            </div>
          )}

          {/* Expert Cards - Horizontal Scroll */}
          {!isLoading && !error && experts.length > 0 && (
            <div className="relative">
              <div className="overflow-x-auto pb-4 -mx-6 px-6 scrollbar-thin scrollbar-thumb-zinc-300 scrollbar-track-zinc-100">
                <div className="flex gap-6 lg:grid lg:grid-cols-3 xl:grid-cols-4">
                  {experts.map((member, index) => (
                    <div
                      key={`team-expert-${member.id}-${index}`}
                      className="group relative bg-white border border-zinc-200 rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all shrink-0 w-[280px] lg:w-auto"
                    >
                      {/* Image Container */}
                      <div className="relative h-64 bg-zinc-100 overflow-hidden">
                        {member.image ? (
                          <img
                            src={member.image}
                            alt={member.name || 'Team member'}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Users className="h-20 w-20 text-zinc-300" />
                          </div>
                        )}

                        {/* Hover Overlay - Desktop only */}
                        <div className="hidden md:flex absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity items-center justify-center gap-3">
                          <button
                            onClick={() => handleEditExpert(member)}
                            className="h-10 w-10 bg-white hover:bg-blue-50 text-zinc-700 hover:text-[#007FFF] rounded-lg flex items-center justify-center shadow-lg transition-colors"
                            title="Edit member"
                          >
                            <Edit2 className="h-5 w-5" />
                          </button>
                          <button
                            onClick={() => handleDeleteMember(member)}
                            className="h-10 w-10 bg-white hover:bg-red-50 text-zinc-700 hover:text-red-600 rounded-lg flex items-center justify-center shadow-lg transition-colors"
                            title="Delete member"
                          >
                            <Trash2 className="h-5 w-5" />
                          </button>
                        </div>
                      </div>

                      {/* Content */}
                      <div className="p-4">
                        {/* Name & Experience Badge - Same Line */}
                        <div className="flex items-start justify-between gap-3 mb-1">
                          <h4 className="text-base font-bold text-zinc-900 line-clamp-1 flex-1">
                            {member.name || 'Unnamed'}
                          </h4>
                          {member.experience && (
                            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-zinc-100 rounded-full shrink-0">
                              <span className="text-xs font-medium text-zinc-600">
                                {member.experience}
                              </span>
                            </div>
                          )}
                        </div>

                        {/* Designation */}
                        <p className="text-sm text-zinc-500 mb-6 line-clamp-1">
                          {member.designation || 'No designation'}
                        </p>

                        {/* Divider Line */}
                        <div className="w-full h-px bg-zinc-200 mb-2"></div>

                        {/* View Profile Button - Only show if is_internal_user is true */}
                        {member.is_internal_user && (
                          <button
                            className="w-full h-8 flex items-center justify-between text-xs font-normal text-zinc-500 hover:text-zinc-900 transition-colors group"
                            onClick={() => alert('Profile view coming soon')}
                          >
                            <span>View Profile</span>
                            <svg
                              className="h-4 w-4 text-zinc-400 group-hover:text-zinc-600 transition-colors"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                            </svg>
                          </button>
                        )}

                        {/* Edit/Delete buttons - Mobile & Tablet only */}
                        <div className="flex md:hidden items-center gap-2 pt-3 mt-3 border-t border-zinc-200">
                          <button
                            onClick={() => handleEditExpert(member)}
                            className="flex-1 h-9 px-3 flex items-center justify-center gap-2 text-sm font-medium text-zinc-700 border border-zinc-200 rounded-lg hover:bg-zinc-50 transition-colors"
                          >
                            <Edit2 className="h-4 w-4" />
                            Edit
                          </button>
                          <button
                            onClick={() => handleDeleteMember(member)}
                            className="flex-1 h-9 px-3 flex items-center justify-center gap-2 text-sm font-medium text-red-600 border border-red-200 rounded-lg hover:bg-red-50 transition-colors"
                          >
                            <Trash2 className="h-4 w-4" />
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Custom scrollbar styling */}
              <style jsx>{`
                .scrollbar-thin::-webkit-scrollbar {
                  height: 8px;
                }
                .scrollbar-thin::-webkit-scrollbar-track {
                  background: #f4f4f5;
                  border-radius: 4px;
                }
                .scrollbar-thin::-webkit-scrollbar-thumb {
                  background: #d4d4d8;
                  border-radius: 4px;
                }
                .scrollbar-thin::-webkit-scrollbar-thumb:hover {
                  background: #a1a1aa;
                }
              `}</style>
            </div>
          )}
        </div>
      </Card>

      {/* ═══════════════════════════════════════════════════════════════════════
          MODALS
          ═══════════════════════════════════════════════════════════════════════ */}

      {/* Invite Member Modal */}
      <InviteMemberModal
        isOpen={isInviteMemberModalOpen}
        onClose={() => setIsInviteMemberModalOpen(false)}
        onSuccess={handleModalSuccess}
        existingMembers={members}
      />

      {/* Add/Edit Expert Modal */}
      <AddExpertModal
        isOpen={isAddExpertModalOpen}
        onClose={handleModalClose}
        onSuccess={handleModalSuccess}
        editMember={editingExpert}
      />

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={!!deletingMember}
        onClose={() => setDeletingMember(null)}
        onConfirm={confirmDelete}
        memberName={
          deletingMember?.name ||
          (typeof deletingMember?.user === 'object' ? deletingMember.user?.full_name : null) ||
          'this member'
        }
        isDeleting={isDeleting}
      />

      {/* Permission Change Confirmation Modal */}
      <PermissionChangeModal
        isOpen={!!permissionChangeState}
        onClose={() => setPermissionChangeState(null)}
        onConfirm={confirmPermissionChange}
        memberName={
          permissionChangeState?.member.name ||
          (typeof permissionChangeState?.member.user === 'object'
            ? permissionChangeState.member.user?.full_name
            : null) ||
          'this member'
        }
        currentPermission={permissionChangeState?.member.permission || 'viewer'}
        newPermission={permissionChangeState?.newPermission || 'viewer'}
        isUpdating={isUpdatingPermission}
      />

      {/* Role Change Confirmation Modal */}
      <RoleChangeModal
        isOpen={!!roleChangeState}
        onClose={() => {
          setRoleChangeState(null);
          setEditingRoleId(null);
        }}
        onConfirm={confirmRoleChange}
        memberName={
          roleChangeState?.member.name ||
          (typeof roleChangeState?.member.user === 'object'
            ? roleChangeState.member.user?.full_name
            : null) ||
          'this member'
        }
        currentRole={roleChangeState?.member.designation || 'Role'}
        newRole={roleChangeState?.newRole || ''}
        isUpdating={isUpdatingPermission}
      />
    </div>
  );
}
