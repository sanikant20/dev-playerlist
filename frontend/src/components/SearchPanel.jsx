import { useEffect, useRef, useState } from 'react';
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  Drawer,
  IconButton,
  InputAdornment,
  Stack,
  Tab,
  Tabs,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import SearchIcon from '@mui/icons-material/Search';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import PlaylistAddIcon from '@mui/icons-material/PlaylistAdd';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import GraphicEqIcon from '@mui/icons-material/GraphicEq';
import WifiOffIcon from '@mui/icons-material/WifiOff';
import MusicNoteIcon from '@mui/icons-material/MusicNote';
import ClearIcon from '@mui/icons-material/Clear';
import toast from 'react-hot-toast';
import { useSearch } from '../hooks/useSearch';
import { useCategories } from '../hooks/useDiscover';
import { fetchDiscover } from '../api/client';
import { formatCompactCount, formatTime } from '../utils/format';

function TrackRow({ track, onPlay, onAdd, onDelete, isPlaying }) {
  return (
    <Stack
      direction="row"
      alignItems="center"
      spacing={1.25}
      sx={{
        px: 1,
        py: 0.9,
        borderRadius: 2,
        bgcolor: isPlaying ? 'rgba(155,107,255,0.16)' : 'rgba(255,255,255,0.03)',
        border: isPlaying ? '1px solid rgba(155,107,255,0.35)' : '1px solid transparent',
        transition: 'background-color 0.2s ease',
        '&:hover': { bgcolor: isPlaying ? 'rgba(155,107,255,0.22)' : 'rgba(255,255,255,0.08)' },
      }}
    >
      <Box
        sx={{
          width: 46,
          height: 46,
          flexShrink: 0,
          borderRadius: 1.5,
          overflow: 'hidden',
          bgcolor: 'rgba(255,255,255,0.08)',
          display: 'grid',
          placeItems: 'center',
        }}
      >
        {track.thumbnail ? (
          <img src={track.thumbnail} alt={track.title} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
        ) : (
          <GraphicEqIcon sx={{ color: 'rgba(255,255,255,0.45)' }} />
        )}
      </Box>
      <Box minWidth={0} sx={{ flex: 1 }}>
        <Typography variant="body2" noWrap sx={{ fontWeight: 700, color: 'rgba(255,255,255,0.95)', fontSize: 13 }}>
          {track.title}
        </Typography>
        <Typography variant="caption" noWrap sx={{ color: 'rgba(255,255,255,0.55)', display: 'block' }}>
          {track.artist}
          {track.duration > 0 ? ` · ${formatTime(track.duration)}` : ''}
          {track.viewCount != null ? ` · ${formatCompactCount(track.viewCount)} views` : ''}
        </Typography>
        {track.source === 'local' && (
          <Typography variant="caption" sx={{ color: '#4dd8c8', display: 'block', fontSize: 11, fontWeight: 600 }}>
            Offline
          </Typography>
        )}
      </Box>
      <Tooltip title="Play now">
        <IconButton size="small" onClick={() => onPlay(track)} sx={{ color: '#b78dff' }}>
          <PlayArrowIcon fontSize="small" />
        </IconButton>
      </Tooltip>
      <Tooltip title="Add to queue">
        <IconButton
          size="small"
          onClick={() => {
            const added = onAdd(track);
            toast(added ? `Queued: ${track.title}` : 'Already in queue', {
              icon: added ? '➕' : '🎵',
              style: { background: '#12121f', color: '#fff', border: '1px solid rgba(255,255,255,0.12)' },
            });
          }}
          sx={{ color: 'rgba(255,255,255,0.75)' }}
        >
          <PlaylistAddIcon fontSize="small" />
        </IconButton>
      </Tooltip>
      {onDelete && (
        <Tooltip title="Remove from device">
          <IconButton size="small" onClick={() => onDelete(track)} sx={{ color: 'rgba(255,120,120,0.85)' }}>
            <DeleteOutlineIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      )}
    </Stack>
  );
}

