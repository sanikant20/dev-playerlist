import { useEffect, useMemo, useState } from 'react';
import { Alert, Box, Button, CircularProgress, CssBaseline, Stack, ThemeProvider, Typography } from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import toast from 'react-hot-toast';
import theme from './theme';
import DynamicBackground from './components/DynamicBackground';
import StatusBar from './components/StatusBar';
import ControlsToolbar from './components/ControlsToolbar';
import CategoryRail from './components/CategoryRail';
import NowPlayingStage from './components/NowPlayingStage';
import PlayerBar from './components/PlayerBar';
import SearchPanel from './components/SearchPanel';
import QueuePanel from './components/QueuePanel';
import { useGetPlaylists } from './hooks/useGetPlaylists';
import { useGetLiveStats } from './hooks/useGetLiveStats';
import { useAmbientAudio } from './hooks/useAmbientAudio';
import { useDiscover } from './hooks/useDiscover';
import { useLocalLibrary } from './hooks/useLocalLibrary';
import { usePlayer, trackKey } from './hooks/usePlayer';
import { useNow } from './hooks/useNow';
import { useNetworkStatus } from './hooks/useNetworkStatus';
import { buildMostPlayedTracks, readPlayHistory, recordTrackPlay } from './utils/playHistory';

const WEATHER_CYCLE = ['night', 'day', 'rain'];
const MOST_PLAYED_ID = 'auto-most-played';

