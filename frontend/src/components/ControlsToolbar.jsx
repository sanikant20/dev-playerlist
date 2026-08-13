import { useState } from 'react';
import { Box, Button, Chip, Divider, ListItemIcon, Menu, MenuItem, Typography } from '@mui/material';
import TuneIcon from '@mui/icons-material/Tune';
import GraphicEqIcon from '@mui/icons-material/GraphicEq';
import MusicOffIcon from '@mui/icons-material/MusicOff';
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

export default function ControlsToolbar({ ambient, playlists, activePlaylistId, onSelectPlaylist }) {
  const [anchorEl, setAnchorEl] = useState(null);
  const { mode, toggle, current } = ambient;

  const openMenu = (event) => setAnchorEl(event.currentTarget);
  const closeMenu = () => setAnchorEl(null);

  const handlePick = (id) => {
    closeMenu();
    toggle(id);
  };

  return (
    <Box
      sx={{
        position: 'absolute',
        top: 92,
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 3,
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        maxWidth: '90%',
        flexWrap: 'wrap',
        justifyContent: 'center',
      }}
    >
      <PlaylistSelector
        playlists={playlists}
        activePlaylistId={activePlaylistId}
        onSelect={onSelectPlaylist}
      />
      {quickModes.map((o) => (
        <Chip
          key={o.id}
          label={o.label}
          onClick={() => toggle(o.id)}
          color={mode === o.id ? 'primary' : 'default'}
          variant={mode === o.id ? 'filled' : 'outlined'}
          sx={{
            color: mode === o.id ? '#fff' : 'rgba(255,255,255,0.9)',
            bgcolor: mode === o.id ? undefined : 'rgba(255,255,255,0.06)',
            backdropFilter: 'blur(12px)',
            borderColor: 'rgba(255,255,255,0.25)',
            fontWeight: 600,
          }}
        />
      ))}

      <Button
        size="small"
        endIcon={<TuneIcon />}
        onClick={openMenu}
        sx={{
          color: 'rgba(255,255,255,0.9)',
          bgcolor: 'rgba(255,255,255,0.06)',
          backdropFilter: 'blur(12px)',
          border: '1px solid rgba(255,255,255,0.2)',
          textTransform: 'none',
        }}
      >
        More
      </Button>

      {mode !== 'off' && (
        <Chip
          icon={<GraphicEqIcon />}
          label={current === 'off' ? 'Starting…' : MODE_LABELS[current] || current}
          size="small"
          sx={{ color: 'rgba(255,255,255,0.85)', bgcolor: 'rgba(255,255,255,0.08)', backdropFilter: 'blur(12px)' }}
        />
      )}

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={closeMenu}
        PaperProps={{
          sx: {
            bgcolor: '#12121f',
            border: '1px solid rgba(255,255,255,0.12)',
            backdropFilter: 'blur(20px)',
            minWidth: 260,
          },
        }}
      >
        {AMBIENT_OPTIONS.map((o, i) => [
          <MenuItem key={o.id} onClick={() => handlePick(o.id)} selected={mode === o.id}>
            <ListItemIcon>
              <GraphicEqIcon fontSize="small" sx={{ color: mode === o.id ? 'primary.main' : 'rgba(255,255,255,0.5)' }} />
            </ListItemIcon>
            <Box>
              <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.95)' }}>
                {o.label}
              </Typography>
              <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.45)' }}>
                {o.description}
              </Typography>
            </Box>
          </MenuItem>,
          ...(i === 1 ? [<Divider key={`divider-${o.id}`} sx={{ my: 1, borderColor: 'rgba(255,255,255,0.1)' }} />] : []),
        ])}
        <Divider sx={{ my: 1, borderColor: 'rgba(255,255,255,0.1)' }} />
        <MenuItem onClick={() => handlePick('off')}>
          <ListItemIcon>
            <MusicOffIcon fontSize="small" sx={{ color: 'rgba(255,255,255,0.5)' }} />
          </ListItemIcon>
          <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.9)' }}>
            Ambience off
          </Typography>
        </MenuItem>
      </Menu>
    </Box>
  );
}
