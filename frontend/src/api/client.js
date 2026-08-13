import axios from 'axios';

const baseURL = import.meta.env.VITE_API_BASE_URL || '/api';

export const apiClient = axios.create({ baseURL });

export async function fetchPlaylists() {
  const { data } = await apiClient.get('/playlists');
  return {
    playlists: data.playlists || [],
    totalTracks: data.totalTracks || 0,
    source: data.source,
  };
}

export async function fetchStats() {
  const { data } = await apiClient.get('/stats');
  return data;
}