export default function App() {
  const { data, isLoading, isError, refetch } = useGetPlaylists();
  const playlists = data?.playlists ?? [];
  const statsQuery = useGetLiveStats();
  const [activePlaylistId, setActivePlaylistId] = useState('all');
  const [activeCategoryId, setActiveCategoryId] = useState(null);
  const [skyMode, setSkyMode] = useState('night');
  const [searchOpen, setSearchOpen] = useState(false);
  const [queueOpen, setQueueOpen] = useState(false);
  const [playHistory, setPlayHistory] = useState(() => readPlayHistory());

  const ambient = useAmbientAudio();
  const now = useNow(1000);
  const network = useNetworkStatus();
  const localLibrary = useLocalLibrary();
  const discover = useDiscover(data?.source === 'youtube');

  const weatherMode = ambient.current === 'rain' ? 'rain' : skyMode;

  const cycleWeather = () => {
    setSkyMode((prev) => {
      const idx = WEATHER_CYCLE.indexOf(prev);
      return WEATHER_CYCLE[(idx + 1) % WEATHER_CYCLE.length];
    });
  };

  // All available tracks across YouTube playlists, discover, and offline library
  const allCatalogTracks = useMemo(() => {
    const decorate = (t, p) => ({
      ...t,
      source: 'youtube',
      playlistId: p.id,
      playlistTitle: p.title,
      featured: p.id === 'featured',
    });
    const combined = [
      ...playlists.flatMap((p) => (p.tracks || []).map((t) => decorate(t, p))),
      ...(discover.data?.tracks || []),
      ...localLibrary.tracks,
    ];
    const seen = new Set();
    return combined.filter((t) => {
      const key = trackKey(t);
      if (!key || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [playlists, discover.data, localLibrary.tracks]);

  // Auto-generated "Most Played" playlist (personal play counts + top viewed Hindi/Nepali/Bhojpuri fallback)
  const mostPlayedTracks = useMemo(
    () => buildMostPlayedTracks(playHistory, allCatalogTracks, 25),
    [playHistory, allCatalogTracks]
  );

  const playlistsWithAuto = useMemo(() => {
    if (!mostPlayedTracks.length) return playlists;
    return [
      {
        id: MOST_PLAYED_ID,
        title: 'Most Played (Auto)',
        count: mostPlayedTracks.length,
        tracks: mostPlayedTracks,
      },
      ...playlists,
    ];
  }, [playlists, mostPlayedTracks]);

  const baseTracks = useMemo(() => {
    if (activePlaylistId === MOST_PLAYED_ID) {
      return mostPlayedTracks;
    }
    const decorate = (t, p) => ({
      ...t,
      source: 'youtube',
      playlistId: p.id,
      playlistTitle: p.title,
      featured: p.id === 'featured',
    });
    const selectedPlaylistTracks =
      activePlaylistId === 'all'
        ? playlists.flatMap((p) => (p.tracks || []).map((t) => decorate(t, p)))
        : (playlists.find((p) => p.id === activePlaylistId)?.tracks || []).map((t) =>
            decorate(t, playlists.find((p) => p.id === activePlaylistId))
          );

    const seen = new Set();
    return [...selectedPlaylistTracks, ...(discover.data?.tracks || []), ...localLibrary.tracks].filter((t) => {
      const key = trackKey(t);
      if (!key || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [activePlaylistId, playlists, discover.data, localLibrary.tracks, mostPlayedTracks]);

  const player = usePlayer(baseTracks);

  // Record every track play into persistent localStorage history to build the auto Most Played playlist
  useEffect(() => {
    if (!player.currentTrack || !player.currentKey) return;
    const updated = recordTrackPlay(player.currentTrack, player.currentKey);
    setPlayHistory(updated);

    toast(`Now playing: ${player.currentTrack.title}`, {
      id: 'now-playing',
      icon: player.currentTrack.source === 'local' ? '📂' : '🎵',
      style: { background: '#12121f', color: '#fff', border: '1px solid rgba(255,255,255,0.12)' },
    });
  }, [player.currentKey]);

  // Global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (event) => {
      const tag = event.target?.tagName;
      const isEditable =
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        event.target?.isContentEditable;

      if (event.key === 'Escape') {
        if (searchOpen) setSearchOpen(false);
        if (queueOpen) setQueueOpen(false);
        return;
      }

      if (isEditable || event.metaKey || event.ctrlKey || event.altKey) return;

      if (event.key === '/') {
        event.preventDefault();
        setSearchOpen(true);
      } else if (event.key.toLowerCase() === 'q') {
        event.preventDefault();
        setQueueOpen((prev) => !prev);
      } else if (event.code === 'Space' && tag !== 'BUTTON') {
        event.preventDefault();
        player.togglePlay();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        player.seekBy(10);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        player.seekBy(-10);
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        player.setVolume(Math.min(1, player.volume + 0.05));
      } else if (event.key === 'ArrowDown') {
        event.preventDefault();
        player.setVolume(Math.max(0, player.volume - 0.05));
      } else if (event.key.toLowerCase() === 'm') {
        player.toggleMute();
      } else if (event.key.toLowerCase() === 'n') {
        player.playNext();
      } else if (event.key.toLowerCase() === 'p') {
        player.playPrev();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [player, searchOpen, queueOpen]);

  const handlePlayMostPlayed = () => {
    if (!mostPlayedTracks.length) return;
    setActiveCategoryId(null);
    setActivePlaylistId(MOST_PLAYED_ID);
    player.loadMix(mostPlayedTracks, 'Most Played');
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box
        sx={{
          position: 'relative',
          height: '100dvh',
          width: '100%',
          overflow: 'hidden',
          bgcolor: '#05060f',
          display: 'flex',
          flexDirection: 'column',
          userSelect: 'none',
        }}
      >
        <DynamicBackground
          isPlaying={player.isPlaying}
          weatherMode={weatherMode}
          trackKey={player.currentKey}
          categoryId={activeCategoryId}
        />

        <StatusBar
          stats={statsQuery.data}
          now={now}
          weatherMode={weatherMode}
          onCycleWeather={cycleWeather}
        />

        <ControlsToolbar
          ambient={ambient}
          playlists={playlistsWithAuto}
          activePlaylistId={activePlaylistId}
          onSelectPlaylist={(id) => {
            player.resetMix();
            setActiveCategoryId(null);
            setActivePlaylistId(id);
          }}
          onOpenSearch={() => setSearchOpen(true)}
          onOpenQueue={() => setQueueOpen(true)}
          queueCount={player.queue.length}
        />

        <Box
          component="main"
          sx={{
            position: 'relative',
            zIndex: 2,
            flex: 1,
            minHeight: 0,
            overflowY: 'auto',
            overflowX: 'hidden',
            px: { xs: 1.5, sm: 2.5, md: 3.5 },
            pt: { xs: 0.75, md: 1 },
            pb: { xs: 2, md: 2 },
          }}
        >
          <Stack
            spacing={{ xs: 1.75, md: 1.75 }}
            sx={{ width: '100%', maxWidth: 1200, mx: 'auto' }}
          >
            {isError && (
              <Alert
                severity="warning"
                variant="outlined"
                action={
                  <Button
                    color="inherit"
                    size="small"
                    startIcon={<RefreshIcon fontSize="small" />}
                    onClick={() => refetch()}
                  >
                    Retry
                  </Button>
                }
                sx={{
                  bgcolor: 'rgba(255, 167, 38, 0.1)',
                  borderColor: 'rgba(255, 167, 38, 0.35)',
                  color: 'rgba(255,255,255,0.9)',
                  backdropFilter: 'blur(12px)',
                  borderRadius: 2.5,
                }}
              >
                Backend API unreachable — playing your offline library if available. Start the backend server to stream Hindi, Nepali & Bhojpuri playlists.
              </Alert>
            )}

            <CategoryRail
              activeCategoryId={activeCategoryId}
              onSelectCategory={setActiveCategoryId}
              onPlayMix={(tracks, label) => player.loadMix(tracks, label)}
            />

            {isLoading && baseTracks.length === 0 ? (
              <Stack alignItems="center" justifyContent="center" spacing={2} sx={{ py: 8 }}>
                <CircularProgress sx={{ color: '#9b6bff' }} />
                <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.72)' }}>
                  Loading Hindi, Nepali & Bhojpuri playlists…
                </Typography>
              </Stack>
            ) : (
              <NowPlayingStage
                player={player}
                mostPlayedTracks={mostPlayedTracks}
                network={network}
                onOpenQueue={() => setQueueOpen(true)}
                onOpenSearch={() => setSearchOpen(true)}
                onPlayMostPlayed={handlePlayMostPlayed}
              />
            )}

            <Typography
              variant="caption"
              sx={{
                display: { xs: 'none', lg: 'block' },
                textAlign: 'center',
                color: 'rgba(255,255,255,0.34)',
                fontSize: 11,
                pt: 0.25,
              }}
            >
              Hindi · Nepali · Bhojpuri only · Shortcuts: Space play/pause · ←/→ seek ±10s · N/P next/prev · ↑/↓ volume · M mute · / search · Q queue
            </Typography>
          </Stack>
        </Box>

        <PlayerBar
          player={player}
          ambient={ambient}
          onOpenQueue={() => setQueueOpen(true)}
        />

        <SearchPanel
          open={searchOpen}
          onClose={() => setSearchOpen(false)}
          player={player}
          localLibrary={localLibrary}
          onPlayTrack={player.playTrack}
          onAddToQueue={player.addToQueue}
          onRemoveLocalTrack={localLibrary.removeTrack}
        />

        <QueuePanel
          open={queueOpen}
          onClose={() => setQueueOpen(false)}
          player={player}
          onOpenSearch={() => setSearchOpen(true)}
        />
      </Box>
    </ThemeProvider>
  );
}
