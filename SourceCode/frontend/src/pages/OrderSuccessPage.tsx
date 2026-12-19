import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutlined'
import { Box, Button, Skeleton, Typography } from '@mui/material'
import { Link as RouterLink, useParams } from 'react-router-dom'
import { ErrorState, PageContainer } from '../components/ui'
import { useApi } from '../hooks/useApi'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { orderService } from '../services'
import { brand } from '../theme/theme'
import { formatDateTime, formatPrice } from '../utils/format'

export function OrderSuccessPage() {
  useDocumentTitle('Sipariş Alındı')
  const id = Number(useParams().id)
  const { data: order, loading, error } = useApi(() => orderService.get(id), [id])

  return (
    <PageContainer maxWidth="sm">
      <Box sx={{ textAlign: 'center', bgcolor: brand.cream, p: { xs: 4, md: 6 } }}>
        <CheckCircleOutlineIcon sx={{ fontSize: 64, color: 'success.main' }} />
        <Typography variant="h2" component="h1" sx={{ my: 2 }}>Teşekkürler!</Typography>
        <Typography color="text.secondary" sx={{ mb: 3 }}>Siparişiniz başarıyla alındı. Sipariş detaylarını "Siparişlerim" sayfasından takip edebilirsiniz.</Typography>
        {loading && <Skeleton height={80} />}
        {error && <ErrorState message={error} />}
        {order && (
          <Box sx={{ bgcolor: '#fff', p: 3, mb: 3, textAlign: 'left' }}>
            <Typography variant="body2" color="text.secondary">Sipariş numarası</Typography>
            <Typography variant="h5" component="p" sx={{ mb: 1 }}>{order.orderNumber}</Typography>
            <Typography variant="body2" color="text.secondary">{formatDateTime(order.createdAt)} · {order.itemCount} ürün</Typography>
            <Typography sx={{ fontWeight: 600, mt: 1 }}>Toplam: {formatPrice(order.total)}</Typography>
          </Box>
        )}
        <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Button variant="contained" color="secondary" component={RouterLink} to={`/hesabim/siparisler/${id}`}>Sipariş Detayı</Button>
          <Button variant="outlined" component={RouterLink} to="/magaza">Alışverişe Devam Et</Button>
        </Box>
      </Box>
    </PageContainer>
  )
}
