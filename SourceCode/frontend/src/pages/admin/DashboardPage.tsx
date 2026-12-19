import ForumOutlinedIcon from '@mui/icons-material/ForumOutlined'
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined'
import PaidOutlinedIcon from '@mui/icons-material/PaidOutlined'
import PeopleOutlineIcon from '@mui/icons-material/PeopleOutlined'
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined'
import { Box, Button, Card, CardContent, Chip, Skeleton, Table, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material'
import type { ReactNode } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import { ErrorState, OrderStatusChip } from '../../components/ui'
import { useApi } from '../../hooks/useApi'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { AdminPageTitle } from '../../layouts/AdminLayout'
import { adminService } from '../../services'
import { brand } from '../../theme/theme'
import { formatDateTime, formatPrice } from '../../utils/format'

/** Dashboard: every number comes from GET /api/admin/dashboard (real database queries). */
export function DashboardPage() {
  useDocumentTitle('Admin Dashboard')
  const { data, loading, error, reload } = useApi(() => adminService.dashboard(), [])

  return (
    <>
      <AdminPageTitle title="Dashboard" subtitle="Mağazanın güncel durumu" />
      {error && <ErrorState message={error} onRetry={reload} />}
      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr 1fr', lg: 'repeat(5, 1fr)' }, mb: 3 }}>
        <Stat loading={loading} icon={<Inventory2OutlinedIcon />} label="Toplam Ürün" value={data?.totalProducts} />
        <Stat loading={loading} icon={<ReceiptLongOutlinedIcon />} label="Toplam Sipariş" value={data?.totalOrders} />
        <Stat loading={loading} icon={<PeopleOutlineIcon />} label="Toplam Kullanıcı" value={data?.totalUsers} />
        <Stat loading={loading} icon={<PaidOutlinedIcon />} label="Demo Satış Tutarı" value={data ? formatPrice(data.demoSalesTotal) : undefined} />
        <Stat loading={loading} icon={<ForumOutlinedIcon />} label="Cevap Bekleyen Soru" value={data?.pendingQuestionCount} highlight={(data?.pendingQuestionCount ?? 0) > 0} />
      </Box>

      <Box sx={{ display: 'grid', gap: 3, gridTemplateColumns: { xs: '1fr', lg: '3fr 2fr' } }}>
        <Card>
          <CardContent>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Typography variant="h5" component="h2">Son Siparişler</Typography>
              <Button size="small" component={RouterLink} to="/admin/siparisler">Tümü</Button>
            </Box>
            <Box sx={{ overflowX: 'auto' }}>
              <Table size="small">
                <TableHead><TableRow><TableCell>Sipariş</TableCell><TableCell>Müşteri</TableCell><TableCell>Tarih</TableCell><TableCell>Tutar</TableCell><TableCell>Durum</TableCell></TableRow></TableHead>
                <TableBody>
                  {loading && <TableRow><TableCell colSpan={5}><Skeleton /></TableCell></TableRow>}
                  {data?.recentOrders.map((o) => (
                    <TableRow key={o.id} hover>
                      <TableCell sx={{ whiteSpace: 'nowrap' }}>{o.orderNumber}</TableCell>
                      <TableCell>{o.fullName}</TableCell>
                      <TableCell sx={{ whiteSpace: 'nowrap' }}>{formatDateTime(o.createdAt)}</TableCell>
                      <TableCell sx={{ whiteSpace: 'nowrap' }}>{formatPrice(o.total)}</TableCell>
                      <TableCell><OrderStatusChip status={o.status} /></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Box>
          </CardContent>
        </Card>

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="h5" component="h2">Düşük Stok</Typography>
                <Button size="small" component={RouterLink} to="/admin/stok">Stok Yönetimi</Button>
              </Box>
              {data?.lowStockProducts.length === 0 && <Typography color="text.secondary">Düşük stoklu ürün yok.</Typography>}
              {data?.lowStockProducts.map((p) => (
                <Box key={p.id} sx={{ display: 'flex', alignItems: 'center', gap: 1.5, py: 1, borderBottom: `1px solid ${brand.border}` }}>
                  <Box component="img" src={p.images[0]} alt="" sx={{ width: 36, height: 44, objectFit: 'cover' }} />
                  <Typography sx={{ flex: 1 }} noWrap>{p.name}</Typography>
                  <Chip size="small" label={p.stock === 0 ? 'Tükendi' : `${p.stock} adet`} color={p.stock === 0 ? 'error' : 'warning'} variant="outlined" />
                </Box>
              ))}
            </CardContent>
          </Card>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="h5" component="h2">Cevap Bekleyen Sorular</Typography>
                <Button size="small" component={RouterLink} to="/admin/sorular">Yanıtla</Button>
              </Box>
              {data?.pendingQuestions.length === 0 && <Typography color="text.secondary">Bekleyen soru yok.</Typography>}
              {data?.pendingQuestions.map((q) => (
                <Box key={q.id} sx={{ py: 1, borderBottom: `1px solid ${brand.border}` }}>
                  <Typography variant="body2" color="text.secondary">{q.productName} · {q.userName}</Typography>
                  <Typography noWrap>{q.question}</Typography>
                </Box>
              ))}
            </CardContent>
          </Card>
        </Box>
      </Box>
    </>
  )
}

function Stat({ icon, label, value, loading, highlight }: { icon: ReactNode; label: string; value?: ReactNode; loading: boolean; highlight?: boolean }) {
  return (
    <Card sx={{ bgcolor: highlight ? brand.brown : '#fff', color: highlight ? '#fff' : 'inherit' }}>
      <CardContent>
        <Box sx={{ color: highlight ? '#fff' : brand.brown, mb: 1 }}>{icon}</Box>
        <Typography variant="body2" sx={{ opacity: 0.8 }}>{label}</Typography>
        <Typography sx={{ fontSize: { xs: 22, md: 28 }, fontWeight: 600 }}>{loading ? <Skeleton width={60} /> : value}</Typography>
      </CardContent>
    </Card>
  )
}
