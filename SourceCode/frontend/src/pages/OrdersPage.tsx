import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined'
import { Accordion, AccordionDetails, AccordionSummary, Box, Button, Skeleton, Typography } from '@mui/material'
import { Link as RouterLink } from 'react-router-dom'
import { EmptyState, ErrorState, OrderStatusChip, PageBreadcrumbs, PageContainer } from '../components/ui'
import { useApi } from '../hooks/useApi'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { orderService } from '../services'
import { brand } from '../theme/theme'
import type { Order } from '../types'
import { formatDateTime, formatPrice, paymentLabel } from '../utils/format'

/** Transaction history: the logged-in user's past orders, read from PostgreSQL via GET /api/orders/me. */
export function OrdersPage() {
  useDocumentTitle('Siparişlerim')
  const { data, loading, error, reload } = useApi(() => orderService.mine(), [])

  return (
    <PageContainer>
      <PageBreadcrumbs items={[{ label: 'Hesabım', to: '/hesabim' }, { label: 'Siparişlerim' }]} />
      <Typography variant="h2" component="h1">Siparişlerim</Typography>
      <Typography color="text.secondary" sx={{ mb: 4 }}>Geçmiş alışverişleriniz ve sipariş durumları.</Typography>

      {loading && [0, 1, 2].map((i) => <Skeleton key={i} variant="rectangular" height={96} sx={{ mb: 2 }} />)}
      {error && <ErrorState message={error} onRetry={reload} />}
      {!loading && !error && data?.length === 0 && (
        <EmptyState icon={<ReceiptLongOutlinedIcon />} title="Henüz siparişiniz yok" text="İlk siparişinizi verdiğinizde burada görüntülenecek."
          action={<Button variant="contained" component={RouterLink} to="/magaza">Alışverişe Başla</Button>} />
      )}
      {data?.map((order) => <OrderAccordion key={order.id} order={order} />)}
    </PageContainer>
  )
}

function OrderAccordion({ order }: { order: Order }) {
  return (
    <Accordion disableGutters elevation={0} sx={{ border: `1px solid ${brand.border}`, mb: 2, '&:before': { display: 'none' } }}>
      <AccordionSummary expandIcon={<ExpandMoreIcon />} aria-controls={`order-${order.id}`} sx={{ px: { xs: 2, md: 3 }, py: 1 }}>
        <Box sx={{ display: 'grid', width: '100%', gap: 1.5, alignItems: 'center', gridTemplateColumns: { xs: '1fr auto', md: '1.4fr 1.4fr auto 1fr auto' }, pr: 1 }}>
          <Box>
            <Typography variant="caption" color="text.secondary">Sipariş No</Typography>
            <Typography sx={{ fontWeight: 600 }}>{order.orderNumber}</Typography>
          </Box>
          <Box sx={{ display: { xs: 'none', md: 'block' } }}>
            <Typography variant="caption" color="text.secondary">Tarih</Typography>
            <Typography>{formatDateTime(order.createdAt)}</Typography>
          </Box>
          <Box sx={{ display: 'flex', ml: { md: 0 } }}>
            {order.items.slice(0, 3).map((i) => (
              <Box key={i.id} component="img" src={i.imageUrl ?? ''} alt={i.productName} loading="lazy" sx={{ width: 40, height: 50, objectFit: 'cover', border: '2px solid #fff', ml: -0.5 }} />
            ))}
          </Box>
          <Box sx={{ display: { xs: 'none', md: 'block' } }}>
            <Typography variant="caption" color="text.secondary">Toplam</Typography>
            <Typography sx={{ fontWeight: 600 }}>{formatPrice(order.total)}</Typography>
          </Box>
          <Box sx={{ gridColumn: { xs: '1 / -1', md: 'auto' }, display: 'flex', gap: 1, alignItems: 'center', justifyContent: 'space-between' }}>
            <Typography sx={{ fontWeight: 600, display: { md: 'none' } }}>{formatPrice(order.total)}</Typography>
            <OrderStatusChip status={order.status} />
          </Box>
        </Box>
      </AccordionSummary>
      <AccordionDetails id={`order-${order.id}`} sx={{ px: { xs: 2, md: 3 }, pb: 3, borderTop: `1px solid ${brand.border}` }}>
        <OrderDetails order={order} />
        <Button component={RouterLink} to={`/hesabim/siparisler/${order.id}`} size="small" variant="outlined" sx={{ mt: 2 }}>Sipariş Detay Sayfası</Button>
      </AccordionDetails>
    </Accordion>
  )
}

/** Shared by OrdersPage, OrderDetailPage and the admin order dialog. */
export function OrderDetails({ order, showCustomer }: { order: Order; showCustomer?: boolean }) {
  return (
    <Box sx={{ display: 'grid', gap: 4, gridTemplateColumns: { xs: '1fr', md: '2fr 1fr' }, pt: 2 }}>
      <Box>
        <Typography variant="subtitle2" component="h3" sx={{ mb: 1 }}>Ürünler</Typography>
        {order.items.map((i) => (
          <Box key={i.id} sx={{ display: 'flex', gap: 2, alignItems: 'center', py: 1.5, borderBottom: `1px solid ${brand.border}` }}>
            <Box component="img" src={i.imageUrl ?? ''} alt={i.productName} loading="lazy" sx={{ width: 56, height: 70, objectFit: 'cover', bgcolor: brand.cream }} />
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography sx={{ fontWeight: 500 }}>{i.productName}</Typography>
              <Typography variant="body2" color="text.secondary">{i.quantity} adet × {formatPrice(i.unitPrice)} (satın alma anındaki fiyat)</Typography>
            </Box>
            <Typography sx={{ fontWeight: 500 }}>{formatPrice(i.lineTotal)}</Typography>
          </Box>
        ))}
      </Box>
      <Box>
        <Typography variant="subtitle2" component="h3" sx={{ mb: 1 }}>Teslimat Adresi</Typography>
        <Typography>{order.fullName}</Typography>
        <Typography color="text.secondary">{order.address}</Typography>
        <Typography color="text.secondary">{order.district} / {order.city}</Typography>
        <Typography color="text.secondary">{order.phone}</Typography>
        {showCustomer && <Typography color="text.secondary">{order.email}</Typography>}
        <Typography variant="subtitle2" component="h3" sx={{ mt: 2, mb: 1 }}>Ödeme</Typography>
        <Typography color="text.secondary">{paymentLabel(order.paymentMethod)}</Typography>
        <Box sx={{ mt: 2 }}>
          <Typography variant="body2">Ara toplam: {formatPrice(order.subtotal)}</Typography>
          <Typography variant="body2">Kargo: {order.shippingFee === 0 ? 'Ücretsiz' : formatPrice(order.shippingFee)}</Typography>
          <Typography sx={{ fontWeight: 600 }}>Toplam: {formatPrice(order.total)}</Typography>
        </Box>
      </Box>
    </Box>
  )
}
