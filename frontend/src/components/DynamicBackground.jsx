import { useEffect, useRef, useState } from 'react';
import { Box, keyframes } from '@mui/material';
import RainOverlay from './RainOverlay';
import { audioPulse, glowingAccent } from '../theme';

const gradientShift = keyframes`
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
`;

const roadFlow = keyframes`
  from { background-position: 0 0; }
  to { background-position: 0 -200px; }
`;

const horizonSlide = keyframes`
  from { transform: translateX(0); }
  to { transform: translateX(-50%); }
`;

const ambientPulse = keyframes`
  0%, 100% { transform: translateX(-50%) scale(0.92); opacity: 0.45; }
  50% { transform: translateX(-50%) scale(1.18); opacity: 0.95; }
`;

const WEATHER = {
  night: {
    sky: 'linear-gradient(-45deg, #0a0f2e, #1b1035, #0b2b26, #241136)',
    ridgeA: 'rgba(38, 30, 84, 0.6)',
    ridgeB: 'rgba(52, 40, 104, 0.5)',
    glow: 'rgba(155, 107, 255, 0.22)',
  },
  day: {
    sky: 'linear-gradient(-45deg, #6aa6ff, #bfe0ff, #8fd8d4, #d8c7ff)',
    ridgeA: 'rgba(70, 120, 190, 0.45)',
    ridgeB: 'rgba(96, 150, 210, 0.4)',
    glow: 'rgba(255, 214, 130, 0.18)',
  },
  rain: {
    sky: 'linear-gradient(-45deg, #232b3d, #3a3f52, #2c3e50, #40465c)',
    ridgeA: 'rgba(26, 32, 46, 0.65)',
    ridgeB: 'rgba(34, 42, 60, 0.55)',
    glow: 'rgba(140, 165, 210, 0.18)',
  },
};

const RIDGES = [
  { bottom: 218, height: 80, speed: 26, size: '320px 100%' },
  { bottom: 176, height: 64, speed: 38, size: '460px 100%' },
];

const NIGHT_STARS =
  'radial-gradient(1px 1px at 20% 30%, rgba(255,255,255,0.5) 50%, transparent 0),' +
  'radial-gradient(1px 1px at 70% 15%, rgba(255,255,255,0.4) 50%, transparent 0),' +
  'radial-gradient(1.5px 1.5px at 45% 60%, rgba(255,255,255,0.35) 50%, transparent 0),' +
  'radial-gradient(1px 1px at 85% 45%, rgba(255,255,255,0.4) 50%, transparent 0),' +
  'radial-gradient(1px 1px at 12% 75%, rgba(255,255,255,0.3) 50%, transparent 0)';

/**
 * Deluxe dynamic background.
 *
 * props:
 *  - isPlaying    drives ambient motion speed + particle canvas + glow.
 *  - weatherMode  'day' | 'rain' | 'night' swaps the scenery palette.
 *  - trackKey     when it changes, the scene plays a fast blur/fade transition.
 */
