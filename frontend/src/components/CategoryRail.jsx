import { useState } from 'react';
import { Box, Button, Chip, CircularProgress, Stack, Typography } from '@mui/material';
import ShuffleIcon from '@mui/icons-material/Shuffle';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import { useCategories } from '../hooks/useDiscover';
import { fetchDiscover } from '../api/client';
import toast from 'react-hot-toast';

const MIX_CARDS = [
  { id: 'hindi', label: 'Hindi Hits', color: 'linear-gradient(135deg, #9b6bff, #ff6b9d)' },
  { id: 'nepali', label: 'Nepali Mix', color: 'linear-gradient(135deg, #2fb8ac, #5b8eff)' },
  { id: 'bhojpuri', label: 'Bhojpuri Beats', color: 'linear-gradient(135deg, #ff8f4f, #ff5d92)' },
  { id: 'party-hits', label: 'Party (H·N·B)', color: 'linear-gradient(135deg, #f45b9f, #8e5cff)' },
  { id: 'classic-hits', label: 'Evergreen', color: 'linear-gradient(135deg, #28c982, #25b8c9)' },
  { id: 'old-hits', label: '90s Old Hits', color: 'linear-gradient(135deg, #f5a638, #e87246)' },
];

export default function CategoryRail({ activeCategoryId, onSelectCategory, onPlayMix }) {
  const categories = useCategories();
  const [loadingCategory, setLoadingCategory] = useState(null);

  const handlePick = async (categoryId = '') => {
    setLoadingCategory(categoryId || 'random');
    try {
      const result = await fetchDiscover(categoryId);
      if (!result.tracks.length) {
        toast('No songs found for this mix');
        return;
      }
      onSelectCategory?.(result.category || categoryId || null);
      onPlayMix(result.tracks, result.label || 'Discover mix');
      toast.success(`Playing ${result.label || 'random'} mix`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Set YOUTUBE_API_KEY to load mixes');
    } finally {
      setLoadingCategory(null);
    }
  };

  return (
    <Stack spacing={1} sx={{ width: '100%' }}>
      {/* Language / Mood Quick Chips */}
      <Stack
        direction="row"
        alignItems="center"
        spacing={0.75}
        sx={{
          overflowX: 'auto',
          pb: 0.25,
          pr: { xs: 2.5, md: 0 },
          WebkitMaskImage: { xs: 'linear-gradient(to right, #000 90%, transparent 100%)', md: 'none' },
          maskImage: { xs: 'linear-gradient(to right, #000 90%, transparent 100%)', md: 'none' },
          scrollbarWidth: 'none',
          '&::-webkit-scrollbar': { display: 'none' },
        }}
      >
        <Button
          size="small"
          variant="contained"
          startIcon={<AutoAwesomeIcon sx={{ fontSize: 16 }} />}
          disabled={Boolean(loadingCategory)}
          onClick={() => handlePick()}
          sx={{
            flexShrink: 0,
            height: 32,
            borderRadius: 999,
            px: 1.75,
            fontSize: 12,
            fontWeight: 700,
          }}
        >
          Surprise me
        </Button>

        {categories.data?.map((category) => {
          const isActive = activeCategoryId === category.id;
          return (
            <Chip
              key={category.id}
              label={category.label}
              size="small"
              clickable
              disabled={Boolean(loadingCategory)}
              onClick={() => handlePick(category.id)}
              sx={{
                flexShrink: 0,
                height: 32,
                color: isActive ? '#fff' : 'rgba(255,255,255,0.9)',
                bgcolor: isActive ? 'rgba(155,107,255,0.45)' : 'rgba(255,255,255,0.07)',
                border: `1px solid ${isActive ? 'rgba(183,141,255,0.8)' : 'rgba(255,255,255,0.16)'}`,
                backdropFilter: 'blur(12px)',
                fontWeight: 600,
                '&:hover': { bgcolor: isActive ? 'rgba(155,107,255,0.55)' : 'rgba(155,107,255,0.24)' },
              }}
            />
          );
        })}

        {loadingCategory && <CircularProgress size={18} sx={{ color: '#b78dff', ml: 0.5, flexShrink: 0 }} />}
      </Stack>

      {/* Responsive Quick-Pick Mix Cards (all breakpoints!) */}
      <Box
        sx={{
          display: { xs: 'flex', lg: 'grid' },
          gridTemplateColumns: { lg: 'repeat(6, minmax(0, 1fr))' },
          gap: 1.25,
          overflowX: { xs: 'auto', lg: 'visible' },
          scrollSnapType: { xs: 'x proximity', lg: 'none' },
          pb: { xs: 0.5, lg: 0 },
          scrollbarWidth: 'none',
          '&::-webkit-scrollbar': { display: 'none' },
        }}
      >
        {MIX_CARDS.map((card) => {
          const isActive = activeCategoryId === card.id;
          return (
            <Box
              key={card.id}
              onClick={() => handlePick(card.id)}
              sx={{
                minWidth: { xs: 148, sm: 162, lg: 0 },
                height: { xs: 52, sm: 54 },
                flexShrink: 0,
                scrollSnapAlign: 'start',
                borderRadius: 2.5,
                background: card.color,
                cursor: loadingCategory ? 'wait' : 'pointer',
                position: 'relative',
                overflow: 'hidden',
                display: 'flex',
                alignItems: 'center',
                px: 1.5,
                border: isActive ? '2px solid rgba(255,255,255,0.85)' : '1px solid rgba(255,255,255,0.18)',
                boxShadow: isActive
                  ? '0 10px 28px rgba(155,107,255,0.45)'
                  : '0 6px 20px rgba(0,0,0,0.32)',
                transition: 'transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease',
                '&:hover': {
                  transform: 'translateY(-2px)',
                  boxShadow: '0 12px 28px rgba(0,0,0,0.45)',
                },
              }}
            >
              <Typography
                variant="subtitle2"
                noWrap
                sx={{
                  color: '#fff',
                  fontWeight: 800,
                  fontSize: { xs: 12.5, sm: 13.5 },
                  textShadow: '0 1px 4px rgba(0,0,0,0.35)',
                  pr: 3.5,
                }}
              >
                {card.label}
              </Typography>
              <Box
                sx={{
                  position: 'absolute',
                  right: -8,
                  bottom: -12,
                  width: 52,
                  height: 52,
                  borderRadius: '50%',
                  bgcolor: 'rgba(255,255,255,0.2)',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                <PlayArrowIcon sx={{ color: '#fff', fontSize: 24 }} />
              </Box>
            </Box>
          );
        })}

        {/* Random mix card on mobile/tablet scroll */}
        <Box
          onClick={() => handlePick()}
          sx={{
            display: { xs: 'flex', lg: 'none' },
            minWidth: { xs: 144, sm: 158 },
            height: { xs: 52, sm: 54 },
            flexShrink: 0,
            scrollSnapAlign: 'start',
            borderRadius: 2.5,
            bgcolor: 'rgba(255,255,255,0.08)',
            border: '1px solid rgba(255,255,255,0.16)',
            backdropFilter: 'blur(12px)',
            cursor: 'pointer',
            alignItems: 'center',
            px: 1.5,
            gap: 1,
            transition: 'background-color 0.2s ease',
            '&:hover': { bgcolor: 'rgba(255,255,255,0.14)' },
          }}
        >
          <ShuffleIcon sx={{ color: '#b78dff', fontSize: 20 }} />
          <Typography variant="subtitle2" sx={{ color: '#fff', fontWeight: 700, fontSize: 13 }}>
            Random mix
          </Typography>
        </Box>
      </Box>
    </Stack>
  );
}
