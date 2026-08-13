import { useQuery } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { fetchPlaylists } from '../api/client';

export function useGetPlaylists() {
  return useQuery({
    queryKey: ['playlists'],
    queryFn: async () => {
      try {
        return await fetchPlaylists();
      } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to load the playlists');
        throw err;
      }
    },
    staleTime: 10 * 60 * 1000,
  });
}
