import { Alert, Snackbar } from '@mui/material'
import { createContext, useCallback, useContext, useState, type ReactNode } from 'react'

type Severity = 'success' | 'error' | 'info' | 'warning'
interface Notify {
  (message: string, severity?: Severity): void
}

const SnackbarContext = createContext<Notify>(() => {})

/** Global toast messages (MUI Snackbar) for success / error feedback. */
export function SnackbarProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<{ open: boolean; message: string; severity: Severity }>({
    open: false, message: '', severity: 'success',
  })

  const notify = useCallback<Notify>((message, severity = 'success') => {
    setState({ open: true, message, severity })
  }, [])

  return (
    <SnackbarContext.Provider value={notify}>
      {children}
      <Snackbar
        open={state.open}
        autoHideDuration={3500}
        onClose={() => setState((s) => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity={state.severity} variant="filled" onClose={() => setState((s) => ({ ...s, open: false }))}
          sx={{ minWidth: 280 }}>
          {state.message}
        </Alert>
      </Snackbar>
    </SnackbarContext.Provider>
  )
}

export const useNotify = () => useContext(SnackbarContext)
