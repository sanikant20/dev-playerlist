import { useEffect, useRef, useState } from 'react';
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

const horizonSlide = keyframes`
  from { transform: translateX(0); }
  to { transform: translateX(-50%); }
`;

const ambientPulse = keyframes`
  0%, 100% { transform: translateX(-50%) scale(0.92); opacity: 0.4; }
  50% { transform: translateX(-50%) scale(1.18); opacity: 0.85; }
`;

const WEATHER = {
  night: {
    sky: 'linear-gradient(-45deg, #070b22, #1a0f34, #092425, #221036)',
    ridgeA: 'rgba(32, 24, 72, 0.72)',
    ridgeB: 'rgba(46, 36, 96, 0.58)',
    glow: 'rgba(155, 107, 255, 0.28)',
    vignette: 'rgba(4, 5, 14, 0.65)',
  },
  day: {
    sky: 'linear-gradient(-45deg, #274f8e, #3f78a8, #2a6e7c, #4a4585)',
    ridgeA: 'rgba(26, 48, 86, 0.55)',
    ridgeB: 'rgba(34, 62, 104, 0.45)',
    glow: 'rgba(255, 214, 130, 0.24)',
    vignette: 'rgba(10, 18, 36, 0.45)',
  },
  rain: {
    sky: 'linear-gradient(-45deg, #121926, #202736, #182736, #262b3d)',
    ridgeA: 'rgba(16, 22, 34, 0.75)',
    ridgeB: 'rgba(24, 30, 44, 0.62)',
    glow: 'rgba(98, 175, 220, 0.24)',
    vignette: 'rgba(5, 8, 16, 0.72)',
  },
};

const CATEGORY_TINTS = {
  hindi: 'radial-gradient(ellipse at 20% 20%, rgba(255,107,157,0.28), transparent 55%), radial-gradient(ellipse at 80% 35%, rgba(155,107,255,0.28), transparent 55%)',
  nepali: 'radial-gradient(ellipse at 22% 24%, rgba(77,216,200,0.26), transparent 55%), radial-gradient(ellipse at 80% 32%, rgba(107,155,255,0.26), transparent 55%)',
  bhojpuri: 'radial-gradient(ellipse at 22% 24%, rgba(255,154,90,0.26), transparent 55%), radial-gradient(ellipse at 80% 30%, rgba(255,107,157,0.24), transparent 55%)',
  'party-hits': 'radial-gradient(ellipse at 25% 20%, rgba(255,54,153,0.3), transparent 55%), radial-gradient(ellipse at 78% 35%, rgba(155,107,255,0.28), transparent 55%)',
  'classic-hits': 'radial-gradient(ellipse at 24% 24%, rgba(67,233,123,0.22), transparent 55%), radial-gradient(ellipse at 78% 32%, rgba(56,249,215,0.2), transparent 55%)',
  'old-hits': 'radial-gradient(ellipse at 24% 24%, rgba(255,179,71,0.26), transparent 55%), radial-gradient(ellipse at 78% 34%, rgba(247,120,56,0.2), transparent 55%)',
};

const RIDGES = [
  { bottom: 168, height: 90, speed: 28, size: '340px 100%' },
  { bottom: 120, height: 74, speed: 42, size: '480px 100%' },
];

const NIGHT_STARS =
  'radial-gradient(1px 1px at 20% 30%, rgba(255,255,255,0.55) 50%, transparent 0),' +
  'radial-gradient(1px 1px at 70% 15%, rgba(255,255,255,0.45) 50%, transparent 0),' +
  'radial-gradient(1.5px 1.5px at 45% 60%, rgba(255,255,255,0.4) 50%, transparent 0),' +
  'radial-gradient(1px 1px at 85% 45%, rgba(255,255,255,0.45) 50%, transparent 0),' +
  'radial-gradient(1px 1px at 12% 75%, rgba(255,255,255,0.35) 50%, transparent 0)';

