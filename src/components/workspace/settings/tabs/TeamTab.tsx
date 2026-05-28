'use client';
// components/workspace/settings/tabs/TeamTab.tsx
// Two sections with SINGLE API call:
// 1. Team Management (internal members - user_type: 'members')
// 2. Meet the Team (external experts - user_type: 'experts')

import React, { useState, useRef, useCallback, useMemo } from 'react';
import { Loader2, Plus, Trash2, Upload, X, Users, AlertTriangle, ExternalLink, Edit2, Search } from 'lucide-react';
import {
  useAllTeamMembers,
  useUserList,
  useCreateTeamMember,
  useUpdateTeamMember,
  useDeleteTeamMember,
} from '@/lib/api/hooks';
import type { TeamMemberV2, UserListItem } from '@/lib/api/services/accountService';
import { getDisplayName, getInitials } from '@/lib/utils/teamUtils';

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
}: {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTab, setSelectedTab] = useState('All');
  
  // Enable query only when modal is open
  const { data: users = [], isLoading, refetch } = useUserList(isOpen);
  const { mutate: addMember, isPending } = useCreateTeamMember();

  // Refetch users when modal opens (in case data is stale)
  React.useEffect(() => {
    if (isOpen) {
      console.log('[InviteMemberModal] Modal opened, refetching users...');
      refetch();
    }
  }, [isOpen, refetch]);

  // Filter tabs (integration-ready for sub_department)
  const filterTabs = ['All', 'Voice Artist', 'Dubbing Engineer', 'Director', 'Asst Director'];

  // Filter users by search and tab
  const filteredUsers = useMemo(() => {
    let filtered = users;

    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter((user: UserListItem) => {
        const displayName = getDisplayName(user.full_name, user.id).toLowerCase();
        const email = (user.email || '').toLowerCase();
        return displayName.includes(query) || email.includes(query);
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
        onClose();
      },
      onError: (error: any) => {
        alert(`Failed to add member: ${error.message || 'Unknown error'}`);
      },
    });
  }, [addMember, onSuccess, onClose]);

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
                const displayName = getDisplayName(user.full_name, user.id);
                const initials = getInitials(displayName);

                return (
                  <div
                    key={user.id}
                    className="flex items-center justify-between p-3 rounded-lg border border-zinc-200 hover:bg-zinc-50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      {/* Avatar */}
                      {user.image ? (
                        <img
                          src={user.image}
                          alt={displayName}
                          className="h-10 w-10 rounded-full object-cover"
                        />
                      ) : (
                        <div className="h-10 w-10 rounded-full bg-zinc-100 flex items-center justify-center text-sm font-bold text-zinc-600">
                          {initials}
                        </div>
                      )}

                      {/* Name & Role */}
                      <div>
                        <p className="text-sm font-semibold text-zinc-900">{displayName}</p>
                        <p className="text-xs text-zinc-500">
                          {/* Integration-ready for sub_department */}
                          {user.email || 'No email'}
                        </p>
                      </div>
                    </div>

                    {/* Add Button */}
                    <button
                      onClick={() => handleAddMember(user.id)}
                      disabled={isPending}
                      className="h-8 w-8 flex items-center justify-center text-zinc-600 hover:text-[#007FFF] hover:bg-blue-50 rounded-lg border border-zinc-200 hover:border-[#007FFF] transition-colors disabled:opacity-50"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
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

  // Single API call for both sections
  const { data, isLoading, error, refetch } = useAllTeamMembers();
  const { mutate: deleteMember, isPending: isDeleting } = useDeleteTeamMember();
  const { mutate: updateMember, isPending: isUpdatingPermission } = useUpdateTeamMember();

  // Separate members and experts
  const members = data?.members || [];
  const experts = data?.experts || [];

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
              {members.map(member => {
                // Handle user field which can be string (UUID) or object
                const userObj = typeof member.user === 'object' ? member.user : null;
                const displayName = userObj?.full_name 
                  ? userObj.full_name 
                  : getDisplayName(null, userObj?.id || member.id);
                const email = userObj?.email || member.email || 'No email';
                const initials = getInitials(displayName);
                const isActive = member.is_active ?? true;
                const currentPermission = member.permission || 'viewer';

                return (
                  <div
                    key={member.id}
                    className="flex items-center gap-4 p-4 rounded-lg border border-zinc-200 hover:bg-zinc-50 transition-colors"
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
                        isActive ? "text-green-700" : "text-zinc-500"
                      )}>
                        <span className={cn(
                          "h-2 w-2 rounded-full",
                          isActive ? "bg-green-500" : "bg-zinc-400"
                        )} />
                        {isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>

                    {/* Permission Dropdown */}
                    <div className="relative shrink-0">
                      <select
                        value={currentPermission}
                        onChange={(e) => {
                          const newPermission = e.target.value as 'viewer' | 'editor';
                          if (newPermission !== currentPermission) {
                            handlePermissionChange(member, newPermission);
                          }
                        }}
                        className="h-9 pl-3 pr-8 text-sm font-medium text-zinc-700 bg-white border border-zinc-200 rounded-lg appearance-none cursor-pointer hover:bg-zinc-50 focus:outline-none focus:ring-2 focus:ring-[#007FFF] focus:border-transparent transition-colors"
                      >
                        <option value="editor">Editor</option>
                        <option value="viewer">Viewer</option>
                      </select>
                      <svg
                        className="absolute right-2 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400 pointer-events-none"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </div>

                    {/* Role Text (No Badge) */}
                    <div className="shrink-0">
                      <span className="text-sm font-medium text-zinc-700">
                        Role
                      </span>
                    </div>

                    {/* Delete Button */}
                    <button
                      onClick={() => handleDeleteMember(member)}
                      className="h-9 w-9 flex items-center justify-center text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors shrink-0"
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
              Add Member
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
                  {experts.map((member) => (
                    <div
                      key={member.id}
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
                      <div className="p-5 space-y-3">
                        <div>
                          <h4 className="text-lg font-bold text-zinc-900 line-clamp-1">
                            {member.name || 'Unnamed'}
                          </h4>
                          <p className="text-sm text-zinc-500 mt-1 line-clamp-1">
                            {member.designation || 'No designation'}
                          </p>
                        </div>

                        {member.experience && (
                          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-zinc-100 rounded-full">
                            <span className="text-xs font-medium text-zinc-700">
                              {member.experience}
                            </span>
                          </div>
                        )}

                        <button
                          className="w-full h-9 px-4 flex items-center justify-center gap-2 text-sm font-medium text-zinc-600 border border-zinc-200 rounded-lg hover:bg-zinc-50 hover:border-zinc-300 transition-colors"
                          onClick={() => alert('Profile view coming soon')}
                        >
                          View Profile
                          <ExternalLink className="h-3.5 w-3.5" />
                        </button>

                        {/* Edit/Delete buttons - Mobile & Tablet only */}
                        <div className="flex md:hidden items-center gap-2 pt-2 border-t border-zinc-100">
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
    </div>
  );
}
