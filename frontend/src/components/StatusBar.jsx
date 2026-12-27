import { Box, Chip, IconButton, Stack, Tooltip, Typography } from '@mui/material';
import GroupsIcon from '@mui/icons-material/Groups';
import RouteIcon from '@mui/icons-material/Route';
import WbSunnyIcon from '@mui/icons-material/WbSunny';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import UmbrellaIcon from '@mui/icons-material/Umbrella';
import DeviceThermostatIcon from '@mui/icons-material/DeviceThermostat';
import GraphicEqIcon from '@mui/icons-material/GraphicEq';
import { formatClock, formatJourneyTime } from '../utils/format';

const chipSx = {
  bgcolor: 'rgba(255,255,255,0.07)',
  color: 'rgba(255,255,255,0.92)',
  backdropFilter: 'blur(12px)',
  border: '1px solid rgba(255,255,255,0.12)',
  fontWeight: 600,
  fontSize: 12,
  height: 28,
};

export default function StatusBar({ stats, now, weatherMode = 'night', onCycleWeather }) {
  const sessionStart = stats?.sessionStartTime ? new Date(stats.sessionStartTime) : null;

  const weatherIcon =
    weatherMode === 'day' ? (
      <WbSunnyIcon sx={{ fontSize: 17, color: '#ffd166' }} />
    ) : weatherMode === 'rain' ? (
      <UmbrellaIcon sx={{ fontSize: 17, color: '#7cc4fa' }} />
    ) : (
      <DarkModeIcon sx={{ fontSize: 17, color: '#c4b5fd' }} />
    );

  const weatherLabel =
    weatherMode === 'day' ? 'Day sky (click to switch)' : weatherMode === 'rain' ? 'Rain sky (click to switch)' : 'Night sky (click to switch)';

  return (
    <Box
      component="header"
      sx={{
        flexShrink: 0,
        position: 'relative',
        zIndex: 3,
        width: '100%',
        px: { xs: 1.5, sm: 2.5, md: 3.5 },
        pt: { xs: 1.25, sm: 1.5 },
        pb: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 1.5,
      }}
    >
      {/* Left: Brand + live listener stats */}
      <Stack direction="row" alignItems="center" spacing={{ xs: 1, sm: 1.5 }} sx={{ minWidth: 0 }}>
        <Stack direction="row" alignItems="center" spacing={1} sx={{ flexShrink: 0 }}>
          <Box
            sx={{
              width: 32,
              height: 32,
              borderRadius: '10px',
              background: 'linear-gradient(135deg, #9b6bff 0%, #4dd8c8 100%)',
              display: 'grid',
              placeItems: 'center',
              boxShadow: '0 4px 16px rgba(155,107,255,0.4)',
            }}
          >
            <GraphicEqIcon sx={{ fontSize: 19, color: '#fff' }} />
          </Box>
          <Box sx={{ lineHeight: 1.1 }}>
            <Typography
              variant="subtitle2"
              noWrap
              sx={{
                color: '#fff',
                letterSpacing: '0.16em',
                fontWeight: 800,
                fontSize: { xs: 12, sm: 13.5 },
              }}
            >
              SafarFM
            </Typography>
            <Typography
              variant="caption"
              noWrap
              sx={{
                display: { xs: 'none', sm: 'block' },
                color: 'rgba(255,255,255,0.52)',
                fontSize: 10.5,
                letterSpacing: '0.06em',
              }}
            >
              {stats?.streamName || 'Hindi · Nepali · Bhojpuri Audio'}
            </Typography>
          </Box>
        </Stack>

        <Chip
          icon={<GroupsIcon sx={{ fontSize: '15px !important' }} />}
          label={stats?.listenerCount != null ? stats.listenerCount : '—'}
          size="small"
          sx={{ ...chipSx, display: { xs: 'none', sm: 'inline-flex' } }}
        />

        {sessionStart && (
          <Chip
            icon={<RouteIcon sx={{ fontSize: '15px !important' }} />}
            label={formatJourneyTime(sessionStart)}
            size="small"
            sx={{
              ...chipSx,
              display: { xs: 'none', lg: 'inline-flex' },
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 11,
            }}
          />
        )}
      </Stack>

      {/* Right: Weather mode switch, temperature, clock, LIVE */}
      <Stack direction="row" alignItems="center" spacing={{ xs: 0.75, sm: 1 }} sx={{ flexShrink: 0 }}>
        {stats?.temperature != null && (
          <Chip
            icon={<DeviceThermostatIcon sx={{ fontSize: '15px !important', color: weatherMode === 'rain' ? '#7cc4fa !important' : '#ffd166 !important' }} />}
            label={`${stats.temperature}°C`}
            size="small"
            sx={{ ...chipSx, display: { xs: 'none', md: 'inline-flex' } }}
          />
        )}

        <Chip
          label={formatClock(now)}
          size="small"
          sx={{
            ...chipSx,
            display: { xs: 'none', sm: 'inline-flex' },
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: 11,
          }}
        />

        <Tooltip title={weatherLabel}>
          <IconButton
            size="small"
            onClick={onCycleWeather}
            aria-label="Toggle sky mood"
            sx={{
              width: 32,
              height: 32,
              bgcolor: 'rgba(255,255,255,0.07)',
              border: '1px solid rgba(255,255,255,0.14)',
              backdropFilter: 'blur(12px)',
              '&:hover': { bgcolor: 'rgba(255,255,255,0.14)' },
            }}
          >
            {weatherIcon}
          </IconButton>
        </Tooltip>

        <Chip
          label="LIVE"
          size="small"
          sx={{
            ...chipSx,
            color: '#ff6b78',
            borderColor: 'rgba(255,95,109,0.45)',
            bgcolor: 'rgba(255,59,78,0.1)',
            fontSize: 11,
            fontWeight: 800,
            letterSpacing: '0.08em',
            '& .MuiChip-label': { px: 1 },
          }}
          icon={
            <Box
              sx={{
                width: 7,
                height: 7,
                borderRadius: '50%',
                bgcolor: '#ff3b4e',
                ml: '8px !important',
                mr: '-2px !important',
                animation: 'livePulse 1.5s ease-in-out infinite',
                '@keyframes livePulse': {
                  '0%': { boxShadow: '0 0 0 0 rgba(255,59,78,0.65)' },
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
