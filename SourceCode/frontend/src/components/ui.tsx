import AddIcon from '@mui/icons-material/Add'
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutlined'
import NavigateNextIcon from '@mui/icons-material/NavigateNext'
import RemoveIcon from '@mui/icons-material/Remove'
import {
  Alert, Box, Breadcrumbs, Button, Chip, Container, Dialog, DialogActions, DialogContent, DialogContentText,
  DialogTitle, IconButton, Link, Typography, type ContainerProps,
} from '@mui/material'
import type { ReactNode } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import { brand } from '../theme/theme'
import type { OrderStatus } from '../types'
import { orderStatusColor, orderStatusLabel } from '../utils/format'

/** Small reusable UI pieces used across the store and the admin panel. */

export function PageContainer({ children, ...props }: ContainerProps) {
  return <Container maxWidth="lg" sx={{ py: { xs: 4, md: 6 } }} {...props}>{children}</Container>
}

export function SectionHeading({ overline, title, action, align = 'left' }: {
  overline?: string; title: string; action?: ReactNode; align?: 'left' | 'center'
}) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'flex-end', justifyContent: align === 'center' ? 'center' : 'space-between',
      textAlign: align, gap: 2, mb: { xs: 3, md: 4 }, flexWrap: 'wrap' }}>
      <Box>
        {overline && <Typography variant="overline" color="primary" component="p">{overline}</Typography>}
        <Typography variant="h2" component="h2">{title}</Typography>
      </Box>
      {action}
    </Box>
  )
}

export interface Crumb { label: string; to?: string }
export function PageBreadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />} aria-label="Sayfa konumu" sx={{ mb: 3, fontSize: 13 }}>
      <Link component={RouterLink} to="/" color="text.secondary">Anasayfa</Link>
      {items.map((c) => c.to
        ? <Link key={c.label} component={RouterLink} to={c.to} color="text.secondary">{c.label}</Link>
        : <Typography sx={{ fontSize: 13 }} key={c.label} color="text.primary">{c.label}</Typography>)}
    </Breadcrumbs>
  )
}

export function EmptyState({ icon, title, text, action }: { icon?: ReactNode; title: string; text?: string; action?: ReactNode }) {
  return (
    <Box sx={{ textAlign: 'center', py: { xs: 6, md: 10 }, px: 2, bgcolor: brand.cream }}>
      {icon && <Box sx={{ color: brand.brown, mb: 2, '& svg': { fontSize: 44 } }}>{icon}</Box>}
      <Typography variant="h4" component="p" gutterBottom>{title}</Typography>
      {text && <Typography color="text.secondary" sx={{ maxWidth: 440, mx: 'auto', mb: action ? 3 : 0 }}>{text}</Typography>}
      {action}
    </Box>
  )
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <Alert severity="error" icon={<ErrorOutlineIcon />} sx={{ my: 3 }}
      action={onRetry && <Button color="inherit" size="small" onClick={onRetry}>Tekrar dene</Button>}>
      {message}
    </Alert>
  )
}

export function ConfirmDialog({ open, title, text, confirmLabel = 'Onayla', danger, onConfirm, onClose, loading }: {
  open: boolean; title: string; text: string; confirmLabel?: string; danger?: boolean
  onConfirm: () => void; onClose: () => void; loading?: boolean
}) {
  return (
    <Dialog open={open} onClose={onClose} aria-labelledby="confirm-title" maxWidth="xs" fullWidth>
      <DialogTitle id="confirm-title" sx={{ fontFamily: 'inherit', fontWeight: 600 }}>{title}</DialogTitle>
      <DialogContent><DialogContentText>{text}</DialogContentText></DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} color="inherit">Vazgeç</Button>
        <Button onClick={onConfirm} variant="contained" color={danger ? 'error' : 'primary'} disabled={loading}>
          {confirmLabel}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export function QuantitySelector({ value, max, onChange, size = 'medium', disabled }: {
  value: number; max: number; onChange: (v: number) => void; size?: 'small' | 'medium'; disabled?: boolean
}) {
  const h = size === 'small' ? 34 : 48
  return (
    <Box sx={{ display: 'inline-flex', alignItems: 'center', border: `1px solid ${brand.border}`, height: h }}>
      <IconButton aria-label="Adedi azalt" size="small" disabled={disabled || value <= 1} onClick={() => onChange(value - 1)}
        sx={{ height: '100%', width: h }}>
        <RemoveIcon fontSize="small" />
      </IconButton>
      <Typography component="span" aria-live="polite" aria-label={`Adet ${value}`} sx={{ minWidth: 32, textAlign: 'center', fontWeight: 500 }}>
        {value}
      </Typography>
      <IconButton aria-label="Adedi artır" size="small" disabled={disabled || value >= max} onClick={() => onChange(value + 1)}
        sx={{ height: '100%', width: h }}>
        <AddIcon fontSize="small" />
      </IconButton>
    </Box>
  )
}

export function OrderStatusChip({ status }: { status: OrderStatus }) {
  return <Chip size="small" label={orderStatusLabel[status]} color={orderStatusColor[status]} variant="outlined" />
}

export function StockLabel({ stock }: { stock: number }) {
  if (stock === 0) return <Typography sx={{ fontWeight: 500 }} variant="body2" color="error.main">Tükendi</Typography>
  if (stock <= 5) return <Typography sx={{ fontWeight: 500 }} variant="body2" color="warning.main">Son {stock} ürün</Typography>
  return <Typography sx={{ fontWeight: 500 }} variant="body2" color="success.main">Stokta</Typography>
}
