import { useState } from 'react';
import { Box, Button, Chip, Divider, ListItemIcon, Menu, MenuItem, Slider, Stack, Typography } from '@mui/material';
import TuneIcon from '@mui/icons-material/Tune';
import GraphicEqIcon from '@mui/icons-material/GraphicEq';
import MusicOffIcon from '@mui/icons-material/MusicOff';
import SearchIcon from '@mui/icons-material/Search';
import QueueMusicIcon from '@mui/icons-material/QueueMusic';
import PlaylistSelector from './PlaylistSelector';
import { MODE_LABELS } from '../audio/ambientEngine';

const AMBIENT_OPTIONS = [
  { id: 'auto', label: 'Auto', description: 'Automatically cycles ambience' },
  { id: 'rain', label: 'Rain', description: 'Steady rain on the window' },
  { id: 'engine', label: 'Engine Hum', description: 'Low engine rumble' },
  { id: 'wind', label: 'Wind', description: 'Air rushing past' },
  { id: 'birds', label: 'Birds', description: 'Morning birdsong' },
  { id: 'cafe', label: 'Café', description: 'Soft café murmur' },
  { id: 'calm', label: 'Calm Drone', description: 'Gentle ambient drone' },
];

const quickModes = AMBIENT_OPTIONS.filter((o) => o.id === 'auto' || o.id === 'rain');