export default function SearchPanel({
  open,
  onClose,
  player,
  localLibrary,
  onPlayTrack,
  onAddToQueue,
  onRemoveLocalTrack,
}) {
  const [tab, setTab] = useState(0);
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [musicOnly, setMusicOnly] = useState(false);
  const [pageToken, setPageToken] = useState('');
  const [accumulatedTracks, setAccumulatedTracks] = useState([]);
  const [discover, setDiscover] = useState(null);
  const [discoverLoading, setDiscoverLoading] = useState(false);
  const fileInputRef = useRef(null);
  const categories = useCategories();

  useEffect(() => {
    const id = setTimeout(() => {
      setDebouncedQuery(query.trim());
      setPageToken('');
      setAccumulatedTracks([]);
      if (query.trim()) setDiscover(null);
    }, 350);
    return () => clearTimeout(id);
  }, [query]);

  useEffect(() => {
    setPageToken('');
    setAccumulatedTracks([]);
  }, [musicOnly]);

  const search = useSearch(debouncedQuery, pageToken, open && tab === 0, musicOnly);

  useEffect(() => {
    if (!search.data?.tracks || !debouncedQuery) return;
    if (!pageToken) {
      setAccumulatedTracks(search.data.tracks);
      return;
    }
    setAccumulatedTracks((prev) => {
      const seen = new Set(prev.map((t) => t.id));
      const extras = search.data.tracks.filter((t) => !seen.has(t.id));
      return [...prev, ...extras];
    });
  }, [search.data, pageToken, debouncedQuery]);

  const runDiscover = async (categoryId = '') => {
    setDiscoverLoading(true);
    try {
      const result = await fetchDiscover(categoryId);
      setDiscover(result);
      setQuery('');
      setDebouncedQuery('');
      setAccumulatedTracks([]);
      if (categoryId) toast(`Loaded ${result.label} mix`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Discovery needs a YouTube API key');
    } finally {
      setDiscoverLoading(false);
    }
  };

  const handleImport = async (event) => {
    const files = event.target.files;
    if (!files?.length) return;
    try {
      const added = await localLibrary.importFiles(files);
      toast.success(
        added.length ? `Imported ${added.length} offline track${added.length > 1 ? 's' : ''}` : 'No audio files found'
      );
    } catch (err) {
      toast.error(err.message || 'Failed to import audio files');
    }
    event.target.value = '';
  };

  const currentKey = player.currentKey;

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      PaperProps={{
        role: 'dialog',
        'aria-modal': 'true',
        'aria-label': 'Discover music',
        sx: {
          width: { xs: '100%', sm: 460 },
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
          <Typography variant="h6" sx={{ fontWeight: 800, color: '#fff' }}>
            Discover music
          </Typography>
          <IconButton onClick={onClose} size="small" aria-label="Close discover drawer" sx={{ color: 'rgba(255,255,255,0.8)' }}>
            <CloseIcon />
          </IconButton>
        </Stack>

        <Tabs
          value={tab}
          onChange={(_e, value) => setTab(value)}
          variant="fullWidth"
          sx={{
            px: 1.5,
            borderBottom: '1px solid rgba(255,255,255,0.1)',
            '& .MuiTab-root': { color: 'rgba(255,255,255,0.58)', textTransform: 'none', fontWeight: 600, minHeight: 46 },
            '& .Mui-selected': { color: '#fff !important' },
          }}
        >
          <Tab label="Explore" icon={<SearchIcon fontSize="small" />} iconPosition="start" />
          <Tab
            label={`Offline (${localLibrary.tracks.length})`}
            icon={<WifiOffIcon fontSize="small" />}
            iconPosition="start"
          />
        </Tabs>

        {tab === 0 && (
          <Stack sx={{ p: 2, gap: 1.5, flex: 1, minHeight: 0 }}>
            <Stack spacing={1}>
              <TextField
                fullWidth
                size="small"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search Hindi, Nepali, Bhojpuri songs, artists…"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon sx={{ color: 'rgba(255,255,255,0.55)' }} />
                    </InputAdornment>
                  ),
                  endAdornment: query ? (
                    <InputAdornment position="end">
                      <IconButton size="small" onClick={() => setQuery('')} aria-label="Clear search" sx={{ color: 'rgba(255,255,255,0.55)' }}>
                        <ClearIcon fontSize="small" />
                      </IconButton>
                    </InputAdornment>
                  ) : null,
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    color: '#fff',
                    bgcolor: 'rgba(255,255,255,0.06)',
                    borderRadius: 999,
                  },
                  '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.16)' },
                }}
              />

              <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1}>
                <Chip
                  size="small"
                  icon={<MusicNoteIcon sx={{ fontSize: '15px !important' }} />}
                  label="Music only"
                  clickable
                  onClick={() => setMusicOnly((prev) => !prev)}
                  sx={{
                    height: 26,
                    fontSize: 11.5,
                    fontWeight: 600,
                    color: musicOnly ? '#fff' : 'rgba(255,255,255,0.72)',
                    bgcolor: musicOnly ? 'rgba(155,107,255,0.38)' : 'rgba(255,255,255,0.05)',
                    borderColor: musicOnly ? 'rgba(183,141,255,0.75)' : 'rgba(255,255,255,0.14)',
                  }}
                />
                {discover && (
                  <Button
                    size="small"
                    onClick={() => setDiscover(null)}
                    sx={{ py: 0, fontSize: 11.5, color: 'rgba(255,255,255,0.6)' }}
                  >
                    Back to browse
                  </Button>
                )}
              </Stack>
            </Stack>

            {!debouncedQuery && !discover && (
              <>
                <Stack direction="row" alignItems="center" justifyContent="space-between">
                  <Typography variant="subtitle2" sx={{ color: 'rgba(255,255,255,0.88)', fontWeight: 700 }}>
                    Browse by language
                  </Typography>
                  <Button size="small" onClick={() => runDiscover()} disabled={discoverLoading} sx={{ color: '#b78dff' }}>
                    Surprise me
                  </Button>
                </Stack>
                <Stack
                  direction="row"
                  spacing={0.75}
                  sx={{
                    overflowX: 'auto',
                    pb: 0.5,
                    flexShrink: 0,
                    scrollbarWidth: 'none',
                    '&::-webkit-scrollbar': { display: 'none' },
                  }}
                >
                  {categories.data?.map((category) => (
                    <Chip
                      key={category.id}
                      label={category.label}
                      size="small"
                      clickable
                      disabled={discoverLoading}
                      onClick={() => runDiscover(category.id)}
                      sx={{
                        color: 'rgba(255,255,255,0.92)',
                        bgcolor: 'rgba(155,107,255,0.18)',
                        borderColor: 'rgba(155,107,255,0.35)',
                        fontWeight: 600,
                        flexShrink: 0,
                      }}
                    />
                  ))}
                </Stack>
                <Stack alignItems="center" justifyContent="center" spacing={1} sx={{ flex: 1, opacity: 0.7 }}>
                  <GraphicEqIcon sx={{ fontSize: 52, color: '#9b6bff' }} />
                  <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.88)', fontWeight: 600 }}>
                    Pick a language mix or search any song
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.52)', textAlign: 'center', maxWidth: 300 }}>
                    Hindi, Nepali and Bhojpuri — every mix picks a fresh set of songs for your journey.
                  </Typography>
                </Stack>
              </>
            )}

            {discoverLoading && (
              <Stack alignItems="center" sx={{ py: 6 }}>
                <CircularProgress size={28} sx={{ color: '#9b6bff' }} />
                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.6)', mt: 1 }}>
                  Picking a fresh mix…
                </Typography>
              </Stack>
            )}

            {discover && !discoverLoading && (
              <Stack spacing={1} sx={{ flex: 1, minHeight: 0 }}>
                <Stack direction="row" alignItems="center" justifyContent="space-between">
                  <Box minWidth={0}>
                    <Typography variant="subtitle2" noWrap sx={{ color: '#fff', fontWeight: 700 }}>
                      {discover.label} mix
                    </Typography>
                    <Typography variant="caption" noWrap sx={{ color: 'rgba(255,255,255,0.5)', display: 'block' }}>
                      {discover.query} · {discover.tracks.length} songs
                    </Typography>
                  </Box>
                  <Button size="small" onClick={() => runDiscover(discover.category)} sx={{ color: '#b78dff', flexShrink: 0 }}>
                    Refresh mix
                  </Button>
                </Stack>
                <Stack spacing={0.75} sx={{ overflowY: 'auto', flex: 1, pr: 0.5 }}>
                  {discover.tracks.map((track) => (
                    <TrackRow
                      key={`youtube:${track.id}`}
                      track={{ ...track, source: 'youtube' }}
                      isPlaying={`youtube:${track.id}` === currentKey}
                      onPlay={onPlayTrack}
                      onAdd={onAddToQueue}
                    />
                  ))}
                </Stack>
              </Stack>
            )}

            {search.data?.message && (
              <Typography variant="caption" sx={{ color: '#ffd180' }}>
                {search.data.message}
              </Typography>
            )}

            {debouncedQuery && search.isPending && accumulatedTracks.length === 0 && (
              <Stack alignItems="center" sx={{ py: 6 }}>
                <CircularProgress size={28} sx={{ color: '#9b6bff' }} />
              </Stack>
            )}

            {debouncedQuery && search.isError && (
              <Typography variant="body2" sx={{ color: '#ff8a9b' }}>
                {search.error?.response?.data?.message || search.error?.message || 'Search failed'}
              </Typography>
            )}

            {debouncedQuery && accumulatedTracks.length > 0 && (
              <Stack spacing={0.75} sx={{ overflowY: 'auto', flex: 1, pr: 0.5 }}>
                {accumulatedTracks.map((track) => (
                  <TrackRow
                    key={`youtube:${track.id}`}
                    track={{ ...track, source: 'youtube' }}
                    isPlaying={`youtube:${track.id}` === currentKey}
                    onPlay={onPlayTrack}
                    onAdd={onAddToQueue}
                  />
                ))}
                {search.data?.nextPageToken && (
                  <Button
                    size="small"
                    onClick={() => setPageToken(search.data.nextPageToken)}
                    disabled={search.isFetching}
                    sx={{ alignSelf: 'center', color: '#b78dff', mt: 1 }}
                  >
                    {search.isFetching ? 'Loading…' : 'Load more'}
                  </Button>
                )}
              </Stack>
            )}

            {debouncedQuery && !search.isPending && !search.isError && accumulatedTracks.length === 0 && (
              <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.6)', py: 4, textAlign: 'center' }}>
                No results found for “{debouncedQuery}”
              </Typography>
            )}
          </Stack>
        )}

        {tab === 1 && (
          <Stack sx={{ p: 2, gap: 1.75, flex: 1, minHeight: 0 }}>
            <Stack direction="row" alignItems="center" justifyContent="space-between" gap={1}>
              <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.62)' }}>
                Stored on this device — plays without internet
              </Typography>
              <Button
                size="small"
                variant="contained"
                startIcon={<UploadFileIcon />}
                onClick={() => fileInputRef.current?.click()}
                sx={{ flexShrink: 0, borderRadius: 999 }}
              >
                Add files
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                accept="audio/*,.mp3,.wav,.ogg,.m4a,.flac"
                multiple
                hidden
                onChange={handleImport}
              />
            </Stack>

            <Divider sx={{ borderColor: 'rgba(255,255,255,0.1)' }} />

            <Stack spacing={0.75} sx={{ overflowY: 'auto', flex: 1, pr: 0.5 }}>
              {localLibrary.loading && (
                <Stack alignItems="center" sx={{ py: 6 }}>
                  <CircularProgress size={28} sx={{ color: '#9b6bff' }} />
                </Stack>
              )}
              {!localLibrary.loading && localLibrary.tracks.length === 0 && (
                <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.6)', py: 4, textAlign: 'center' }}>
                  No offline tracks yet. Add MP3/WAV files to build your offline library.
                </Typography>
              )}
              {localLibrary.tracks.map((track) => (
                <TrackRow
                  key={`local:${track.id}`}
                  track={track}
                  isPlaying={`local:${track.id}` === currentKey}
                  onPlay={onPlayTrack}
                  onAdd={onAddToQueue}
                  onDelete={track.imported ? onRemoveLocalTrack : null}
                />
              ))}
            </Stack>
          </Stack>
        )}
      </Stack>
    </Drawer>
  );
}
