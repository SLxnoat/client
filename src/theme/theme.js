/**
 * Modern, spacious design system for Rice Mill ERP
 * Focused on soft surfaces, generous spacing, and calm visual hierarchy.
 */

import { createTheme, alpha } from '@mui/material/styles';

const palette = {
  primary: {
    main: '#1f7a4d',
    light: '#4fb072',
    dark: '#135c38',
    contrastText: '#ffffff',
  },
  secondary: {
    main: '#f97316',
    light: '#fbad60',
    dark: '#c85000',
    contrastText: '#0f172a',
  },
  success: {
    main: '#22c55e',
    light: '#4ade80',
    dark: '#16a34a',
    contrastText: '#062815',
  },
  warning: {
    main: '#facc15',
    light: '#fde047',
    dark: '#ca9800',
    contrastText: '#3a2a00',
  },
  error: {
    main: '#ef4444',
    light: '#f87171',
    dark: '#b91c1c',
    contrastText: '#3f0808',
  },
  info: {
    main: '#0ea5e9',
    light: '#38bdf8',
    dark: '#0369a1',
    contrastText: '#021f33',
  },
  neutral: {
    50: '#f8fafc',
    100: '#f1f5f9',
    200: '#e2e8f0',
    300: '#cbd5f5',
    400: '#94a3b8',
    500: '#64748b',
    600: '#475569',
    700: '#334155',
  },
  background: {
    default: '#f4f6fb',
    paper: '#ffffff',
    elevated: '#fcfcff',
  },
  divider: 'rgba(15, 23, 42, 0.06)',
  text: {
    primary: '#0f172a',
    secondary: '#475569',
    disabled: '#94a3b8',
  },
};

const gradients = {
  primary: 'linear-gradient(135deg, #1f7a4d 0%, #2fd27c 100%)',
  secondary: 'linear-gradient(135deg, #f97316 0%, #facc15 100%)',
  surface: 'linear-gradient(180deg, rgba(255, 255, 255, 0.95) 0%, rgba(248, 250, 252, 0.85) 100%)',
  glass: 'linear-gradient(180deg, rgba(255, 255, 255, 0.8) 0%, rgba(255, 255, 255, 0.4) 100%)',
};

const softShadows = [
  'none',
  '0px 2px 4px rgba(15, 23, 42, 0.04)',
  '0px 4px 8px rgba(15, 23, 42, 0.06)',
  '0px 8px 16px rgba(15, 23, 42, 0.08)',
  '0px 12px 24px rgba(15, 23, 42, 0.1)',
  '0px 16px 32px rgba(15, 23, 42, 0.12)',
  ...Array(19).fill('0px 24px 48px rgba(15, 23, 42, 0.12)'),
];