export default function DynamicBackground({ isPlaying = false, weatherMode = 'night', trackKey, categoryId }) {
  const canvasRef = useRef(null);
  const prevKey = useRef(trackKey);
  const [transitioning, setTransitioning] = useState(false);

  const weather = WEATHER[weatherMode] || WEATHER.night;
  const tintOverlay = categoryId && CATEGORY_TINTS[categoryId] ? CATEGORY_TINTS[categoryId] : null;

  useEffect(() => {
    if (prevKey.current === trackKey) return;
    prevKey.current = trackKey;
    setTransitioning(true);
    const t = setTimeout(() => setTransitioning(false), 450);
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

    const motes = Array.from({ length: 44 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: 0.8 + Math.random() * 2.1,
      vx: (Math.random() - 0.5) * 0.35,
      vy: -0.14 - Math.random() * 0.45,
      a: 0.12 + Math.random() * 0.42,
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
        ctx.fillStyle = `rgba(200, 218, 255, ${m.a})`;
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
    <Box sx={{ position: 'absolute', inset: 0, overflow: 'hidden', bgcolor: '#05060f', pointerEvents: 'none', zIndex: 0 }}>
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          transition: 'filter 0.45s ease, opacity 0.45s ease, transform 0.45s ease',
          filter: transitioning ? 'blur(12px)' : 'blur(0px)',
          opacity: transitioning ? 0.5 : 1,
          transform: transitioning ? 'scale(1.04)' : 'scale(1)',
        }}
      >
        {/* Base atmospheric weather sky */}
        <Box
          sx={{
            position: 'absolute',
            inset: 0,
            background: weather.sky,
            backgroundSize: '400% 400%',
            animation: `${gradientShift} ${isPlaying ? 16 : 34}s ease infinite`,
          }}
        />

        {/* Subtle blended category color aura */}
        {tintOverlay && (
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              background: tintOverlay,
              transition: 'background 0.8s ease, opacity 0.8s ease',
              opacity: weatherMode === 'rain' ? 0.55 : 0.9,
            }}
          />
        )}

        {weatherMode === 'night' && (
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              backgroundImage: NIGHT_STARS,
              backgroundSize: '300px 300px, 420px 420px, 260px 260px, 380px 380px, 340px 340px',
              opacity: 0.65,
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
              backgroundImage: `radial-gradient(circle at 22% 100%, ${i === 0 ? weather.ridgeA : weather.ridgeB} 0%, transparent 72%)`,
              backgroundRepeat: 'repeat-x',
              backgroundSize: ridge.size,
              animation: isPlaying ? `${horizonSlide} ${ridge.speed}s linear infinite` : 'none',
            }}
          />
        ))}

        <Box
          sx={{
            position: 'absolute',
            left: '14%',
            right: '14%',
            bottom: 84,
            height: 68,
            backgroundImage:
              'repeating-linear-gradient(to bottom, rgba(255,255,255,0.24) 0 16px, transparent 16px 52px)',
            backgroundSize: '100% 200px',
            animation: `${roadFlow} ${isPlaying ? 0.9 : 3.8}s linear infinite`,
            filter: 'blur(1.5px)',
            opacity: 0.42,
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
          background: `radial-gradient(circle at 50% 40%, ${weather.glow}, transparent 60%)`,
          opacity: isPlaying ? 0.9 : 0.35,
          transition: 'opacity 1.2s ease',
          animation: isPlaying ? `${glowingAccent} 3.6s ease-in-out infinite` : 'none',
        }}
      />

      <Box
        sx={{
          position: 'absolute',
          left: '50%',
          bottom: 42,
          width: 260,
          height: 260,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(155,107,255,0.45), transparent 66%)',
          transform: 'translateX(-50%)',
          animation: isPlaying ? `${ambientPulse} 2.6s ease-in-out infinite` : 'none',
          opacity: isPlaying ? undefined : 0,
        }}
      />

      <RainOverlay active={weatherMode === 'rain'} />

      {/* Crisp vignette + top/bottom readability scrims */}
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(ellipse at center, rgba(0,0,0,0) 35%, ${weather.vignette} 100%)`,
        }}
      />
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(to top, rgba(5,6,15,0.78) 0%, transparent 28%), linear-gradient(to bottom, rgba(5,6,15,0.58) 0%, transparent 22%)',
        }}
      />
    </Box>
  );
}
