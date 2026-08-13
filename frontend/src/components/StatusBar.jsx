import { Box, Chip, Stack, Typography } from '@mui/material';
import GroupsIcon from '@mui/icons-material/Groups';
import RouteIcon from '@mui/icons-material/Route';
import WbSunnyIcon from '@mui/icons-material/WbSunny';
import { formatClock, formatJourneyTime } from '../utils/format';

const chipSx = {
  bgcolor: 'rgba(255,255,255,0.08)',
  color: 'rgba(255,255,255,0.92)',
  backdropFilter: 'blur(12px)',
  border: '1px solid rgba(255,255,255,0.12)',
  fontWeight: 600,
};

export default function StatusBar({ stats, now }) {
  const sessionStart = stats?.sessionStartTime ? new Date(stats.sessionStartTime) : null;

  return (
    <Box
      sx={{
        position: 'absolute',
        top: 16,
        left: 16,
        right: 16,
        zIndex: 3,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        gap: 2,
        pointerEvents: 'none',
      }}
    >
      <Stack spacing={1} alignItems="flex-start">
        <Chip icon={<GroupsIcon />} label={`${stats?.listenerCount ?? '—'} listeners`} size="small" sx={chipSx} />
        <Chip
          icon={<RouteIcon />}
          label={sessionStart ? `Session ${formatJourneyTime(sessionStart)}` : 'Session —'}
          size="small"
          sx={chipSx}
        />
      </Stack>

      <Stack alignItems="center" spacing={0.5} sx={{ display: { xs: 'none', md: 'flex' } }}>
        <Typography variant="subtitle2" sx={{ color: 'rgba(255,255,255,0.9)', letterSpacing: '0.35em', fontWeight: 800 }}>
          NEPALI DEV PLAYLIST
        </Typography>
        <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.55)' }}>
          {stats?.streamName || 'Lofi stream session'}
        </Typography>
        {stats?.temperature != null && (
          <Chip icon={<WbSunnyIcon />} label={`${stats.temperature}°C`} size="small" sx={chipSx} />
        )}
      </Stack>

      <Stack alignItems="flex-end" spacing={1}>
        <Chip label={formatClock(now)} size="small" sx={chipSx} />
        <Chip
          label="LIVE"
          size="small"
          sx={{
            ...chipSx,
            color: '#ff5f6d',
            borderColor: 'rgba(255,95,109,0.45)',
            '& .MuiChip-label': { display: 'flex', alignItems: 'center', gap: 0.75 },
          }}
          icon={
            <Box
              sx={{
                width: 7,
                height: 7,
                borderRadius: '50%',
                bgcolor: '#ff3b4e',
                animation: 'pulse 1.4s ease-in-out infinite',
                '@keyframes pulse': {
                  '0%': { boxShadow: '0 0 0 0 rgba(255,59,78,0.6)' },
                  '70%': { boxShadow: '0 0 0 6px rgba(255,59,78,0)' },
                  '100%': { boxShadow: '0 0 0 0 rgba(255,59,78,0)' },
                },
              }}
            />
          }
        />
      </Stack>
    </Box>
  );
}
