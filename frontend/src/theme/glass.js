import { Box, styled } from '@mui/material';

/**
 * Shared glassmorphism definitions.
 * Drop these sx objects into any component, or use the <GlassBox> wrapper.
 */
export const glassSx = {
  backgroundColor: 'rgba(255, 255, 255, 0.05)',
  backdropFilter: 'blur(10px)',
  WebkitBackdropFilter: 'blur(10px)',
  border: '1px solid rgba(255, 255, 255, 0.1)',
  boxShadow: '0 8px 32px rgba(0, 0, 0, 0.25)',
};

export const glassHoverSx = {
  ...glassSx,
  transition: 'all 0.25s ease',
  '&:hover': {
    backgroundColor: 'rgba(255, 255, 255, 0.09)',
    borderColor: 'rgba(255, 255, 255, 0.18)',
    boxShadow: '0 12px 40px rgba(0, 0, 0, 0.35)',
  },
};

export const glassPanelSx = {
  ...glassSx,
  borderRadius: 3,
  borderTop: '1px solid rgba(255, 255, 255, 0.16)',
  boxShadow:
    '0 8px 32px rgba(0, 0, 0, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.08)',
};

export const GlassBox = styled(Box, {
  name: 'GlassBox',
})(({ hover = false }) => (hover ? glassHoverSx : glassSx));

export default GlassBox;
