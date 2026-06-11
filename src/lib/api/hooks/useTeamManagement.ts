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
  return useQuery<{ members: TeamMemberV2[]; experts: TeamMemberV2[] }>({
    queryKey: teamManagementKeys.all,
    queryFn: async () => {
      // Fetch without filter to get both members and experts
      const response = await getTeamMembersV2() as { members: TeamMemberV2[]; experts: TeamMemberV2[] };
      
      // Backend already separates members and experts, just return as-is
      // Don't filter by user_type - trust backend's categorization
      return response;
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
      return createTeamMemberV2(data);
    },
    onSuccess: (data) => {
      // Invalidate all team member queries to trigger refetch
      queryClient.invalidateQueries({ queryKey: teamManagementKeys.all });
    },
    onError: (error) => {
      // Error will be handled by the component
    },
  });
}

// ─── useUpdateTeamMember ──────────────────────────────────────────────────────
// Updates an existing team member (internal or external)
export function useUpdateTeamMember() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: FormData }) => {
      return updateTeamMemberV2(id, data);
    },
    onSuccess: (data) => {
      // Invalidate all team member queries to trigger refetch
      queryClient.invalidateQueries({ queryKey: teamManagementKeys.all });
    },
    onError: (error) => {
      // Error will be handled by the component
    },
  });
}

// ─── useDeleteTeamMember ──────────────────────────────────────────────────────
// Deletes a team member (internal or external)
export function useDeleteTeamMember() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => {
      return deleteTeamMemberV2(id);
    },
    onSuccess: () => {
      // Invalidate all team member queries to trigger refetch
      queryClient.invalidateQueries({ queryKey: teamManagementKeys.all });
    },
    onError: (error) => {
      // Error will be handled by the component
    },
  });
}


// ─── useUserList ──────────────────────────────────────────────────────────────
// Fetches the list of all registered users for inviting to team
export function useUserList(enabled: boolean = true) {
  return useQuery({
    queryKey: teamManagementKeys.userList,
    queryFn: async () => {
      const users = await getUserList();
      return users;
    },
    enabled, // Allow controlling when to fetch
    staleTime: 2 * 60 * 1000, // 2 minutes
    gcTime: 5 * 60 * 1000,    // 5 minutes
  });
}
