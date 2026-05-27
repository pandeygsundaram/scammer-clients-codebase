// lib/api/hooks/useTeamManagement.ts
// TanStack Query hooks for Team Management V2 API (external experts)

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getTeamMembersV2,
  createTeamMemberV2,
  updateTeamMemberV2,
  deleteTeamMemberV2,
  getUserList,
  type TeamMemberV2,
  type UserListItem,
} from '@/lib/api/services/accountService';

// ─── Query Keys ───────────────────────────────────────────────────────────────
export const teamManagementKeys = {
  all: ['team-management-v2'] as const,
  experts: () => [...teamManagementKeys.all, 'experts'] as const,
  members: () => [...teamManagementKeys.all, 'members'] as const,
  userList: ['user-list'] as const,
};

// ─── useTeamMembers ───────────────────────────────────────────────────────────
// Fetches internal team members (user_type: 'members')
export function useTeamMembers() {
  return useQuery({
    queryKey: teamManagementKeys.members(),
    queryFn: () => {
      console.log('[useTeamMembers] Fetching members...');
      return getTeamMembersV2('members');
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000,   // 10 minutes
  });
}

// ─── useAllTeamMembers ────────────────────────────────────────────────────────
// Fetches ALL team members (both members and experts) in a single call
// This is more efficient than making two separate API calls
export function useAllTeamMembers() {
  return useQuery({
    queryKey: teamManagementKeys.all,
    queryFn: async () => {
      console.log('[useAllTeamMembers] Fetching all team members...');
      // Fetch without filter to get both members and experts
      const allMembers = await getTeamMembersV2();
      
      // Separate into members and experts client-side
      const members = allMembers.filter(m => m.user_type === 'members');
      const experts = allMembers.filter(m => m.user_type === 'experts');
      
      console.log('[useAllTeamMembers] Members:', members.length, 'Experts:', experts.length);
      
      return { members, experts, all: allMembers };
    },
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });
}

// ─── useCreateTeamMember ──────────────────────────────────────────────────────
// Creates a new team member (internal or external)
export function useCreateTeamMember() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: FormData) => {
      console.log('[useCreateTeamMember] Creating team member...');
      return createTeamMemberV2(data);
    },
    onSuccess: (data) => {
      console.log('[useCreateTeamMember] Success! Invalidating queries...', data);
      // Invalidate all team member queries to trigger refetch
      queryClient.invalidateQueries({ queryKey: teamManagementKeys.all });
      console.log('[useCreateTeamMember] Queries invalidated');
    },
    onError: (error) => {
      console.error('[useCreateTeamMember] Error:', error);
    },
  });
}

// ─── useUpdateTeamMember ──────────────────────────────────────────────────────
// Updates an existing team member (internal or external)
export function useUpdateTeamMember() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: FormData }) => {
      console.log('[useUpdateTeamMember] Updating team member:', id);
      return updateTeamMemberV2(id, data);
    },
    onSuccess: (data) => {
      console.log('[useUpdateTeamMember] Success! Invalidating queries...', data);
      // Invalidate all team member queries to trigger refetch
      queryClient.invalidateQueries({ queryKey: teamManagementKeys.all });
      console.log('[useUpdateTeamMember] Queries invalidated');
    },
    onError: (error) => {
      console.error('[useUpdateTeamMember] Error:', error);
    },
  });
}

// ─── useDeleteTeamMember ──────────────────────────────────────────────────────
// Deletes a team member (internal or external)
export function useDeleteTeamMember() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => {
      console.log('[useDeleteTeamMember] Deleting team member:', id);
      return deleteTeamMemberV2(id);
    },
    onSuccess: () => {
      console.log('[useDeleteTeamMember] Success! Invalidating queries...');
      // Invalidate all team member queries to trigger refetch
      queryClient.invalidateQueries({ queryKey: teamManagementKeys.all });
      console.log('[useDeleteTeamMember] Queries invalidated');
    },
    onError: (error) => {
      console.error('[useDeleteTeamMember] Error:', error);
    },
  });
}


// ─── useUserList ──────────────────────────────────────────────────────────────
// Fetches the list of all registered users for inviting to team
export function useUserList(enabled: boolean = true) {
  return useQuery({
    queryKey: teamManagementKeys.userList,
    queryFn: async () => {
      console.log('[useUserList] Fetching user list...');
      const users = await getUserList();
      console.log('[useUserList] Fetched users:', users.length);
      return users;
    },
    enabled, // Allow controlling when to fetch
    staleTime: 2 * 60 * 1000, // 2 minutes
    gcTime: 5 * 60 * 1000,    // 5 minutes
  });
}
