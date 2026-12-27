import { useQuery } from '@tanstack/react-query';
import { fetchCategories, fetchDiscover } from '../api/client';

export function useCategories() {
  return useQuery({
    queryKey: ['categories'],
    queryFn: fetchCategories,
    staleTime: 60 * 60 * 1000,
  });
}

export function useDiscover(enabled = false) {
  return useQuery({
    queryKey: ['discover'],
    queryFn: () => fetchDiscover(),
    enabled,
    staleTime: 10 * 60 * 1000,
    retry: 0,
  });
}
