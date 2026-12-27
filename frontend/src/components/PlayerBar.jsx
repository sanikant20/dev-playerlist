import { useState } from 'react';
import { Box, CircularProgress, IconButton, Slider, Stack, Tooltip, Typography } from '@mui/material';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import PauseIcon from '@mui/icons-material/Pause';
import Replay10Icon from '@mui/icons-material/Replay10';
import Forward10Icon from '@mui/icons-material/Forward10';
import SkipPreviousIcon from '@mui/icons-material/SkipPrevious';
import SkipNextIcon from '@mui/icons-material/SkipNext';
import ShuffleIcon from '@mui/icons-material/Shuffle';
import RepeatIcon from '@mui/icons-material/Repeat';
import RepeatOneIcon from '@mui/icons-material/RepeatOne';
import VolumeUpIcon from '@mui/icons-material/VolumeUp';
import VolumeOffIcon from '@mui/icons-material/VolumeOff';
import GraphicEqIcon from '@mui/icons-material/GraphicEq';
import WifiOffIcon from '@mui/icons-material/WifiOff';
import QueueMusicIcon from '@mui/icons-material/QueueMusic';
import { formatTime } from '../utils/format';
import { MODE_LABELS } from '../audio/ambientEngine';
import { musicBarVisualizer, spin } from '../theme';

const VISUALIZER_BARS = [
  { duration: 0.7, delay: 0 },
  { duration: 1.0, delay: 0.13 },
  { duration: 1.2, delay: 0.24 },
  { duration: 0.85, delay: 0.36 },
  { duration: 1.05, delay: 0.48 },
];

