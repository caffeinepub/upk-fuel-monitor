import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { UserProfile, DailyFuelRecord, TankCapacity, Site } from '../backend';

// User Profile Queries
export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<UserProfile | null>({
    queryKey: ['currentUserProfile'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error('Actor not available');
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
    },
  });
}

// Admin Status
export function useIsCallerAdmin() {
  const { actor, isFetching } = useActor();

  return useQuery<boolean>({
    queryKey: ['isAdmin'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching,
  });
}

// Dashboard KPIs
export function useGetDashboardKPIs() {
  const { actor, isFetching } = useActor();

  return useQuery({
    queryKey: ['dashboardKPIs'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getDashboardKPIs();
    },
    enabled: !!actor && !isFetching,
  });
}

// Sites
export function useGetAllSites() {
  const { actor, isFetching } = useActor();

  return useQuery({
    queryKey: ['sites'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getAllSites();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateSite() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ siteId, site }: { siteId: string; site: Site }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createSite(siteId, site);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sites'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardKPIs'] });
    },
  });
}

export function useUpdateSite() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ siteId, site }: { siteId: string; site: Site }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateSite(siteId, site);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sites'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardKPIs'] });
    },
  });
}

export function useDeleteSite() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (siteId: string) => {
      if (!actor) throw new Error('Actor not available');
      return actor.deleteSite(siteId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sites'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardKPIs'] });
    },
  });
}

// Daily Fuel Records
export function useGetAllDailyFuelRecords() {
  const { actor, isFetching } = useActor();

  return useQuery<DailyFuelRecord[]>({
    queryKey: ['dailyFuelRecords'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getAllDailyFuelRecords();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetDailyFuelRecord(siteId: string | undefined, day: string) {
  const { actor, isFetching } = useActor();

  return useQuery<DailyFuelRecord | null>({
    queryKey: ['dailyFuelRecord', siteId, day],
    queryFn: async () => {
      if (!actor || !siteId) return null;
      return actor.getDailyFuelRecord(siteId, day);
    },
    enabled: !!actor && !isFetching && !!siteId && !!day,
  });
}

export function useCreateDailyFuelRecord() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (record: DailyFuelRecord) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createDailyFuelRecord(record);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dailyFuelRecords'] });
      queryClient.invalidateQueries({ queryKey: ['dailyFuelRecord'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardKPIs'] });
    },
  });
}

export function useUpdateDailyFuelRecord() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (record: DailyFuelRecord) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateDailyFuelRecord(record);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dailyFuelRecords'] });
      queryClient.invalidateQueries({ queryKey: ['dailyFuelRecord'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardKPIs'] });
    },
  });
}

// Tank Capacities
export function useGetAllTankCapacities() {
  const { actor, isFetching } = useActor();

  return useQuery({
    queryKey: ['tankCapacities'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getAllTankCapacities();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetTankCapacitiesForSite(siteId: string | undefined) {
  const { actor, isFetching } = useActor();

  return useQuery<TankCapacity[]>({
    queryKey: ['tankCapacities', siteId],
    queryFn: async () => {
      if (!actor || !siteId) return [];
      return actor.getTankCapacitiesForSite(siteId);
    },
    enabled: !!actor && !isFetching && !!siteId,
  });
}

export function useUpdateTankCapacity() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (capacity: TankCapacity) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateTankCapacity(capacity);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tankCapacities'] });
    },
  });
}
