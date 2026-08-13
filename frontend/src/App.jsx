import { useEffect, useMemo, useState } from 'react';
import { Box, Button, CircularProgress, CssBaseline, Stack, ThemeProvider, Typography } from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import toast from 'react-hot-toast';
import theme from './theme';
import DynamicBackground from './components/DynamicBackground';
import StatusBar from './components/StatusBar';
import ControlsToolbar from './components/ControlsToolbar';
import PlayerBar from './components/PlayerBar';
import YouTubeEngine from './components/YouTubeEngine';
import { useGetPlaylists } from './hooks/useGetPlaylists';
import { useGetLiveStats } from './hooks/useGetLiveStats';
import { useAmbientAudio } from './hooks/useAmbientAudio';
import { usePlayer } from './hooks/usePlayer';
import { useNow } from './hooks/useNow';

export default function App() {
  const { data, isLoading, isError, refetch } = useGetPlaylists();
  const playlists = data?.playlists ?? [];
  const statsQuery = useGetLiveStats();
  const [activePlaylistId, setActivePlaylistId] = useState('all');
  const ambient = useAmbientAudio();
  const now = useNow(1000);

  const tracks = useMemo(() => {
    const decorate = (t, p) => ({ ...t, playlistId: p.id, playlistTitle: p.title });
    if (activePlaylistId === 'all') {
      return playlists.flatMap((p) => (p.tracks || []).map((t) => decorate(t, p)));
    }
    const selected = playlists.find((p) => p.id === activePlaylistId);
    return selected ? (selected.tracks || []).map((t) => decorate(t, selected)) : [];
  }, [playlists, activePlaylistId]);

  const player = usePlayer(tracks);

  useEffect(() => {
    if (player.currentTrack) {
      toast(`Now playing: ${player.currentTrack.title}`, {
        icon: '🎵',
        style: { background: '#12121f', color: '#fff', border: '1px solid rgba(255,255,255,0.12)' },
      });
    }
  }, [player.currentTrack?.id]);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ position: 'relative', height: '100vh', overflow: 'hidden', bgcolor: '#05060f', userSelect: 'none' }}>
        <DynamicBackground
          isPlaying={player.isPlaying}
          weatherMode={ambient.current === 'rain' ? 'rain' : 'night'}
          trackKey={player.currentTrack?.id}
        />
        <StatusBar stats={statsQuery.data} now={now} />
        <ControlsToolbar
          ambient={ambient}
          playlists={playlists}
          activePlaylistId={activePlaylistId}
          onSelectPlaylist={setActivePlaylistId}
        />

        {isLoading && (
          <Stack
            sx={{
              position: 'absolute',
              inset: 0,
              zIndex: 5,
              alignItems: 'center',
              justifyContent: 'center',
              gap: 2,
              bgcolor: 'rgba(5,6,15,0.4)',
            }}
          >
            <CircularProgress sx={{ color: '#9b6bff' }} />
            <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.7)' }}>
              Loading playlists…
            </Typography>
          </Stack>
        )}

        {isError && (
          <Stack
            sx={{
              position: 'absolute',
              inset: 0,
              zIndex: 5,
              alignItems: 'center',
              justifyContent: 'center',
              gap: 1.5,
              bgcolor: 'rgba(5,6,15,0.7)',
            }}
          >
            <Typography variant="h6" sx={{ color: '#fff' }}>
              Couldn't load playlists
            </Typography>
            <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.6)', maxWidth: 420, textAlign: 'center' }}>
              The backend API is unreachable. Make sure the server is running, then try again.
            </Typography>
            <Button
              variant="contained"
              startIcon={<RefreshIcon />}
              onClick={refetch}
              sx={{ bgcolor: '#9b6bff', '&:hover': { bgcolor: '#8253e8' } }}
            >
              Retry
            </Button>
          </Stack>
        )}

        {player.currentTrack && (
          <YouTubeEngine
            videoId={player.currentTrack.youtubeVideoId}
            onReady={player.handleReady}
            onStateChange={player.handleStateChange}
            onEnd={player.handleEnd}
          />
        )}

        <PlayerBar player={player} ambient={ambient} />
      </Box>
    </ThemeProvider>
  );
}