export default function PlayerBar({ player, ambient, onOpenQueue }) {
  const {
    currentTrack,
    isPlaying,
    isBuffering,
    currentTime,
    duration,
    shuffle,
    repeat,
    volume,
    muted,
    togglePlay,
    seekBy,
    seekTo,
    playPrev,
    playNext,
    toggleShuffle,
    cycleRepeat,
    setVolume,
    toggleMute,
  } = player;

  const [hoverMusicVol, setHoverMusicVol] = useState(false);
  const [hoverAmbVol, setHoverAmbVol] = useState(false);

  if (!currentTrack) return null;

  const isLive = currentTrack.duration === 0 && currentTrack.source === 'youtube';
  const maxDuration = Math.max(duration, 0.01);
  const safeCurrent = Math.min(currentTime, duration || 0);

  return (
    <Box
      component="footer"
      sx={{
        flexShrink: 0,
        position: 'relative',
        zIndex: 4,
        width: '100%',
        bgcolor: 'rgba(9, 10, 22, 0.78)',
        backdropFilter: 'blur(26px)',
        WebkitBackdropFilter: 'blur(26px)',
        borderTop: '1px solid rgba(255,255,255,0.12)',
        pb: 'env(safe-area-inset-bottom, 0px)',
      }}
    >
      {/* Mobile / tablet edge-to-edge progress scrubber */}
      <Box sx={{ display: { xs: 'block', md: 'none' }, px: 1.5, pt: 0.25 }}>
        <Slider
          size="small"
          aria-label="Track progress"
          min={0}
          max={maxDuration}
          step={0.1}
          value={safeCurrent}
          onChange={(_e, v) => seekTo(v)}
          sx={{
            py: '8px',
            '& .MuiSlider-thumb': { width: 12, height: 12 },
          }}
        />
      </Box>

      {/* Main Dock Grid */}
      <Box
        sx={{
          px: { xs: 1.5, sm: 2.5, md: 3.5 },
          py: { xs: 0.75, md: 1.25 },
          display: 'grid',
          gridTemplateColumns: {
            xs: 'minmax(0, 1fr) auto',
            md: 'minmax(220px, 1fr) minmax(360px, 1.8fr) minmax(220px, 1fr)',
          },
          gap: { xs: 1, md: 2.5 },
          alignItems: 'center',
        }}
      >
        {/* Left: Track artwork + info */}
        <Stack direction="row" spacing={{ xs: 1.25, sm: 1.5 }} alignItems="center" sx={{ minWidth: 0 }}>
          <Box
            sx={{
              position: 'relative',
              width: { xs: 44, sm: 50 },
              height: { xs: 44, sm: 50 },
              flexShrink: 0,
              borderRadius: '50%',
              overflow: 'hidden',
              border: '1px solid rgba(255,255,255,0.2)',
              boxShadow: isPlaying ? '0 0 18px rgba(155,107,255,0.55)' : 'none',
              transition: 'box-shadow 0.4s ease',
            }}
          >
            {currentTrack.thumbnail ? (
              <img
                src={currentTrack.thumbnail}
                alt={currentTrack.title}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  display: 'block',
                  animation: `${spin} 10s linear infinite`,
                  animationPlayState: isPlaying ? 'running' : 'paused',
                }}
              />
            ) : (
              <Box sx={{ width: '100%', height: '100%', display: 'grid', placeItems: 'center', bgcolor: 'rgba(155,107,255,0.2)' }}>
                <GraphicEqIcon sx={{ color: 'rgba(255,255,255,0.75)' }} />
              </Box>
            )}

            {/* Fixed visualizer overlay (pixel gap & padding!) */}
            {isPlaying && (
              <Box
                sx={{
                  position: 'absolute',
                  inset: 0,
                  display: 'flex',
                  alignItems: 'flex-end',
                  justifyContent: 'center',
                  gap: '3px',
                  pb: '8px',
                  bgcolor: 'rgba(5,6,15,0.3)',
                }}
              >
                {VISUALIZER_BARS.map((bar, i) => (
                  <Box
                    key={i}
                    sx={{
                      width: 2.5,
                      height: '38%',
                      borderRadius: 2,
                      background: 'linear-gradient(to top, rgba(255,255,255,0.45), #ffffff)',
                      transformOrigin: 'bottom',
                      animation: `${musicBarVisualizer} ${bar.duration}s ease-in-out ${bar.delay}s infinite`,
                    }}
                  />
                ))}
              </Box>
            )}
          </Box>

          <Box sx={{ minWidth: 0, flex: 1 }}>
            <Typography
              variant="body2"
              noWrap
              sx={{ fontWeight: 700, color: 'rgba(255,255,255,0.96)', fontSize: { xs: 13, sm: 14 } }}
            >
              {currentTrack.title}
            </Typography>
            <Stack direction="row" spacing={0.75} alignItems="center" sx={{ minWidth: 0 }}>
              <Typography variant="caption" noWrap sx={{ color: 'rgba(255,255,255,0.62)' }}>
                {currentTrack.artist}
              </Typography>
              {currentTrack.source === 'local' && (
                <WifiOffIcon sx={{ fontSize: 12, color: '#4dd8c8', flexShrink: 0 }} />
              )}
              {isLive && (
                <Typography
                  variant="caption"
                  sx={{ color: '#ff5f6d', fontWeight: 800, fontSize: 10, letterSpacing: '0.06em', flexShrink: 0 }}
                >
                  LIVE
                </Typography>
              )}
            </Stack>
          </Box>
        </Stack>

        {/* Center: Mobile compact controls OR Desktop full transport + scrubber */}
        {/* Mobile right controls */}
        <Stack
          direction="row"
          alignItems="center"
          spacing={0.25}
          sx={{ display: { xs: 'flex', md: 'none' } }}
        >
          <IconButton onClick={playPrev} size="small" aria-label="Previous track">
            <SkipPreviousIcon sx={{ color: 'rgba(255,255,255,0.9)' }} />
          </IconButton>
          <IconButton
            onClick={togglePlay}
            aria-label={isPlaying ? 'Pause' : 'Play'}
            sx={{
              color: '#fff',
              background: 'linear-gradient(135deg, #9b6bff 0%, #6b9bff 100%)',
              boxShadow: '0 4px 16px rgba(155,107,255,0.45)',
              width: 40,
              height: 40,
              mx: 0.25,
            }}
          >
            {isBuffering ? (
              <CircularProgress size={18} color="inherit" />
            ) : isPlaying ? (
              <PauseIcon />
            ) : (
              <PlayArrowIcon />
            )}
          </IconButton>
          <IconButton onClick={playNext} size="small" aria-label="Next track">
            <SkipNextIcon sx={{ color: 'rgba(255,255,255,0.9)' }} />
          </IconButton>
          <IconButton onClick={onOpenQueue} size="small" aria-label="Open queue">
            <QueueMusicIcon sx={{ color: 'rgba(255,255,255,0.8)', fontSize: 20 }} />
          </IconButton>
        </Stack>

        {/* Desktop Center Transport */}
        <Stack alignItems="center" spacing={0.25} sx={{ display: { xs: 'none', md: 'flex' }, width: '100%' }}>
          <Stack direction="row" alignItems="center" spacing={0.75} justifyContent="center">
            <Tooltip title={shuffle ? 'Shuffle on' : 'Shuffle off'}>
              <IconButton
                onClick={toggleShuffle}
                size="small"
                sx={{ color: shuffle ? '#b78dff' : 'rgba(255,255,255,0.52)' }}
              >
                <ShuffleIcon fontSize="small" />
              </IconButton>
            </Tooltip>
            <Tooltip title="Previous (P)">
              <IconButton onClick={playPrev} size="small">
                <SkipPreviousIcon sx={{ color: 'rgba(255,255,255,0.88)' }} />
              </IconButton>
            </Tooltip>
            <Tooltip title="Back 10s (←)">
              <IconButton onClick={() => seekBy(-10)} size="small">
                <Replay10Icon fontSize="small" sx={{ color: 'rgba(255,255,255,0.82)' }} />
              </IconButton>
            </Tooltip>
            <IconButton
              onClick={togglePlay}
              aria-label={isPlaying ? 'Pause' : 'Play'}
              sx={{
                color: '#fff',
                background: 'linear-gradient(135deg, #9b6bff 0%, #6b9bff 100%)',
                boxShadow: isPlaying
                  ? '0 0 22px rgba(155,107,255,0.65)'
                  : '0 4px 16px rgba(155,107,255,0.38)',
                '&:hover': { background: 'linear-gradient(135deg, #a87cff 0%, #7aa8ff 100%)' },
                width: 44,
                height: 44,
                mx: 0.5,
              }}
            >
              {isBuffering ? (
                <CircularProgress size={20} color="inherit" />
              ) : isPlaying ? (
                <PauseIcon />
              ) : (
                <PlayArrowIcon />
              )}
            </IconButton>
            <Tooltip title="Forward 10s (→)">
              <IconButton onClick={() => seekBy(10)} size="small">
                <Forward10Icon fontSize="small" sx={{ color: 'rgba(255,255,255,0.82)' }} />
              </IconButton>
            </Tooltip>
            <Tooltip title="Next (N)">
              <IconButton onClick={playNext} size="small">
                <SkipNextIcon sx={{ color: 'rgba(255,255,255,0.88)' }} />
              </IconButton>
            </Tooltip>
            <Tooltip title={repeat === 'off' ? 'Repeat off' : repeat === 'one' ? 'Repeat one' : 'Repeat all'}>
              <IconButton
                onClick={cycleRepeat}
                size="small"
                sx={{ color: repeat !== 'off' ? '#b78dff' : 'rgba(255,255,255,0.52)' }}
              >
                {repeat === 'one' ? <RepeatOneIcon fontSize="small" /> : <RepeatIcon fontSize="small" />}
              </IconButton>
            </Tooltip>
          </Stack>

          <Stack direction="row" alignItems="center" spacing={1.25} width="100%" maxWidth={580}>
            <Typography
              variant="caption"
              sx={{
                color: 'rgba(255,255,255,0.7)',
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: 11,
                minWidth: 36,
                textAlign: 'right',
              }}
            >
              {formatTime(currentTime)}
            </Typography>
            <Slider
              size="small"
              aria-label="Track progress"
              min={0}
              max={maxDuration}
              step={0.1}
              value={safeCurrent}
              onChange={(_e, v) => seekTo(v)}
              sx={{ py: '8px' }}
            />
            <Typography
              variant="caption"
              sx={{
                color: isLive ? '#ff5f6d' : 'rgba(255,255,255,0.7)',
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: 11,
                minWidth: 36,
                fontWeight: isLive ? 700 : 400,
              }}
            >
              {isLive ? 'LIVE' : formatTime(duration)}
            </Typography>
          </Stack>
        </Stack>

        {/* Desktop Right: Independent Music Volume, Ambience Volume, Queue */}
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="flex-end"
          spacing={1.25}
          sx={{ display: { xs: 'none', md: 'flex' } }}
        >
          <Stack
            direction="row"
            alignItems="center"
            spacing={0.5}
            onMouseEnter={() => setHoverMusicVol(true)}
            onMouseLeave={() => setHoverMusicVol(false)}
          >
            <Tooltip title={muted ? 'Unmute (M)' : 'Mute (M)'}>
              <IconButton size="small" onClick={toggleMute} aria-label="Toggle music mute">
                {muted || volume === 0 ? (
                  <VolumeOffIcon fontSize="small" sx={{ color: 'rgba(255,255,255,0.65)' }} />
                ) : (
                  <VolumeUpIcon fontSize="small" sx={{ color: 'rgba(255,255,255,0.88)' }} />
                )}
              </IconButton>
            </Tooltip>
            <Slider
              size="small"
              aria-label="Music volume"
              min={0}
              max={1}
              step={0.01}
              value={muted ? 0 : volume}
              onChange={(_e, v) => setVolume(v)}
              sx={{ width: hoverMusicVol ? 92 : 64, transition: 'width 0.2s ease' }}
            />
          </Stack>

          <Stack
            direction="row"
            alignItems="center"
            spacing={0.5}
            onMouseEnter={() => setHoverAmbVol(true)}
            onMouseLeave={() => setHoverAmbVol(false)}
          >
            <Tooltip
              title={`Ambience: ${ambient.current === 'off' ? 'off' : MODE_LABELS[ambient.current] || ambient.current}`}
            >
              <IconButton
                size="small"
                onClick={() => ambient.setVolume(ambient.volume === 0 ? 0.5 : 0)}
                aria-label="Toggle ambience mute"
              >
                {ambient.volume === 0 ? (
                  <VolumeOffIcon fontSize="small" sx={{ color: 'rgba(77,216,200,0.45)' }} />
                ) : (
                  <GraphicEqIcon fontSize="small" sx={{ color: ambient.mode !== 'off' ? '#4dd8c8' : 'rgba(255,255,255,0.58)' }} />
                )}
              </IconButton>
            </Tooltip>
            <Slider
              size="small"
              aria-label="Ambience volume"
              min={0}
              max={1}
              step={0.01}
              value={ambient.volume}
              onChange={(_e, v) => ambient.setVolume(v)}
              sx={{
                width: hoverAmbVol ? 80 : 52,
                transition: 'width 0.2s ease',
                color: '#4dd8c8',
                '& .MuiSlider-track': { background: 'linear-gradient(90deg, #2bb2a5, #4dd8c8)' },
                '& .MuiSlider-thumb': { boxShadow: '0 0 10px rgba(77,216,200,0.75)' },
              }}
            />
          </Stack>

          <Tooltip title="Queue (Q)">
            <IconButton size="small" onClick={onOpenQueue} aria-label="Open queue">
              <QueueMusicIcon fontSize="small" sx={{ color: 'rgba(255,255,255,0.82)' }} />
            </IconButton>
          </Tooltip>
        </Stack>
      </Box>

      {/* Mobile utility sub-row: timestamp + shuffle/seek/repeat/mute (keeps controls accessible!) */}
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        sx={{
          display: { xs: 'flex', md: 'none' },
          px: 1.5,
          pb: 0.75,
        }}
      >
        <Typography
          variant="caption"
          sx={{ color: 'rgba(255,255,255,0.58)', fontFamily: "'JetBrains Mono', monospace", fontSize: 10.5 }}
        >
          {formatTime(currentTime)}
        </Typography>

        <Stack direction="row" spacing={0.5} alignItems="center">
          <IconButton
            size="small"
            onClick={toggleShuffle}
            aria-label="Toggle shuffle"
            sx={{ p: 0.6, color: shuffle ? '#b78dff' : 'rgba(255,255,255,0.5)' }}
          >
            <ShuffleIcon sx={{ fontSize: 18 }} />
          </IconButton>
          <IconButton
            size="small"
            onClick={() => seekBy(-10)}
            aria-label="Rewind 10 seconds"
            sx={{ p: 0.6, color: 'rgba(255,255,255,0.72)' }}
          >
            <Replay10Icon sx={{ fontSize: 18 }} />
          </IconButton>
          <IconButton
            size="small"
            onClick={() => seekBy(10)}
            aria-label="Forward 10 seconds"
            sx={{ p: 0.6, color: 'rgba(255,255,255,0.72)' }}
          >
            <Forward10Icon sx={{ fontSize: 18 }} />
          </IconButton>
          <IconButton
            size="small"
            onClick={cycleRepeat}
            aria-label="Cycle repeat"
            sx={{ p: 0.6, color: repeat !== 'off' ? '#b78dff' : 'rgba(255,255,255,0.5)' }}
          >
            {repeat === 'one' ? <RepeatOneIcon sx={{ fontSize: 18 }} /> : <RepeatIcon sx={{ fontSize: 18 }} />}
          </IconButton>
          <IconButton
            size="small"
            onClick={toggleMute}
            aria-label="Toggle mute"
            sx={{ p: 0.6, color: muted || volume === 0 ? 'rgba(255,120,120,0.85)' : 'rgba(255,255,255,0.72)' }}
          >
            {muted || volume === 0 ? <VolumeOffIcon sx={{ fontSize: 18 }} /> : <VolumeUpIcon sx={{ fontSize: 18 }} />}
          </IconButton>
        </Stack>

        <Typography
          variant="caption"
          sx={{
            color: isLive ? '#ff5f6d' : 'rgba(255,255,255,0.58)',
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: 10.5,
            fontWeight: isLive ? 700 : 400,
          }}
        >
          {isLive ? 'LIVE' : formatTime(duration)}
        </Typography>
      </Stack>
    </Box>
  );
}
