import { Box, Typography } from '@mui/material';
import GraphicEqIcon from '@mui/icons-material/GraphicEq';
import YouTube from 'react-youtube';

/**
 * Low-bandwidth YouTube audio-first playback engine.
 * Forces lowest playback quality ('small'/'tiny'), disables annotations/captions,
 * and stays cleanly mounted (>=200x200 px per YouTube API Terms of Service)
 * below the main audio stage so the hero experience stays pure audio-first.
 */
export default function YouTubeEngine({
  videoId,
  isPlaying,
  onReady,
  onStateChange,
  onEnd,
  onError,
}) {
  const opts = {
    width: '100%',
    height: '100%',
    playerVars: {
      autoplay: 1,
      controls: 0,
      disablekb: 1,
      fs: 0,
      iv_load_policy: 3, // disable annotations
      cc_load_policy: 0, // disable captions
      rel: 0,
      modestbranding: 1,
      playsinline: 1,
      vq: 'small', // lowest bandwidth hint
      origin: window.location.origin,
    },
  };

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 0.75,
        mt: 1,
      }}
    >
      <Box
        sx={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 0.75,
          px: 1.25,
          py: 0.35,
          borderRadius: 999,
          bgcolor: 'rgba(255,255,255,0.04)',
          border: '1px solid rgba(255,255,255,0.08)',
        }}
      >
        <GraphicEqIcon sx={{ fontSize: 13, color: isPlaying ? '#4dd8c8' : 'rgba(255,255,255,0.45)' }} />
        <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.48)', fontSize: 10.5 }}>
          Audio-first low-data stream (YouTube API embed · lowest quality)
        </Typography>
      </Box>

      {/* Kept >= 200x200px to respect YouTube IFrame API Terms of Service */}
      <Box
        sx={{
          position: 'relative',
          width: 240,
          height: 200,
          borderRadius: 2,
          overflow: 'hidden',
          bgcolor: '#05060f',
          border: '1px solid rgba(255,255,255,0.08)',
          opacity: 0.35,
          transition: 'opacity 0.25s ease',
          '&:hover': { opacity: 0.9 },
          '& iframe': {
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            border: 0,
          },
        }}
      >
        <YouTube
          videoId={videoId}
          opts={opts}
          onReady={onReady}
          onStateChange={onStateChange}
          onEnd={onEnd}
          onError={onError}
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
        />
      </Box>
    </Box>
  );
}
