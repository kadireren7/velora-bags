import { CssBaseline, ThemeProvider } from '@mui/material'
import { BrowserRouter } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { ShopProvider } from './context/ShopContext'
import { SnackbarProvider } from './context/SnackbarContext'
import { AppRoutes } from './routes/AppRoutes'
import { theme } from './theme/theme'

/** Root component: only wires providers together. Pages live in src/pages. */
export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <SnackbarProvider>
        <BrowserRouter>
          <AuthProvider>
            <ShopProvider>
              <AppRoutes />
            </ShopProvider>
          </AuthProvider>
        </BrowserRouter>
      </SnackbarProvider>
    </ThemeProvider>
  )
}
