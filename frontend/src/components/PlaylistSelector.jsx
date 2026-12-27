import { useState } from 'react';
import { Box, Button, Divider, ListItemIcon, Menu, MenuItem, Typography } from '@mui/material';
import QueueMusicIcon from '@mui/icons-material/QueueMusic';
import PlaylistPlayIcon from '@mui/icons-material/PlaylistPlay';

export default function PlaylistSelector({ playlists, activePlaylistId, onSelect }) {
  const [anchorEl, setAnchorEl] = useState(null);

  const openMenu = (event) => setAnchorEl(event.currentTarget);
  const closeMenu = () => setAnchorEl(null);

  const activePlaylist = playlists.find((p) => p.id === activePlaylistId);
  const activeLabel = activePlaylistId === 'all' ? 'All playlists' : activePlaylist?.title || 'Playlist';

  const handlePick = (id) => {
    closeMenu();
    onSelect(id);
  };

  return (
    <>
      <Button
        size="small"
        startIcon={<PlaylistPlayIcon />}
        onClick={openMenu}
        sx={{
          color: 'rgba(255,255,255,0.92)',
          bgcolor: 'rgba(255,255,255,0.06)',
          backdropFilter: 'blur(12px)',
          border: '1px solid rgba(255,255,255,0.16)',
          borderRadius: 999,
          px: 1.5,
          height: 32,
          textTransform: 'none',
          maxWidth: { xs: 148, sm: 210 },
          flexShrink: 0,
        }}
      >
        <Box component="span" sx={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {activeLabel}
        </Box>
      </Button>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={closeMenu}
        PaperProps={{
          sx: {
            bgcolor: '#12121f',
            border: '1px solid rgba(255,255,255,0.12)',
            backdropFilter: 'blur(20px)',
            minWidth: 300,
            maxWidth: 420,
            maxHeight: 420,
          },
        }}
      >
        <MenuItem onClick={() => handlePick('all')} selected={activePlaylistId === 'all'}>
          <ListItemIcon>
            <QueueMusicIcon fontSize="small" sx={{ color: activePlaylistId === 'all' ? 'primary.main' : 'rgba(255,255,255,0.5)' }} />
          </ListItemIcon>
          <Box>
            <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.95)' }}>
              All playlists
            </Typography>
            <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.45)' }}>
              {playlists.reduce((sum, p) => sum + (p.tracks?.length || 0), 0)} tracks combined
            </Typography>
          </Box>
        </MenuItem>

        <Divider sx={{ my: 1, borderColor: 'rgba(255,255,255,0.1)' }} />

        {playlists.map((p) => (
          <MenuItem key={p.id} onClick={() => handlePick(p.id)} selected={activePlaylistId === p.id}>
            <ListItemIcon>
              <PlaylistPlayIcon fontSize="small" sx={{ color: activePlaylistId === p.id ? 'primary.main' : 'rgba(255,255,255,0.5)' }} />
            </ListItemIcon>
            <Box minWidth={0}>
              <Typography variant="body2" noWrap sx={{ color: 'rgba(255,255,255,0.95)' }}>
                {p.title || p.id}
              </Typography>
              <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.45)' }}>
                {p.tracks?.length || p.count || 0} tracks
              </Typography>
            </Box>
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}
