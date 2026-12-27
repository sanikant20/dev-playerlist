import { Box, Button, Chip, CircularProgress, IconButton, Stack, Tooltip, Typography } from '@mui/material';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import PauseIcon from '@mui/icons-material/Pause';
import QueueMusicIcon from '@mui/icons-material/QueueMusic';
import GraphicEqIcon from '@mui/icons-material/GraphicEq';
import WifiOffIcon from '@mui/icons-material/WifiOff';
import SignalCellularAltIcon from '@mui/icons-material/SignalCellularAlt';
import LocalFireDepartmentIcon from '@mui/icons-material/LocalFireDepartment';
import HeadphonesIcon from '@mui/icons-material/Headphones';
import PlaylistPlayIcon from '@mui/icons-material/PlaylistPlay';
import YouTubeEngine from './YouTubeEngine';
import { formatCompactCount, formatTime } from '../utils/format';
import { trackKey } from '../hooks/usePlayer';
import { audioPulse, glassPanelSx, musicBarVisualizer, spin } from '../theme';
import toast from 'react-hot-toast';

const SPECTRUM_BARS = [
  { h: 24, d: 0.65, delay: 0 },
  { h: 38, d: 0.85, delay: 0.1 },
  { h: 30, d: 0.72, delay: 0.18 },
  { h: 48, d: 1.05, delay: 0.06 },
  { h: 34, d: 0.78, delay: 0.24 },
  { h: 44, d: 0.92, delay: 0.14 },
  { h: 26, d: 0.68, delay: 0.28 },
  { h: 40, d: 0.95, delay: 0.2 },
  { h: 32, d: 0.74, delay: 0.16 },
  { h: 46, d: 0.88, delay: 0.08 },
  { h: 22, d: 0.7, delay: 0.34 },
];

