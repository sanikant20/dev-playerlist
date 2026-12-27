import { Box, Button, Drawer, IconButton, Stack, Tooltip, Typography } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import ShuffleIcon from '@mui/icons-material/Shuffle';
import RepeatIcon from '@mui/icons-material/Repeat';
import RepeatOneIcon from '@mui/icons-material/RepeatOne';
import QueueMusicIcon from '@mui/icons-material/QueueMusic';
import GraphicEqIcon from '@mui/icons-material/GraphicEq';
import WifiOffIcon from '@mui/icons-material/WifiOff';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import { trackKey } from '../hooks/usePlayer';
import { formatCompactCount, formatTime } from '../utils/format';

export default function QueuePanel({ open, onClose, player, onOpenSearch }) {
  const {
    queue,
    currentKey,
    shuffle,
    repeat,
    toggleShuffle,
    cycleRepeat,
    playTrack,
    removeFromQueue,
    moveInQueue,
    clearAdded,
  } = player;
  const hasPinned = queue.some((t) => t.pinned);

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      PaperProps={{
        role: 'dialog',
        'aria-modal': 'true',
        'aria-label': 'Playback queue',
        sx: {
          width: { xs: '100%', sm: 430 },
          maxWidth: '100vw',
        },
      }}
      slotProps={{
        backdrop: {
          sx: { bgcolor: 'rgba(3, 4, 10, 0.58)', backdropFilter: 'blur(4px)' },
        },
      }}
    >
      <Stack sx={{ height: '100%' }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ px: 2.25, pt: 2, pb: 1 }}>
          <Stack direction="row" alignItems="center" spacing={1}>
            <QueueMusicIcon sx={{ color: '#9b6bff' }} />
            <Typography variant="h6" sx={{ fontWeight: 800, color: '#fff' }}>
              Queue
            </Typography>
          </Stack>
          <IconButton onClick={onClose} size="small" aria-label="Close queue drawer" sx={{ color: 'rgba(255,255,255,0.8)' }}>
            <CloseIcon />
          </IconButton>
        </Stack>

        <Stack direction="row" alignItems="center" justifyContent="space-between" flexWrap="wrap" gap={1} sx={{ px: 2.25, py: 1 }}>
          <Stack direction="row" spacing={1}>
            <Button
              size="small"
              variant={shuffle ? 'contained' : 'outlined'}
              startIcon={<ShuffleIcon />}
              onClick={toggleShuffle}
              sx={{ borderRadius: 999 }}
            >
              Shuffle
            </Button>
            <Button
              size="small"
              variant={repeat !== 'off' ? 'contained' : 'outlined'}
              startIcon={repeat === 'one' ? <RepeatOneIcon /> : <RepeatIcon />}
              onClick={cycleRepeat}
              sx={{ borderRadius: 999 }}
            >
              {repeat === 'off' ? 'Repeat off' : repeat === 'one' ? 'Repeat one' : 'Repeat all'}
            </Button>
          </Stack>
          {hasPinned && (
            <Button size="small" onClick={clearAdded} sx={{ color: 'rgba(255,255,255,0.65)' }}>
              Clear added
            </Button>
          )}
        </Stack>

        <Typography variant="caption" sx={{ px: 2.25, pb: 1.25, color: 'rgba(255,255,255,0.5)' }}>
          {queue.length} track{queue.length === 1 ? '' : 's'} · starts on a random song each session
        </Typography>

        <Stack spacing={0.6} sx={{ px: 1.5, pb: 2, overflowY: 'auto', flex: 1 }}>
          {queue.length === 0 && (
            <Stack alignItems="center" justifyContent="center" spacing={1.5} sx={{ py: 6, px: 2, textAlign: 'center' }}>
              <QueueMusicIcon sx={{ fontSize: 44, color: 'rgba(255,255,255,0.28)' }} />
              <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.68)' }}>
                Your queue is empty.
              </Typography>
              {onOpenSearch && (
                <Button
                  size="small"
                  variant="contained"
                  onClick={() => {
                    onClose();
                    onOpenSearch();
                  }}
                  sx={{ borderRadius: 999 }}
                >
                  Discover music
                </Button>
              )}
            </Stack>
          )}

          {queue.map((track, index) => {
            const key = trackKey(track);
            const active = key === currentKey;
            return (
              <Stack
                key={key}
                direction="row"
                alignItems="center"
                spacing={1}
                sx={{
                  px: 1,
                  py: 0.75,
                  borderRadius: 2,
                  bgcolor: active ? 'rgba(155,107,255,0.18)' : 'rgba(255,255,255,0.03)',
                  border: active ? '1px solid rgba(155,107,255,0.4)' : '1px solid transparent',
                  transition: 'background-color 0.2s ease',
                  '&:hover': { bgcolor: active ? 'rgba(155,107,255,0.24)' : 'rgba(255,255,255,0.08)' },
                }}
              >
                <Box sx={{ width: 22, textAlign: 'center', flexShrink: 0 }}>
                  {active ? (
                    <GraphicEqIcon sx={{ fontSize: 18, color: '#b78dff' }} />
                  ) : (
                    <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.4)', fontFamily: "'JetBrains Mono', monospace" }}>
                      {index + 1}
                    </Typography>
                  )}
                </Box>

                <Box
                  onClick={() => !active && playTrack(track)}
                  sx={{
                    width: 40,
                    height: 40,
                    flexShrink: 0,
                    borderRadius: 1.25,
                    overflow: 'hidden',
                    bgcolor: 'rgba(255,255,255,0.08)',
                    display: 'grid',
                    placeItems: 'center',
                    cursor: active ? 'default' : 'pointer',
                  }}
                >
                  {track.thumbnail ? (
                    <img src={track.thumbnail} alt={track.title} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                  ) : track.source === 'local' ? (
                    <WifiOffIcon sx={{ fontSize: 18, color: '#4dd8c8' }} />
                  ) : (
                    <GraphicEqIcon sx={{ fontSize: 18, color: 'rgba(255,255,255,0.4)' }} />
                  )}
                </Box>

                <Box
                  minWidth={0}
                  sx={{ flex: 1, cursor: active ? 'default' : 'pointer' }}
                  onClick={() => !active && playTrack(track)}
                >
                  <Typography
                    variant="body2"
                    noWrap
                    sx={{ fontWeight: active ? 700 : 500, color: active ? '#fff' : 'rgba(255,255,255,0.88)', fontSize: 13 }}
                  >
                    {track.title}
                  </Typography>
                  <Typography variant="caption" noWrap sx={{ color: 'rgba(255,255,255,0.5)', display: 'block' }}>
                    {track.artist}
                    {track.duration > 0 ? ` · ${formatTime(track.duration)}` : ''}
                    {track.viewCount != null ? ` · ${formatCompactCount(track.viewCount)}` : ''}
                  </Typography>
                </Box>

                <Stack direction="row" spacing={0} alignItems="center" flexShrink={0}>
                  <Stack spacing={0}>
                    <Tooltip title="Move up">
                      <span>
                        <IconButton
                          size="small"
                          disabled={index === 0}
                          onClick={() => moveInQueue(index, index - 1)}
                          sx={{ p: 0.25, color: 'rgba(255,255,255,0.45)' }}
                        >
                          <KeyboardArrowUpIcon sx={{ fontSize: 16 }} />
                        </IconButton>
                      </span>
                    </Tooltip>
                    <Tooltip title="Move down">
                      <span>
                        <IconButton
                          size="small"
                          disabled={index === queue.length - 1}
                          onClick={() => moveInQueue(index, index + 1)}
                          sx={{ p: 0.25, color: 'rgba(255,255,255,0.45)' }}
                        >
                          <KeyboardArrowDownIcon sx={{ fontSize: 16 }} />
                        </IconButton>
                      </span>
                    </Tooltip>
                  </Stack>

                  {!active && (
                    <Tooltip title="Play">
                      <IconButton size="small" onClick={() => playTrack(track)} sx={{ color: 'rgba(255,255,255,0.75)' }}>
                        <PlayArrowIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  )}

                  <Tooltip title="Remove from queue">
                    <IconButton size="small" onClick={() => removeFromQueue(key)} sx={{ color: 'rgba(255,120,120,0.65)' }}>
                      <DeleteOutlineIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </Stack>
              </Stack>
            );
          })}
        </Stack>
      </Stack>
    </Drawer>
  );
}
