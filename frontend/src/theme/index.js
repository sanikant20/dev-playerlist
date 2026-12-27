import { createTheme, keyframes } from '@mui/material/styles';
import { palette } from './palette';
import { components } from './components';

/**
 * Core animation keyframes shared across the app.
 * Use them directly in sx: animation: `${pulse} 3s ease infinite`
 */
export const pulse = keyframes`
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.75; transform: scale(1.03); }
`;

export const glowingAccent = keyframes`
  0%, 100% { opacity: 0.55; filter: drop-shadow(0 0 12px rgba(155, 107, 255, 0.5)); }
  50% { opacity: 1; filter: drop-shadow(0 0 28px rgba(155, 107, 255, 0.95)); }
`;

export const musicBarVisualizer = keyframes`
  0%, 100% { transform: scaleY(0.25); }
  50% { transform: scaleY(1); }
`;

export const spin = keyframes`
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
`;

export const audioPulse = keyframes`
  0%, 100% { transform: scale(0.92); opacity: 0.45; }
  50% { transform: scale(1.18); opacity: 0.95; }
`;

export const floatSlow = keyframes`
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-6px); }
`;

const typography = {
  fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  h4: { fontWeight: 800, letterSpacing: '-0.025em' },
  h5: { fontWeight: 800, letterSpacing: '-0.02em' },
  h6: { fontWeight: 700, letterSpacing: '-0.015em' },
  subtitle1: { fontWeight: 700, letterSpacing: '-0.01em' },
  subtitle2: { fontWeight: 700 },
  button: { fontWeight: 600, letterSpacing: '0.01em' },
};

export const theme = createTheme({ palette, typography, components });

export { GlassBox, glassSx, glassHoverSx, glassPanelSx } from './glass';

export default theme;