export default function ControlsToolbar({
  ambient,
  playlists,
  activePlaylistId,
  onSelectPlaylist,
  onOpenSearch,
  onOpenQueue,
  queueCount = 0,
}) {
  const [anchorEl, setAnchorEl] = useState(null);
  const { mode, toggle, current, volume, setVolume } = ambient;

  const openMenu = (event) => setAnchorEl(event.currentTarget);
  const closeMenu = () => setAnchorEl(null);

  const handlePick = (id) => {
    closeMenu();
    toggle(id);
  };

  return (
    <Box
      sx={{
        flexShrink: 0,
        position: 'relative',
        zIndex: 3,
        width: '100%',
        px: { xs: 1.5, sm: 2.5, md: 3.5 },
        py: 0.75,
        display: 'flex',
        justifyContent: 'center',
      }}
    >
      <Box
        sx={{
          width: '100%',
          maxWidth: 1200,
          display: 'flex',
          alignItems: 'center',
          gap: { xs: 0.75, sm: 1 },
          overflowX: 'auto',
          pb: 0.25,
          pr: { xs: 2.5, md: 0 },
          WebkitMaskImage: { xs: 'linear-gradient(to right, #000 88%, transparent 100%)', md: 'none' },
          maskImage: { xs: 'linear-gradient(to right, #000 88%, transparent 100%)', md: 'none' },
          scrollbarWidth: 'none',
          '&::-webkit-scrollbar': { display: 'none' },
        }}
      >
        <PlaylistSelector
          playlists={playlists}
          activePlaylistId={activePlaylistId}
          onSelect={onSelectPlaylist}
        />

        <Button
          size="small"
          startIcon={<SearchIcon />}
          onClick={onOpenSearch}
          sx={{
            color: '#fff',
            bgcolor: 'rgba(155,107,255,0.24)',
            backdropFilter: 'blur(12px)',
            border: '1px solid rgba(155,107,255,0.5)',
            borderRadius: 999,
            px: 1.75,
            height: 32,
            flexShrink: 0,
            '&:hover': { bgcolor: 'rgba(155,107,255,0.36)' },
          }}
        >
          Search
        </Button>

        <Button
          size="small"
          startIcon={<QueueMusicIcon />}
          onClick={onOpenQueue}
          sx={{
            color: 'rgba(255,255,255,0.9)',
            bgcolor: 'rgba(255,255,255,0.06)',
            backdropFilter: 'blur(12px)',
            border: '1px solid rgba(255,255,255,0.16)',
            borderRadius: 999,
            px: 1.5,
            height: 32,
            flexShrink: 0,
          }}
        >
          Queue{queueCount > 0 ? ` (${queueCount})` : ''}
        </Button>

        <Divider
          orientation="vertical"
          flexItem
          sx={{ my: 0.5, mx: 0.25, borderColor: 'rgba(255,255,255,0.12)', display: { xs: 'none', sm: 'block' } }}
        />

        {quickModes.map((o) => {
          const active = mode === o.id;
          return (
            <Chip
              key={o.id}
              label={o.label}
              onClick={() => toggle(o.id)}
              color={active ? 'primary' : 'default'}
              variant={active ? 'filled' : 'outlined'}
              size="small"
              sx={{
                height: 32,
                color: active ? '#fff' : 'rgba(255,255,255,0.88)',
                bgcolor: active ? 'rgba(77,216,200,0.28)' : 'rgba(255,255,255,0.05)',
                backdropFilter: 'blur(12px)',
                borderColor: active ? 'rgba(77,216,200,0.7)' : 'rgba(255,255,255,0.16)',
                fontWeight: 600,
                flexShrink: 0,
                '&:hover': { bgcolor: active ? 'rgba(77,216,200,0.38)' : 'rgba(255,255,255,0.12)' },
              }}
            />
          );
        })}

        <Button
          size="small"
          endIcon={<TuneIcon sx={{ fontSize: 16 }} />}
          onClick={openMenu}
          sx={{
            color: 'rgba(255,255,255,0.9)',
            bgcolor: 'rgba(255,255,255,0.05)',
            backdropFilter: 'blur(12px)',
            border: '1px solid rgba(255,255,255,0.16)',
            borderRadius: 999,
            px: 1.5,
            height: 32,
            flexShrink: 0,
          }}
        >
          Ambience
        </Button>

        {mode !== 'off' && (
          <Chip
            icon={<GraphicEqIcon sx={{ fontSize: '15px !important', color: '#4dd8c8 !important' }} />}
            label={current === 'off' ? 'Starting…' : MODE_LABELS[current] || current}
            size="small"
            sx={{
              height: 28,
              color: '#7fe8db',
              bgcolor: 'rgba(77,216,200,0.12)',
              border: '1px solid rgba(77,216,200,0.32)',
              backdropFilter: 'blur(12px)',
              flexShrink: 0,
              fontWeight: 600,
              fontSize: 11,
            }}
          />
        )}
      </Box>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={closeMenu}
        PaperProps={{
          sx: {
            minWidth: 270,
            maxWidth: '92vw',
            mt: 0.75,
          },
        }}
      >
        <Box sx={{ px: 2, py: 1 }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.65)', fontWeight: 700 }}>
              Ambience Volume
            </Typography>
            <Typography variant="caption" sx={{ color: '#4dd8c8', fontFamily: "'JetBrains Mono', monospace" }}>
              {Math.round(volume * 100)}%
            </Typography>
          </Stack>
          <Slider
            size="small"
            min={0}
            max={1}
            step={0.01}
            value={volume}
            onChange={(_e, v) => setVolume(v)}
            sx={{
              color: '#4dd8c8',
              '& .MuiSlider-track': { background: 'linear-gradient(90deg, #2bb2a5, #4dd8c8)' },
              '& .MuiSlider-thumb': { boxShadow: '0 0 10px rgba(77,216,200,0.8)' },
            }}
          />
        </Box>
        <Divider sx={{ my: 0.5, borderColor: 'rgba(255,255,255,0.1)' }} />

        {AMBIENT_OPTIONS.map((o, i) => [
          <MenuItem key={o.id} onClick={() => handlePick(o.id)} selected={mode === o.id}>
            <ListItemIcon>
              <GraphicEqIcon
                fontSize="small"
                sx={{ color: mode === o.id ? '#4dd8c8' : 'rgba(255,255,255,0.45)' }}
              />
            </ListItemIcon>
            <Box>
              <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.95)', fontWeight: mode === o.id ? 700 : 500 }}>
                {o.label}
              </Typography>
              <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.45)' }}>
                {o.description}
              </Typography>
            </Box>
          </MenuItem>,
          ...(i === 1 ? [<Divider key={`divider-${o.id}`} sx={{ my: 0.5, borderColor: 'rgba(255,255,255,0.08)' }} />] : []),
        ])}
        <Divider sx={{ my: 0.5, borderColor: 'rgba(255,255,255,0.1)' }} />
        <MenuItem onClick={() => handlePick('off')}>
          <ListItemIcon>
            <MusicOffIcon fontSize="small" sx={{ color: 'rgba(255,255,255,0.5)' }} />
          </ListItemIcon>
          <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.9)' }}>
            Turn ambience off
          </Typography>
        </MenuItem>
      </Menu>
    </Box>
  );
}
