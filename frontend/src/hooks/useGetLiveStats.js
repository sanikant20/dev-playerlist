import { useQuery } from '@tanstack/react-query';
import { fetchStats } from '../api/client';

export function useGetLiveStats() {
  return useQuery({
    queryKey: ['stats'],
    queryFn: fetchStats,
    refetchInterval: 15000,
    staleTime: 5000,
  });
}
