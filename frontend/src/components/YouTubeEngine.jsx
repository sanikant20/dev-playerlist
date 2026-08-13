import { Box } from '@mui/material';
import YouTube from 'react-youtube';

export default function YouTubeEngine({ videoId, onReady, onStateChange, onEnd }) {
  const opts = {
    height: '1',
    width: '1',
    playerVars: {
      autoplay: 1,
      controls: 0,
      disablekb: 1,
      rel: 0,
      modestbranding: 1,
      playsinline: 1,
      origin: window.location.origin,
    },
  };

  return (
    <Box sx={{ position: 'absolute', width: 0, height: 0, overflow: 'hidden', opacity: 0, pointerEvents: 'none' }}>
      <YouTube videoId={videoId} opts={opts} onReady={onReady} onStateChange={onStateChange} onEnd={onEnd} />
    </Box>
  );
}
