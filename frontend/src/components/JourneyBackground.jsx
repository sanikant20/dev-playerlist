import { Box, keyframes } from '@mui/material';
import RainOverlay from './RainOverlay';
import { glowingAccent } from '../theme';

const gradientShift = keyframes`
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
`;

const roadFlow = keyframes`
  from { background-position: 0 0; }
  to { background-position: 0 -200px; }
`;

export default function JourneyBackground({ rainActive, isPlaying }) {
  return (
    <Box sx={{ position: 'absolute', inset: 0, overflow: 'hidden', bgcolor: '#05060f' }}>
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(-45deg, #0a0f2e, #1b1035, #0b2b26, #241136)',
          backgroundSize: '400% 400%',
          animation: `${gradientShift} 24s ease infinite`,
        }}
      />
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'radial-gradient(1px 1px at 20% 30%, rgba(255,255,255,0.5) 50%, transparent 0),' +
            'radial-gradient(1px 1px at 70% 15%, rgba(255,255,255,0.4) 50%, transparent 0),' +
            'radial-gradient(1.5px 1.5px at 45% 60%, rgba(255,255,255,0.35) 50%, transparent 0),' +
            'radial-gradient(1px 1px at 85% 45%, rgba(255,255,255,0.4) 50%, transparent 0),' +
            'radial-gradient(1px 1px at 12% 75%, rgba(255,255,255,0.3) 50%, transparent 0)',
          backgroundSize: '300px 300px, 420px 420px, 260px 260px, 380px 380px, 340px 340px',
          opacity: 0.6,
        }}
      />
      <RainOverlay active={rainActive} />
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 40%, rgba(0,0,0,0.6) 100%)',
        }}
      />
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(circle at 50% 42%, rgba(155,107,255,0.22), transparent 62%)',
          opacity: 0,
          transition: 'opacity 1.2s ease',
          animation: isPlaying ? `${glowingAccent} 3.2s ease-in-out infinite` : 'none',
          pointerEvents: 'none',
        }}
      />
      <Box
        sx={{
          position: 'absolute',
          left: '12%',
          right: '12%',
          bottom: 132,
          height: 70,
          backgroundImage: 'repeating-linear-gradient(to bottom, rgba(255,255,255,0.28) 0 18px, transparent 18px 56px)',
          backgroundSize: '100% 200px',
          animation: `${roadFlow} 0.9s linear infinite`,
          filter: 'blur(1.5px)',
          opacity: 0.5,
          WebkitMaskImage: 'linear-gradient(to top, rgba(0,0,0,0.9), transparent)',
          maskImage: 'linear-gradient(to top, rgba(0,0,0,0.9), transparent)',
        }}
      />
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(to top, rgba(0,0,0,0.7) 0%, transparent 25%), linear-gradient(to bottom, rgba(0,0,0,0.55) 0%, transparent 18%)',
        }}
      />
    </Box>
  );
}
