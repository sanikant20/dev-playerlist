/**
 * Global MUI component overrides that apply the glass design language.
 * Keyed by component name for createTheme({ components }).
 */
export const components = {
  MuiPaper: {
    styleOverrides: {
      root: {
        backgroundImage: 'none',
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.25)',
      },
      rounded: { borderRadius: 16 },
      elevation1: {
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.08)',
      },
    },
  },

  MuiCard: {
    styleOverrides: {
      root: {
        backgroundImage: 'none',
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        borderRadius: 16,
        transition: 'all 0.25s ease',
        '&:hover': {
          borderColor: 'rgba(255, 255, 255, 0.18)',
          boxShadow: '0 12px 40px rgba(0, 0, 0, 0.35)',
        },
      },
    },
  },

  MuiButton: {
    defaultProps: { disableElevation: true },
    styleOverrides: {
      root: {
        textTransform: 'none',
        borderRadius: 12,
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',
        transition: 'transform 0.2s ease, box-shadow 0.2s ease, background-color 0.2s ease',
        '&:hover': { transform: 'scale(1.03)' },
        '&:active': { transform: 'scale(0.97)' },
      },
      containedPrimary: {
        background: 'linear-gradient(135deg, #9b6bff 0%, #6b9bff 100%)',
        boxShadow: '0 8px 24px rgba(155, 107, 255, 0.35)',
        '&:hover': {
          background: 'linear-gradient(135deg, #a87cff 0%, #7aa8ff 100%)',
          boxShadow: '0 10px 30px rgba(155, 107, 255, 0.45)',
        },
      },
      outlined: {
        backgroundColor: 'rgba(255, 255, 255, 0.06)',
        '&:hover': { backgroundColor: 'rgba(255, 255, 255, 0.1)' },
      },
    },
  },

  MuiIconButton: {
    styleOverrides: {
      root: {
        transition: 'transform 0.2s ease, background-color 0.2s ease, box-shadow 0.2s ease',
        '&:hover': { transform: 'scale(1.1)' },
        '&:active': { transform: 'scale(0.95)' },
      },
    },
  },

  MuiChip: {
    styleOverrides: {
      root: {
        backgroundColor: 'rgba(255, 255, 255, 0.06)',
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',
        border: '1px solid rgba(255, 255, 255, 0.12)',
        '&:hover': {
          backgroundColor: 'rgba(255, 255, 255, 0.1)',
          borderColor: 'rgba(255, 255, 255, 0.2)',
        },
      },
    },
  },

  MuiSlider: {
    styleOverrides: {
      root: {
        color: '#9b6bff',
        height: 4,
        padding: '12px 0',
      },
      track: {
        height: 4,
        borderRadius: 4,
        background: 'linear-gradient(90deg, #8253e8, #9b6bff, #6b9bff)',
      },
      rail: {
        height: 4,
        borderRadius: 4,
        backgroundColor: 'rgba(255, 255, 255, 0.15)',
      },
      thumb: {
        width: 14,
        height: 14,
        boxShadow: '0 0 12px rgba(155, 107, 255, 0.8)',
        '&:hover': {
          boxShadow: '0 0 20px rgba(155, 107, 255, 1)',
        },
        '&.Mui-focusVisible': {
          boxShadow: '0 0 0 8px rgba(155, 107, 255, 0.25)',
        },
      },
    },
  },

  MuiTypography: {
    styleOverrides: {
      root: {
        textShadow: '0 1px 2px rgba(0, 0, 0, 0.35)',
      },
    },
  },

  MuiTooltip: {
    styleOverrides: {
      tooltip: {
        backgroundColor: 'rgba(18, 18, 31, 0.92)',
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',
        border: '1px solid rgba(255, 255, 255, 0.12)',
        fontSize: 12,
      },
    },
  },

  MuiDrawer: {
    styleOverrides: {
      paper: {
        backgroundImage: 'none',
        backgroundColor: 'rgba(12, 12, 24, 0.94)',
        backdropFilter: 'blur(28px)',
        WebkitBackdropFilter: 'blur(28px)',
        borderLeft: '1px solid rgba(255, 255, 255, 0.12)',
        boxShadow: '-16px 0 48px rgba(0, 0, 0, 0.55)',
      },
    },
  },

  MuiMenu: {
    styleOverrides: {
      paper: {
        backgroundColor: 'rgba(16, 16, 30, 0.92)',
        backdropFilter: 'blur(22px)',
        WebkitBackdropFilter: 'blur(22px)',
        border: '1px solid rgba(255, 255, 255, 0.14)',
      },
    },
  },
};
