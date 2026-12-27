import { useQuery } from '@tanstack/react-query';
import { searchTracks } from '../api/client';

export function useSearch(query, pageToken = '', enabled = false, musicOnly = false) {
  return useQuery({
    queryKey: ['search', query.trim(), pageToken, musicOnly],
    queryFn: () => searchTracks(query.trim(), pageToken, musicOnly),
    enabled: enabled && query.trim().length > 0,
    placeholderData: (previous) => previous,
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
}
