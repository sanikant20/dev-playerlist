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

export async function searchTracks(query, pageToken = '', musicOnly = false) {
  const { data } = await apiClient.get('/search', {
    params: { q: query, pageToken: pageToken || undefined, musicOnly: musicOnly ? 'true' : undefined, maxResults: 50 },
  });
  return {
    tracks: data.tracks || [],
    nextPageToken: data.nextPageToken || null,
    source: data.source,
    message: data.message,
  };
}

export async function fetchCategories() {
  const { data } = await apiClient.get('/categories');
  return data.categories || [];
}

export async function fetchDiscover(category = '') {
  const { data } = await apiClient.get('/discover', {
    params: category ? { category } : undefined,
  });
  return {
    tracks: data.tracks || [],
    category: data.category,
    label: data.label,
    query: data.query,
  };
}