export default function NowPlayingStage({
  player,
  mostPlayedTracks = [],
  network,
  onOpenQueue,
  onOpenSearch,
  onPlayMostPlayed,
}) {
  const { currentTrack, isPlaying, isBuffering, queue, currentKey } = player;

  const isLive = currentTrack?.duration === 0 && currentTrack?.source === 'youtube';

  const upNext = (() => {
    if (!queue.length) return [];
    const idx = queue.findIndex((t) => trackKey(t) === currentKey);
    const items = [];
    for (let offset = 1; offset <= Math.min(4, queue.length - 1); offset += 1) {
      const next = queue[(idx + offset) % queue.length];
      if (next) items.push(next);
    }
    return items;
  })();

  const topMostPlayed = mostPlayedTracks.slice(0, 4);

  if (!currentTrack) {
    return (
      <Box
        sx={{
          ...glassPanelSx,
          p: { xs: 3, sm: 4 },
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 1.5,
        }}
      >
        <HeadphonesIcon sx={{ fontSize: 48, color: '#9b6bff', opacity: 0.85 }} />
        <Typography variant="h6" sx={{ color: '#fff' }}>
          Ready for pure audio
        </Typography>
        <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.6)', maxWidth: 420 }}>
          Pick a Hindi, Nepali, or Bhojpuri mix above, or search any song to start listening.
        </Typography>
        <Button variant="contained" onClick={onOpenSearch} sx={{ mt: 1, borderRadius: 999 }}>
          Explore Music
        </Button>
      </Box>
    );
  }

  return (
    <Stack spacing={{ xs: 1.75, md: 2 }}>
      {/* Pure Audio-First Hero Card */}
      <Box
        sx={{
          ...glassPanelSx,
          position: 'relative',
          overflow: 'hidden',
          p: { xs: 2, sm: 2.5, md: 3 },
          bgcolor: 'rgba(12, 12, 26, 0.44)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(255,255,255,0.12)',
        }}
      >
        {isPlaying && (
          <Box
            sx={{
              position: 'absolute',
              top: -90,
              left: -60,
              width: 300,
              height: 300,
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(155,107,255,0.3), transparent 70%)',
              animation: `${audioPulse} 3.2s ease-in-out infinite`,
              pointerEvents: 'none',
            }}
          />
        )}

        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={{ xs: 2, sm: 3, md: 3.5 }}
          alignItems="center"
          sx={{ position: 'relative', zIndex: 1, minWidth: 0, textAlign: { xs: 'center', sm: 'left' } }}
        >
          {/* Large Spinning Vinyl Disc */}
          <Box
            sx={{
              position: 'relative',
              width: { xs: 140, sm: 164, md: 184 },
              height: { xs: 140, sm: 164, md: 184 },
              flexShrink: 0,
              display: 'grid',
              placeItems: 'center',
            }}
          >
            {isPlaying && (
              <Box
                sx={{
                  position: 'absolute',
                  inset: -16,
                  borderRadius: '50%',
                  background:
                    'radial-gradient(circle, rgba(155,107,255,0.52), rgba(77,216,200,0.16) 55%, transparent 72%)',
                  animation: `${audioPulse} 2.4s ease-in-out infinite`,
                  pointerEvents: 'none',
                }}
              />
            )}
            <Box
              sx={{
                position: 'relative',
                width: '100%',
                height: '100%',
                borderRadius: '50%',
                overflow: 'hidden',
                p: '7px',
                background:
                  'radial-gradient(circle, #171728 0%, #090913 62%, rgba(155,107,255,0.45) 100%)',
                border: '1px solid rgba(255,255,255,0.18)',
                boxShadow: isPlaying
                  ? '0 0 32px rgba(155,107,255,0.55), 0 12px 32px rgba(0,0,0,0.6)'
                  : '0 12px 32px rgba(0,0,0,0.5)',
                transition: 'box-shadow 0.5s ease',
              }}
            >
              <Box
                sx={{
                  width: '100%',
                  height: '100%',
                  borderRadius: '50%',
                  overflow: 'hidden',
                  animation: `${spin} 14s linear infinite`,
                  animationPlayState: isPlaying ? 'running' : 'paused',
                }}
              >
                {currentTrack.thumbnail ? (
                  <img
                    src={currentTrack.thumbnail}
                    alt={currentTrack.title}
                    loading="lazy"
                    style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                  />
                ) : (
                  <Box
                    sx={{
                      width: '100%',
                      height: '100%',
                      display: 'grid',
                      placeItems: 'center',
                      background: 'linear-gradient(135deg, rgba(155,107,255,0.45), rgba(77,216,200,0.3))',
                    }}
                  >
                    <GraphicEqIcon sx={{ fontSize: 60, color: 'rgba(255,255,255,0.85)' }} />
                  </Box>
                )}
              </Box>
              {/* Vinyl center spindle */}
              <Box
                sx={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                  width: 26,
                  height: 26,
                  borderRadius: '50%',
                  bgcolor: '#0b0c1a',
                  border: '2px solid rgba(255,255,255,0.28)',
                  boxShadow: 'inset 0 0 6px rgba(0,0,0,0.8)',
                }}
              />
            </Box>
          </Box>

          {/* Track Meta, Badges & Wide Audio Spectrum */}
          <Stack
            spacing={1.15}
            alignItems={{ xs: 'center', sm: 'flex-start' }}
            sx={{ minWidth: 0, flex: 1 }}
          >
            <Stack
              direction="row"
              spacing={0.75}
              alignItems="center"
              flexWrap="wrap"
              justifyContent={{ xs: 'center', sm: 'flex-start' }}
              useFlexGap
            >
              <Chip
                size="small"
                icon={isBuffering ? <CircularProgress size={11} sx={{ color: '#ffd166 !important' }} /> : undefined}
                label={isBuffering ? 'BUFFERING…' : isPlaying ? 'AUDIO PLAYING' : 'PAUSED'}
                sx={{
                  height: 22,
                  fontSize: 10,
                  fontWeight: 800,
                  letterSpacing: '0.1em',
                  color: isBuffering ? '#ffd166' : isPlaying ? '#fff' : 'rgba(255,255,255,0.75)',
                  bgcolor: isBuffering
                    ? 'rgba(255,209,102,0.16)'
                    : isPlaying
                      ? 'rgba(155,107,255,0.34)'
                      : 'rgba(255,255,255,0.08)',
                  borderColor: isBuffering
                    ? 'rgba(255,209,102,0.5)'
                    : isPlaying
                      ? 'rgba(155,107,255,0.62)'
                      : 'rgba(255,255,255,0.16)',
                }}
              />
              {isLive && (
                <Chip
                  size="small"
                  label="LIVE"
                  sx={{
                    height: 22,
                    fontSize: 10,
                    fontWeight: 800,
                    letterSpacing: '0.1em',
                    color: '#fff',
                    bgcolor: 'rgba(255, 59, 78, 0.85)',
                    borderColor: 'transparent',
                  }}
                />
              )}
              {currentTrack.source === 'local' && (
                <Chip
                  size="small"
                  icon={<WifiOffIcon sx={{ fontSize: 13, color: '#4dd8c8 !important' }} />}
                  label="Offline Audio"
                  sx={{
                    height: 22,
                    fontSize: 11,
                    fontWeight: 700,
                    color: '#4dd8c8',
                    bgcolor: 'rgba(77,216,200,0.14)',
                    borderColor: 'rgba(77,216,200,0.4)',
                  }}
                />
              )}
              {network && !network.online && (
                <Chip
                  size="small"
                  icon={<WifiOffIcon sx={{ fontSize: 13, color: '#ff8a9b !important' }} />}
                  label="No internet"
                  sx={{
                    height: 22,
                    fontSize: 11,
                    fontWeight: 700,
                    color: '#ff8a9b',
                    bgcolor: 'rgba(255,95,109,0.14)',
                    borderColor: 'rgba(255,95,109,0.4)',
                  }}
                />
              )}
              {network?.online && network.isSlow && (
                <Chip
                  size="small"
                  icon={<SignalCellularAltIcon sx={{ fontSize: 13, color: '#ffd166 !important' }} />}
                  label="Low-data mode"
                  sx={{
                    height: 22,
                    fontSize: 11,
                    fontWeight: 700,
                    color: '#ffd166',
                    bgcolor: 'rgba(255,209,102,0.12)',
                    borderColor: 'rgba(255,209,102,0.35)',
                  }}
                />
              )}
              {currentTrack.playlistTitle && (
                <Chip
                  size="small"
                  label={currentTrack.playlistTitle}
                  sx={{
                    height: 22,
                    fontSize: 11,
                    color: 'rgba(255,255,255,0.82)',
                    bgcolor: 'rgba(255,255,255,0.07)',
                  }}
                />
              )}
            </Stack>

            <Typography
              variant="h5"
              sx={{
                color: '#fff',
                fontSize: { xs: '1.25rem', sm: '1.5rem', md: '1.75rem' },
                lineHeight: 1.2,
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
                width: '100%',
              }}
            >
              {currentTrack.title}
            </Typography>

            <Typography variant="body2" noWrap sx={{ color: 'rgba(255,255,255,0.74)', fontWeight: 500, maxWidth: '100%' }}>
              {currentTrack.artist}
              {currentTrack.viewCount != null ? ` · ${formatCompactCount(currentTrack.viewCount)} views` : ''}
            </Typography>

            <Stack
              direction="row"
              alignItems="center"
              spacing={2}
              flexWrap="wrap"
              justifyContent={{ xs: 'center', sm: 'flex-start' }}
              useFlexGap
              sx={{ pt: 0.5 }}
            >
              <Button
                variant="contained"
                startIcon={
                  isBuffering ? (
                    <CircularProgress size={16} color="inherit" />
                  ) : isPlaying ? (
                    <PauseIcon />
                  ) : (
                    <PlayArrowIcon />
                  )
                }
                onClick={player.togglePlay}
                sx={{ px: 2.75, py: 0.85, borderRadius: 999, fontWeight: 700 }}
              >
                {isPlaying ? 'Pause' : 'Play Audio'}
              </Button>

              <Button
                variant="outlined"
                startIcon={<QueueMusicIcon />}
                onClick={onOpenQueue}
                sx={{
                  px: 2.25,
                  py: 0.85,
                  borderRadius: 999,
                  color: 'rgba(255,255,255,0.9)',
                  borderColor: 'rgba(255,255,255,0.2)',
                }}
              >
                Queue ({queue.length})
              </Button>

              {/* Live Audio Spectrum Visualizer */}
              <Box
                aria-hidden="true"
                sx={{
                  display: 'flex',
                  alignItems: 'flex-end',
                  gap: '4px',
                  height: 38,
                  px: 0.5,
                }}
              >
                {SPECTRUM_BARS.map((bar, i) => (
                  <Box
                    key={i}
                    sx={{
                      width: 3.5,
                      height: `${Math.round((bar.h / 48) * 100)}%`,
                      borderRadius: 99,
                      background: isPlaying
                        ? 'linear-gradient(to top, #9b6bff, #4dd8c8)'
                        : 'rgba(255,255,255,0.22)',
                      transformOrigin: 'bottom',
                      transform: isPlaying ? undefined : 'scaleY(0.24)',
                      animation: isPlaying
                        ? `${musicBarVisualizer} ${bar.d}s ease-in-out ${bar.delay}s infinite`
                        : 'none',
                      transition: 'background 0.3s ease, transform 0.3s ease',
                    }}
                  />
                ))}
              </Box>
            </Stack>
          </Stack>
        </Stack>
      </Box>

      {/* Auto-Generated Most Played Playlist + Up Next */}
      {(topMostPlayed.length > 0 || upNext.length > 0) && (
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              md: topMostPlayed.length > 0 && upNext.length > 0 ? 'minmax(0, 1fr) minmax(0, 1fr)' : '1fr',
            },
            gap: { xs: 1.5, md: 2 },
          }}
        >
          {/* Auto Most Played Playlist Card */}
          {topMostPlayed.length > 0 && (
            <Box
              sx={{
                ...glassPanelSx,
                p: { xs: 1.5, sm: 1.75 },
                bgcolor: 'rgba(14, 14, 28, 0.44)',
                display: 'flex',
                flexDirection: 'column',
                gap: 0.85,
                minWidth: 0,
              }}
            >
              <Stack direction="row" alignItems="center" justifyContent="space-between" gap={1}>
                <Stack direction="row" alignItems="center" spacing={0.75} minWidth={0}>
                  <LocalFireDepartmentIcon sx={{ fontSize: 18, color: '#ff8a5b', flexShrink: 0 }} />
                  <Typography
                    variant="caption"
                    noWrap
                    sx={{
                      color: 'rgba(255,255,255,0.84)',
                      fontWeight: 800,
                      letterSpacing: '0.1em',
                      textTransform: 'uppercase',
                    }}
                  >
                    Auto · Most Played Playlist
                  </Typography>
                </Stack>
                <Tooltip title="Load entire Most Played playlist">
                  <Button
                    size="small"
                    startIcon={<PlaylistPlayIcon sx={{ fontSize: 16 }} />}
                    onClick={() => {
                      onPlayMostPlayed?.();
                      toast.success(`Playing Most Played (${mostPlayedTracks.length} songs)`);
                    }}
                    sx={{ py: 0.15, px: 1.1, minHeight: 26, fontSize: 11, color: '#ffad85', flexShrink: 0 }}
                  >
                    Play all ({mostPlayedTracks.length})
                  </Button>
                </Tooltip>
              </Stack>

              <Stack spacing={0.55}>
                {topMostPlayed.map((track, idx) => (
                  <Stack
                    key={trackKey(track)}
                    direction="row"
                    alignItems="center"
                    spacing={1.15}
                    onClick={() => player.playTrack(track)}
                    sx={{
                      p: 0.5,
                      borderRadius: 1.75,
                      cursor: 'pointer',
                      bgcolor: trackKey(track) === currentKey ? 'rgba(155,107,255,0.18)' : 'rgba(255,255,255,0.03)',
                      transition: 'background-color 0.2s ease',
                      '&:hover': { bgcolor: 'rgba(255,138,91,0.16)' },
                    }}
                  >
                    <Typography
                      variant="caption"
                      sx={{
                        width: 16,
                        textAlign: 'center',
                        color: idx === 0 ? '#ffad85' : 'rgba(255,255,255,0.45)',
                        fontWeight: 800,
                        fontFamily: "'JetBrains Mono', monospace",
                        flexShrink: 0,
                      }}
                    >
                      {idx + 1}
                    </Typography>
                    <Box
                      sx={{
                        width: 36,
                        height: 36,
                        borderRadius: 1.25,
                        overflow: 'hidden',
                        flexShrink: 0,
                        bgcolor: 'rgba(255,255,255,0.08)',
                        display: 'grid',
                        placeItems: 'center',
                      }}
                    >
                      {track.thumbnail ? (
                        <img
                          src={track.thumbnail}
                          alt={track.title}
                          loading="lazy"
                          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                        />
                      ) : (
                        <GraphicEqIcon sx={{ fontSize: 18, color: 'rgba(255,255,255,0.45)' }} />
                      )}
                    </Box>
                    <Box sx={{ minWidth: 0, flex: 1 }}>
                      <Typography variant="caption" noWrap sx={{ color: '#fff', fontWeight: 700, display: 'block' }}>
                        {track.title}
                      </Typography>
                      <Typography variant="caption" noWrap sx={{ color: 'rgba(255,255,255,0.54)', display: 'block', fontSize: 11 }}>
                        {track.artist}
                        {track.playCount > 0
                          ? ` · ${track.playCount}× played`
                          : track.viewCount != null
                            ? ` · ${formatCompactCount(track.viewCount)} views`
                            : ''}
                      </Typography>
                    </Box>
                    <IconButton size="small" aria-label={`Play ${track.title}`} sx={{ color: 'rgba(255,255,255,0.65)', p: 0.4 }}>
                      <PlayArrowIcon sx={{ fontSize: 18 }} />
                    </IconButton>
                  </Stack>
                ))}
              </Stack>
            </Box>
          )}

          {/* Up Next Card */}
          {upNext.length > 0 && (
            <Box
              sx={{
                ...glassPanelSx,
                p: { xs: 1.5, sm: 1.75 },
                bgcolor: 'rgba(14, 14, 28, 0.44)',
                display: 'flex',
                flexDirection: 'column',
                gap: 0.85,
                minWidth: 0,
              }}
            >
              <Stack direction="row" alignItems="center" justifyContent="space-between">
                <Stack direction="row" alignItems="center" spacing={0.75}>
                  <QueueMusicIcon sx={{ fontSize: 18, color: '#4dd8c8' }} />
                  <Typography
                    variant="caption"
                    sx={{
                      color: 'rgba(255,255,255,0.84)',
                      fontWeight: 800,
                      letterSpacing: '0.1em',
                      textTransform: 'uppercase',
                    }}
                  >
                    Up Next
                  </Typography>
                </Stack>
                <Button
                  size="small"
                  onClick={onOpenQueue}
                  sx={{ py: 0.15, minHeight: 26, fontSize: 11, color: '#b78dff' }}
                >
                  View all ({queue.length})
                </Button>
              </Stack>

              <Stack spacing={0.55}>
                {upNext.map((track) => (
                  <Stack
                    key={trackKey(track)}
                    direction="row"
                    alignItems="center"
                    spacing={1.15}
                    onClick={() => player.playTrack(track)}
                    sx={{
                      p: 0.5,
                      borderRadius: 1.75,
                      cursor: 'pointer',
                      bgcolor: 'rgba(255,255,255,0.03)',
                      transition: 'background-color 0.2s ease',
                      '&:hover': { bgcolor: 'rgba(155,107,255,0.16)' },
                    }}
                  >
                    <Box
                      sx={{
                        width: 36,
                        height: 36,
                        borderRadius: 1.25,
                        overflow: 'hidden',
                        flexShrink: 0,
                        bgcolor: 'rgba(255,255,255,0.08)',
                        display: 'grid',
                        placeItems: 'center',
                      }}
                    >
                      {track.thumbnail ? (
                        <img
                          src={track.thumbnail}
                          alt={track.title}
                          loading="lazy"
                          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                        />
                      ) : (
                        <GraphicEqIcon sx={{ fontSize: 18, color: 'rgba(255,255,255,0.45)' }} />
                      )}
                    </Box>
                    <Box sx={{ minWidth: 0, flex: 1 }}>
                      <Typography variant="caption" noWrap sx={{ color: '#fff', fontWeight: 700, display: 'block' }}>
                        {track.title}
                      </Typography>
                      <Typography variant="caption" noWrap sx={{ color: 'rgba(255,255,255,0.54)', display: 'block', fontSize: 11 }}>
                        {track.artist}
                        {track.duration > 0 ? ` · ${formatTime(track.duration)}` : ''}
                      </Typography>
                    </Box>
                    <PlayArrowIcon sx={{ fontSize: 18, color: 'rgba(255,255,255,0.55)', flexShrink: 0 }} />
                  </Stack>
                ))}
              </Stack>
            </Box>
          )}
        </Box>
      )}

      {/* Low-bandwidth YouTube Audio Engine (kept compact below stage, never dominating hero) */}
      {currentTrack.source === 'youtube' && (
        <YouTubeEngine
          videoId={currentTrack.youtubeVideoId}
          isPlaying={isPlaying}
          onReady={player.handleReady}
          onStateChange={player.handleStateChange}
          onEnd={player.handleEnd}
          onError={player.handleError}
        />
      )}
    </Stack>
  );
}
