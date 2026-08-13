import { useState } from 'react';
import { Box, Chip, IconButton, Slider, Stack, Tooltip, Typography } from '@mui/material';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import PauseIcon from '@mui/icons-material/Pause';
import Replay10Icon from '@mui/icons-material/Replay10';
import Forward10Icon from '@mui/icons-material/Forward10';
import SkipPreviousIcon from '@mui/icons-material/SkipPrevious';
import SkipNextIcon from '@mui/icons-material/SkipNext';
import VolumeUpIcon from '@mui/icons-material/VolumeUp';
import VolumeOffIcon from '@mui/icons-material/VolumeOff';
import GraphicEqIcon from '@mui/icons-material/GraphicEq';
import { formatCompactCount, formatTime } from '../utils/format';
import { MODE_LABELS } from '../audio/ambientEngine';
import { audioPulse, GlassBox, musicBarVisualizer, spin } from '../theme';

const VISUALIZER_BARS = [
  { duration: 0.7, delay: 0 },
  { duration: 1.0, delay: 0.13 },
  { duration: 1.3, delay: 0.26 },
  { duration: 0.9, delay: 0.39 },
  { duration: 1.1, delay: 0.52 },
];

export default function PlayerBar({ player, ambient }) {
  const { currentTrack, isPlaying, currentTime, duration, togglePlay, seekBy, seekTo, playPrev, playNext } = player;
  const [hoverVolume, setHoverVolume] = useState(false);

  if (!currentTrack) return null;

  const isLive = currentTrack.duration === 0;

  return (
    <Box
      sx={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 4,
        bgcolor: 'rgba(10,10,20,0.6)',
        backdropFilter: 'blur(24px)',
        borderTop: '1px solid rgba(255,255,255,0.1)',
        px: { xs: 2, md: 4 },
        py: 1.5,
      }}
    >
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: 'minmax(220px,1fr) minmax(320px,2fr) minmax(180px,1fr)' },
          gap: 2,
          alignItems: 'center',
        }}
      >
        <Stack direction="row" spacing={1.5} alignItems="center" minWidth={0}>
          <Box sx={{ position: 'relative', width: 56, height: 56, flexShrink: 0 }}>
            {isPlaying && (
              <Box
                sx={{
                  position: 'absolute',
                  inset: -12,
                  borderRadius: '50%',
                  background: 'radial-gradient(circle, rgba(155,107,255,0.55), transparent 70%)',
                  animation: `${audioPulse} 2.2s ease-in-out infinite`,
                  pointerEvents: 'none',
                }}
              />
            )}
          <GlassBox
            sx={{
              position: 'relative',
              zIndex: 1,
              width: 56,
              height: 56,
              borderRadius: '50%',
              overflow: 'hidden',
              border: '1px solid rgba(255,255,255,0.18)',
              boxShadow: isPlaying
                ? '0 0 18px rgba(155,107,255,0.65), 0 0 44px rgba(155,107,255,0.25)'
                : '0 0 0 rgba(0,0,0,0)',
              transition: 'box-shadow 0.7s ease',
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
                  animation: isPlaying ? `${spin} 9s linear infinite` : 'none',
                }}
              />
            ) : (
              <Box sx={{ width: '100%', height: '100%', display: 'grid', placeItems: 'center' }}>
                <GraphicEqIcon sx={{ color: 'rgba(255,255,255,0.4)' }} />
              </Box>
            )}
            {isPlaying && (
              <Box
                sx={{
                  position: 'absolute',
                  inset: 0,
                  display: 'flex',
                  alignItems: 'flex-end',
                  justifyContent: 'center',
                  gap: 3,
                  pb: 7,
                  bgcolor: 'rgba(5,6,15,0.25)',
                }}
              >
                {VISUALIZER_BARS.map((bar, i) => (
                  <Box
                    key={i}
                    sx={{
                      width: 3,
                      height: '30%',
                      borderRadius: 2,
                      background: 'linear-gradient(to top, rgba(255,255,255,0.35), #ffffff)',
                      transformOrigin: 'bottom',
                      animation: `${musicBarVisualizer} ${bar.duration}s ease-in-out infinite`,
                      animationDelay: `${bar.delay}s`,
                    }}
                  />
                ))}
              </Box>
            )}
            {isLive && (
              <Box
                sx={{
                  position: 'absolute',
                  top: 4,
                  left: 4,
                  px: 0.6,
                  borderRadius: 1,
                  bgcolor: '#ff3b4e',
                  color: '#fff',
                  fontSize: 9,
                  fontWeight: 800,
                  letterSpacing: 1,
                }}
              >
                LIVE
              </Box>
            )}
          </GlassBox>
          </Box>
          <Box minWidth={0}>
            <Typography variant="body2" noWrap sx={{ fontWeight: 700, color: 'rgba(255,255,255,0.95)' }}>
              {currentTrack.title}
            </Typography>
            <Typography variant="caption" noWrap sx={{ color: 'rgba(255,255,255,0.6)' }}>
              {currentTrack.artist}
            </Typography>
            {currentTrack.playlistTitle && (
              <Typography variant="caption" noWrap sx={{ color: 'rgba(255,255,255,0.4)', display: 'block' }}>
                {currentTrack.playlistTitle}
              </Typography>
            )}
            {currentTrack.viewCount != null && (
              <Typography variant="caption" noWrap sx={{ color: 'rgba(255,255,255,0.4)', display: 'block' }}>
                {formatCompactCount(currentTrack.viewCount)} views
              </Typography>
            )}
          </Box>
        </Stack>

        <Stack alignItems="center" spacing={0.5}>
          <Stack direction="row" alignItems="center" spacing={{ xs: 0.5, md: 1 }}>
            <Tooltip title="Previous">
              <IconButton onClick={playPrev} size="small">
                <SkipPreviousIcon sx={{ color: 'rgba(255,255,255,0.85)' }} />
              </IconButton>
            </Tooltip>
            <Tooltip title="-10s">
              <IconButton onClick={() => seekBy(-10)} size="small">
                <Replay10Icon sx={{ color: 'rgba(255,255,255,0.85)' }} />
              </IconButton>
            </Tooltip>
            <IconButton
              onClick={togglePlay}
              sx={{
                color: '#fff',
                bgcolor: 'rgba(255,255,255,0.12)',
                '&:hover': { bgcolor: 'rgba(255,255,255,0.2)' },
                width: 48,
                height: 48,
              }}
            >
              {isPlaying ? <PauseIcon /> : <PlayArrowIcon />}
            </IconButton>
            <Tooltip title="+10s">
              <IconButton onClick={() => seekBy(10)} size="small">
                <Forward10Icon sx={{ color: 'rgba(255,255,255,0.85)' }} />
              </IconButton>
            </Tooltip>
            <Tooltip title="Next">
              <IconButton onClick={playNext} size="small">
                <SkipNextIcon sx={{ color: 'rgba(255,255,255,0.85)' }} />
              </IconButton>
            </Tooltip>
          </Stack>
          <Stack direction="row" alignItems="center" spacing={1.5} width="100%" maxWidth={480}>
            <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.7)', fontVariantNumeric: 'tabular-nums' }}>
              {formatTime(currentTime)}
            </Typography>
            <Slider
              size="small"
              min={0}
              max={Math.max(duration, 0.01)}
              step={0.1}
              value={Math.min(currentTime, duration || 0)}
              onChange={(_e, v) => seekTo(v)}
              sx={{ color: '#9b6bff' }}
            />
            <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.7)', fontVariantNumeric: 'tabular-nums' }}>
              {isLive ? 'LIVE' : formatTime(duration)}
            </Typography>
          </Stack>
        </Stack>

        <Stack direction="row" alignItems="center" justifyContent="flex-end" spacing={2}>
          <Stack
            direction="row"
            alignItems="center"
            spacing={1}
            onMouseEnter={() => setHoverVolume(true)}
            onMouseLeave={() => setHoverVolume(false)}
          >
            <IconButton size="small" onClick={() => ambient.setVolume(ambient.volume === 0 ? 0.5 : 0)}>
              {ambient.volume === 0 ? (
                <VolumeOffIcon sx={{ color: 'rgba(255,255,255,0.8)' }} />
              ) : (
                <VolumeUpIcon sx={{ color: 'rgba(255,255,255,0.8)' }} />
              )}
            </IconButton>
            <Slider
              size="small"
              min={0}
              max={1}
              step={0.01}
              value={ambient.volume}
              onChange={(_e, v) => ambient.setVolume(v)}
              sx={{ width: hoverVolume ? 100 : 60, transition: 'width 0.2s', color: '#9b6bff' }}
            />
          </Stack>
          <Chip
            icon={<GraphicEqIcon />}
            label={ambient.current === 'off' ? 'Ambience off' : MODE_LABELS[ambient.current] || ambient.current}
            size="small"
            sx={{ color: 'rgba(255,255,255,0.85)', bgcolor: 'rgba(255,255,255,0.08)', display: { xs: 'none', sm: 'flex' } }}
          />
        </Stack>
      </Box>
    </Box>
  );
}
