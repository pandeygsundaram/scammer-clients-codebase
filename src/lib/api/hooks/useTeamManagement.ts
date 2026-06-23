// lib/api/hooks/useTeamManagement.ts
// TanStack Query hooks for Team Management V2 API (external experts)

import { useQuery, useMutation, useQueryClient, useInfiniteQuery } from '@tanstack/react-query';
import { useEffect, useRef } from 'react';
import {
  getTeamMembersV2,
  createTeamMemberV2,
  updateTeamMemberV2,
  deleteTeamMemberV2,
  getUserList,
  getUserListV2,
  getDepartmentList,
  type TeamMemberV2,
  type UserListItem,
  type UserListPage,
  type Department,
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


// ─── useUserList (legacy, kept for compatibility) ─────────────────────────────
export function useUserList(enabled: boolean = true) {
  return useQuery({
    queryKey: [...teamManagementKeys.userList, 'all'],
    queryFn: async () => {
      const page = await getUserList({ limit: 50 });
      return page.results;
    },
    enabled,
    staleTime: 2 * 60 * 1000,
    gcTime: 5 * 60 * 1000,
  });
}

// ─── useInfiniteUserList ──────────────────────────────────────────────────────
// Paginated + searchable user list for the Invite Member modal
// Uses getUserListV2 (page-only, no limit param) with department filter
export function useInfiniteUserList(
  params: {
    search?: string;
    department?: string;
    subdepartment?: string;
    ordering?: string;
  },
  enabled: boolean = true
) {
  return useInfiniteQuery<UserListPage>({
    queryKey: [...teamManagementKeys.userList, 'infinite', params],
    queryFn: ({ pageParam }) =>
      getUserListV2({
        ...params,
        page: pageParam as number,
      }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      // next contains the actual next page number as a string, or null when done
      if (!lastPage.next) return undefined;
      return Number(lastPage.next);
    },
    enabled,
    staleTime: 2 * 60 * 1000,
    gcTime: 5 * 60 * 1000,
  });
}

// ─── useDepartmentList ────────────────────────────────────────────────────────
// Fetches all departments (all pages merged) for filter tabs in Invite modal
export function useDepartmentList(enabled: boolean = true) {
  return useQuery<Department[]>({
    queryKey: ['department-list'],
    queryFn: getDepartmentList,
    enabled,
    staleTime: 30 * 60 * 1000, // 30 min — departments rarely change
    gcTime: 60 * 60 * 1000,
  });
}