const theme = createTheme({
  palette,
  typography: {
    fontFamily: '"Inter", "Manrope", "Segoe UI", "Helvetica Neue", sans-serif',
    h1: { fontSize: '2.5rem', fontWeight: 700, letterSpacing: '-0.02em', lineHeight: 1.2 },
    h2: { fontSize: '2rem', fontWeight: 700, letterSpacing: '-0.01em', lineHeight: 1.25 },
    h3: { fontSize: '1.75rem', fontWeight: 600, lineHeight: 1.3 },
    h4: { fontSize: '1.5rem', fontWeight: 600, lineHeight: 1.35 },
    h5: { fontSize: '1.25rem', fontWeight: 600, lineHeight: 1.4 },
    h6: { fontSize: '1rem', fontWeight: 600, letterSpacing: '0.01em' },
    subtitle1: { fontSize: '1rem', fontWeight: 500, color: '#475569' },
    subtitle2: { fontSize: '0.875rem', fontWeight: 500, color: '#475569' },
    body1: { fontSize: '1rem', lineHeight: 1.6, fontWeight: 400 },
    body2: { fontSize: '0.875rem', lineHeight: 1.55, fontWeight: 400 },
    button: { textTransform: 'none', fontWeight: 600, letterSpacing: '0.01em' },
    overline: { textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 600, fontSize: '0.75rem' },
  },
  shape: {
    borderRadius: 12,
  },
  spacing: 8,
  mixins: {
    toolbar: {
      minHeight: 72,
      paddingLeft: 24,
      paddingRight: 24,
    },
  },
  shadows: softShadows,
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: palette.background.default,
          backgroundImage:
            'radial-gradient(circle at 15% 15%, rgba(31, 122, 77, 0.06), transparent 40%), radial-gradient(circle at 85% 5%, rgba(14,165,233,0.06), transparent 35%)',
        },
        a: {
          color: palette.primary.main,
          textDecoration: 'none',
          transition: 'color 0.2s',
          '&:hover': {
            color: palette.primary.dark,
          },
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          backdropFilter: 'blur(20px)',
          backgroundColor: 'rgba(255, 255, 255, 0.7)',
          color: palette.text.primary,
          borderBottom: `1px solid ${alpha('#0f172a', 0.04)}`,
          boxShadow: 'none',
        },
      },
    },
    MuiToolbar: {
      styleOverrides: {
        root: {
          minHeight: 72,
        },
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: {
          background: 'linear-gradient(180deg, #0f1f1a 0%, #132b21 100%)',
          borderRight: '1px solid rgba(255, 255, 255, 0.05)',
          color: '#f8fafc',
        },
      },
    },
    MuiPaper: {
      defaultProps: {
        elevation: 0,
      },
      styleOverrides: {
        root: {
          borderRadius: 16,
          backgroundImage: 'none',
          border: `1px solid ${alpha('#0f172a', 0.04)}`,
        },
      },
    },
    MuiCard: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: {
          borderRadius: 16,
          border: `1px solid ${alpha('#0f172a', 0.06)}`,
          background: '#ffffff',
          boxShadow: '0 4px 20px rgba(15, 23, 42, 0.03)',
          transition: 'transform 0.2s ease, box-shadow 0.2s ease',
          '&:hover': {
            transform: 'translateY(-2px)',
            boxShadow: '0 12px 30px rgba(15, 23, 42, 0.08)',
          },
        },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: {
          borderRadius: 10,
          padding: '8px 20px',
          transition: 'all 0.2s ease',
        },
        containedPrimary: {
          background: palette.primary.main,
          boxShadow: '0 4px 12px rgba(31, 122, 77, 0.2)',
          '&:hover': {
            background: palette.primary.dark,
            boxShadow: '0 6px 16px rgba(31, 122, 77, 0.3)',
          },
        },
        containedSecondary: {
          background: palette.secondary.main,
          boxShadow: '0 4px 12px rgba(249, 115, 22, 0.2)',
          '&:hover': {
            background: palette.secondary.dark,
            boxShadow: '0 6px 16px rgba(249, 115, 22, 0.3)',
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          fontWeight: 600,
          fontSize: '0.75rem',
        },
        filled: {
          border: '1px solid transparent',
        },
        outlined: {
          borderColor: alpha('#0f172a', 0.1),
        },
      },
    },
    MuiListItemButton: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          marginInline: 8,
          marginBottom: 4,
          '&.Mui-selected': {
            backgroundColor: alpha('#ffffff', 0.1),
            color: '#ffffff',
            '& .MuiListItemIcon-root': {
              color: '#ffffff',
            },
          },
        },
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          borderRadius: 8,
          backgroundColor: '#1e293b',
          padding: '6px 12px',
          fontSize: '0.75rem',
        },
      },
    },
    MuiContainer: {
      defaultProps: {
        maxWidth: false,
      },
      styleOverrides: {
        root: {
          paddingLeft: 24,
          paddingRight: 24,
          '@media (min-width:600px)': {
            paddingLeft: 32,
            paddingRight: 32,
          },
        },
      },
    },
    MuiMenu: {
      styleOverrides: {
        paper: {
          borderRadius: 12,
          border: `1px solid ${alpha('#0f172a', 0.06)}`,
          boxShadow: '0 10px 30px rgba(15, 23, 42, 0.1)',
          marginTop: 8,
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 10,
            backgroundColor: '#ffffff',
            transition: 'all 0.2s',
            '& fieldset': {
              borderColor: alpha('#0f172a', 0.1),
            },
            '&:hover fieldset': {
              borderColor: palette.primary.main,
            },
            '&.Mui-focused fieldset': {
              borderWidth: 1.5,
              borderColor: palette.primary.main,
              boxShadow: '0 0 0 3px rgba(31, 122, 77, 0.1)',
            },
          },
        },
      },
    },
  },
});

theme.custom = {
  gradients,
  softShadow: '0 20px 40px rgba(15, 23, 42, 0.08)',
};

export default theme;

