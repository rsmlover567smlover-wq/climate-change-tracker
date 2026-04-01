import { useQuery } from "@tanstack/react-query";
import type { City, GlobalStats, Story } from "../backend.d";
import { useActor } from "./useActor";

export function useAllCities() {
  const { actor, isFetching } = useActor();
  return useQuery<City[]>({
    queryKey: ["cities"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllCities();
    },
    enabled: !!actor && !isFetching,
    staleTime: 5 * 60 * 1000,
  });
}

export function useSearchCities(searchText: string) {
  const { actor, isFetching } = useActor();
  return useQuery<City[]>({
    queryKey: ["cities", "search", searchText],
    queryFn: async () => {
      if (!actor || !searchText.trim()) return [];
      return actor.searchCities(searchText);
    },
    enabled: !!actor && !isFetching && searchText.trim().length > 0,
    staleTime: 30 * 1000,
  });
}

export function useGlobalStats() {
  const { actor, isFetching } = useActor();
  return useQuery<GlobalStats | null>({
    queryKey: ["globalStats"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getGlobalStats();
    },
    enabled: !!actor && !isFetching,
    staleTime: 5 * 60 * 1000,
  });
}

export function useAllStories() {
  const { actor, isFetching } = useActor();
  return useQuery<Story[]>({
    queryKey: ["stories"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllStories();
    },
    enabled: !!actor && !isFetching,
    staleTime: 5 * 60 * 1000,
  });
}
