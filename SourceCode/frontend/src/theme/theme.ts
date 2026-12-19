import { createTheme } from '@mui/material/styles'

/** VELORA BAGS brand palette - every component reads colors from here. */
export const brand = {
  white: '#FFFFFF',
  cream: '#F8F5EF',
  beige: '#DED0BD',
  brown: '#765746',
  brownDark: '#5E4537',
  text: '#1C1C1C',
  textSecondary: '#757575',
  border: '#E8E1D6',
}

const serif = '"Cormorant Garamond", Georgia, "Times New Roman", serif'
const sans = '"Inter", "Segoe UI", Roboto, Arial, sans-serif'

export const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: brand.brown, dark: brand.brownDark, contrastText: brand.white },
    secondary: { main: brand.text, contrastText: brand.white },
    background: { default: brand.white, paper: brand.white },
    text: { primary: brand.text, secondary: brand.textSecondary },
    divider: brand.border,
    success: { main: '#4E7A5A' },
    error: { main: '#B3261E' },
    warning: { main: '#A86A1F' },
  },
  shape: { borderRadius: 2 },
  spacing: 8,
  typography: {
    fontFamily: sans,
    h1: { fontFamily: serif, fontWeight: 500, fontSize: 'clamp(2.5rem, 6vw, 4.5rem)', lineHeight: 1.05, letterSpacing: '0.01em' },
    h2: { fontFamily: serif, fontWeight: 500, fontSize: 'clamp(2rem, 4vw, 3rem)', lineHeight: 1.1 },
    h3: { fontFamily: serif, fontWeight: 500, fontSize: 'clamp(1.6rem, 3vw, 2.25rem)', lineHeight: 1.15 },
    h4: { fontFamily: serif, fontWeight: 500, fontSize: '1.75rem' },
    h5: { fontFamily: serif, fontWeight: 600, fontSize: '1.4rem' },
    h6: { fontFamily: serif, fontWeight: 600, fontSize: '1.2rem' },
    subtitle1: { fontWeight: 500 },
    subtitle2: { fontWeight: 600, fontSize: '0.8rem', letterSpacing: '0.14em', textTransform: 'uppercase' },
    body1: { fontSize: '0.95rem', lineHeight: 1.7 },
    body2: { fontSize: '0.875rem', lineHeight: 1.6 },
    button: { fontWeight: 500, letterSpacing: '0.12em', textTransform: 'uppercase', fontSize: '0.78rem' },
    overline: { letterSpacing: '0.24em', fontSize: '0.72rem', fontWeight: 500 },
  },
  components: {
    MuiCssBaseline: { styleOverrides: { body: { backgroundColor: brand.white } } },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: { borderRadius: 0, padding: '12px 28px', transition: 'background-color .25s ease, color .25s ease, border-color .25s ease' },
        sizeSmall: { padding: '6px 14px' },
        outlined: { borderColor: brand.text, color: brand.text, '&:hover': { backgroundColor: brand.text, color: brand.white, borderColor: brand.text } },
      },
    },
    MuiIconButton: { styleOverrides: { root: { borderRadius: 0 } } },
    MuiTextField: { defaultProps: { variant: 'outlined', fullWidth: true } },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 0,
          backgroundColor: brand.white,
          '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: brand.brown },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: brand.brown, borderWidth: 1 },
        },
        notchedOutline: { borderColor: brand.border },
      },
    },
    MuiInputLabel: { styleOverrides: { root: { '&.Mui-focused': { color: brand.brown } } } },
    MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' }, rounded: { borderRadius: 2 } } },
    MuiCard: { defaultProps: { elevation: 0 }, styleOverrides: { root: { border: `1px solid ${brand.border}`, borderRadius: 2 } } },
    MuiChip: { styleOverrides: { root: { borderRadius: 2, fontWeight: 500, letterSpacing: '0.04em' } } },
    MuiDialog: { styleOverrides: { paper: { borderRadius: 2 } } },
    MuiDrawer: { styleOverrides: { paper: { borderRadius: 0 } } },
    MuiTooltip: { styleOverrides: { tooltip: { backgroundColor: brand.text, borderRadius: 2 } } },
    MuiTableCell: { styleOverrides: { head: { fontWeight: 600, fontSize: '0.75rem', letterSpacing: '0.08em', textTransform: 'uppercase', color: brand.textSecondary } } },
    MuiLink: { defaultProps: { underline: 'hover' }, styleOverrides: { root: { color: brand.text } } },
    MuiSkeleton: { defaultProps: { animation: 'wave' }, styleOverrides: { root: { backgroundColor: brand.cream } } },
    MuiAlert: { styleOverrides: { root: { borderRadius: 2 } } },
  },
})