export default function DynamicBackground({ isPlaying = false, weatherMode = 'night', trackKey }) {
  const canvasRef = useRef(null);
  const prevKey = useRef(trackKey);
  const [transitioning, setTransitioning] = useState(false);

  const weather = WEATHER[weatherMode] || WEATHER.night;

  useEffect(() => {
    if (prevKey.current === trackKey) return;
    prevKey.current = trackKey;
    setTransitioning(true);
    const t = setTimeout(() => setTransitioning(false), 500);
    return () => clearTimeout(t);
  }, [trackKey]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !isPlaying) return;
    const ctx = canvas.getContext('2d');
    let raf;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const motes = Array.from({ length: 42 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: 0.8 + Math.random() * 2,
      vx: (Math.random() - 0.5) * 0.4,
      vy: -0.12 - Math.random() * 0.5,
      a: 0.1 + Math.random() * 0.4,
    }));

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const m of motes) {
        m.x += m.vx;
        m.y += m.vy;
        if (m.y < -5) {
          m.y = canvas.height + 5;
          m.x = Math.random() * canvas.width;
        }
        if (m.x < -5) m.x = canvas.width + 5;
        if (m.x > canvas.width + 5) m.x = -5;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(185, 210, 255, ${m.a})`;
        ctx.fill();
      }
      raf = requestAnimationFrame(draw);
    };
    draw();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [isPlaying]);

  return (
    <Box sx={{ position: 'absolute', inset: 0, overflow: 'hidden', bgcolor: '#05060f' }}>
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          transition: 'filter 0.45s ease, opacity 0.45s ease, transform 0.45s ease',
          filter: transitioning ? 'blur(14px)' : 'blur(0px)',
          opacity: transitioning ? 0.3 : 1,
          transform: transitioning ? 'scale(1.06)' : 'scale(1)',
        }}
      >
        <Box
          sx={{
            position: 'absolute',
            inset: 0,
            background: weather.sky,
            backgroundSize: '400% 400%',
            animation: `${gradientShift} ${isPlaying ? 16 : 34}s ease infinite`,
          }}
        />

        {weatherMode === 'night' && (
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              backgroundImage: NIGHT_STARS,
              backgroundSize: '300px 300px, 420px 420px, 260px 260px, 380px 380px, 340px 340px',
              opacity: 0.6,
            }}
          />
        )}

        {RIDGES.map((ridge, i) => (
          <Box
            key={i}
            sx={{
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: ridge.bottom,
              height: ridge.height,
              backgroundImage: `radial-gradient(circle at 20% 100%, ${i === 0 ? weather.ridgeA : weather.ridgeB} 0%, transparent 70%)`,
              backgroundRepeat: 'repeat-x',
              backgroundSize: ridge.size,
              animation: isPlaying ? `${horizonSlide} ${ridge.speed}s linear infinite` : 'none',
            }}
          />
        ))}

        <Box
          sx={{
            position: 'absolute',
            left: '12%',
            right: '12%',
            bottom: 132,
            height: 70,
            backgroundImage:
              'repeating-linear-gradient(to bottom, rgba(255,255,255,0.28) 0 18px, transparent 18px 56px)',
            backgroundSize: '100% 200px',
            animation: `${roadFlow} ${isPlaying ? 0.9 : 3.5}s linear infinite`,
            filter: 'blur(1.5px)',
            opacity: 0.5,
            WebkitMaskImage: 'linear-gradient(to top, rgba(0,0,0,0.9), transparent)',
            maskImage: 'linear-gradient(to top, rgba(0,0,0,0.9), transparent)',
          }}
        />
      </Box>

      <canvas
        ref={canvasRef}
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          opacity: isPlaying ? 1 : 0,
          transition: 'opacity 0.8s ease',
        }}
      />

      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(circle at 50% 42%, ${weather.glow}, transparent 62%)`,
          opacity: 0,
          transition: 'opacity 1.2s ease',
          animation: isPlaying ? `${glowingAccent} 3.2s ease-in-out infinite` : 'none',
          pointerEvents: 'none',
        }}
      />

      <Box
        sx={{
          position: 'absolute',
          left: '50%',
          bottom: 56,
          width: 240,
          height: 240,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(155,107,255,0.5), transparent 66%)',
          transform: 'translateX(-50%)',
          animation: isPlaying ? `${ambientPulse} 2.4s ease-in-out infinite` : 'none',
          opacity: isPlaying ? undefined : 0,
          pointerEvents: 'none',
        }}
      />

      <RainOverlay active={weatherMode === 'rain'} />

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
          background:
            'linear-gradient(to top, rgba(0,0,0,0.7) 0%, transparent 25%), linear-gradient(to bottom, rgba(0,0,0,0.55) 0%, transparent 18%)',
        }}
      />
    </Box>
  );
}
