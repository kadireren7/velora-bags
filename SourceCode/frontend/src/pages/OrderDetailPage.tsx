import { Box, Button, Skeleton, Typography } from '@mui/material'
import { Link as RouterLink, useParams } from 'react-router-dom'
import { EmptyState, OrderStatusChip, PageBreadcrumbs, PageContainer } from '../components/ui'
import { useApi } from '../hooks/useApi'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { orderService } from '../services'
import { formatDateTime } from '../utils/format'
import { OrderDetails } from './OrdersPage'

/** GET /api/orders/{id} - the backend returns 404 if the order belongs to another user. */
export function OrderDetailPage() {
  const id = Number(useParams().id)
  const { data: order, loading, error } = useApi(() => orderService.get(id), [id])
  useDocumentTitle(order ? `Sipariş ${order.orderNumber}` : 'Sipariş Detayı')

  return (
    <PageContainer>
      <PageBreadcrumbs items={[{ label: 'Siparişlerim', to: '/hesabim/siparisler' }, { label: order?.orderNumber ?? 'Sipariş' }]} />
      {loading && <Skeleton variant="rectangular" height={300} />}
      {error && <EmptyState title="Sipariş bulunamadı" text={error} action={<Button variant="contained" component={RouterLink} to="/hesabim/siparisler">Siparişlerime Dön</Button>} />}
      {order && (
        <>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
            <Box>
              <Typography variant="h2" component="h1">{order.orderNumber}</Typography>
              <Typography color="text.secondary">{formatDateTime(order.createdAt)}</Typography>
            </Box>
            <OrderStatusChip status={order.status} />
          </Box>
          <OrderDetails order={order} />
        </>
      )}
    </PageContainer>
  )
}
