import {
  Box, Button, Card, Dialog, DialogActions, DialogContent, DialogTitle, FormControl, InputLabel, MenuItem, Pagination, Select, Skeleton,
  Table, TableBody, TableCell, TableHead, TableRow, Typography,
} from '@mui/material'
import { useState } from 'react'
import { ConfirmDialog, ErrorState, OrderStatusChip } from '../../components/ui'
import { useNotify } from '../../context/SnackbarContext'
import { useApi } from '../../hooks/useApi'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { AdminPageTitle } from '../../layouts/AdminLayout'
import { adminService } from '../../services'
import { ApiError } from '../../services/api'
import type { Order, OrderStatus } from '../../types'
import { formatDateTime, formatPrice, orderStatusLabel } from '../../utils/format'
import { OrderDetails } from '../OrdersPage'

const STATUSES: OrderStatus[] = ['PENDING', 'PREPARING', 'SHIPPED', 'DELIVERED', 'CANCELLED']

/** "Sipariş Yönetimi" tab: list orders, see details and customer info, update status. */
export function AdminOrdersPage() {
  useDocumentTitle('Sipariş Yönetimi')
  const notify = useNotify()
  const [filter, setFilter] = useState<OrderStatus | ''>('')
  const [page, setPage] = useState(1)
  const { data, setData, loading, error, reload } = useApi(() => adminService.orders(filter, page - 1), [filter, page])
  const [selected, setSelected] = useState<Order | null>(null)
  const [cancelTarget, setCancelTarget] = useState<Order | null>(null)

  const updateStatus = async (order: Order, status: OrderStatus) => {
    try {
      const updated = await adminService.updateOrderStatus(order.id, status)
      setData((d) => d && { ...d, content: d.content.map((o) => (o.id === updated.id ? updated : o)) })
      if (selected?.id === updated.id) setSelected(updated)
      notify(`${updated.orderNumber}: ${orderStatusLabel[status]}`)
    } catch (e) {
      notify(e instanceof ApiError ? e.message : 'Durum güncellenemedi.', 'error')
    }
  }

  const onSelectStatus = (order: Order, status: OrderStatus) => (status === 'CANCELLED' ? setCancelTarget(order) : updateStatus(order, status))

  return (
    <>
      <AdminPageTitle title="Sipariş Yönetimi" subtitle={`${data?.totalElements ?? 0} sipariş`}
        action={
          <FormControl size="small" sx={{ minWidth: 200 }}>
            <InputLabel id="o-filter">Durum</InputLabel>
            <Select labelId="o-filter" label="Durum" value={filter} onChange={(e) => { setFilter(e.target.value as OrderStatus | ''); setPage(1) }}>
              <MenuItem value="">Tümü</MenuItem>
              {STATUSES.map((s) => <MenuItem key={s} value={s}>{orderStatusLabel[s]}</MenuItem>)}
            </Select>
          </FormControl>
        } />
      {error && <ErrorState message={error} onRetry={reload} />}
      <Card sx={{ overflowX: 'auto' }}>
        <Table size="small" sx={{ minWidth: 860 }}>
          <TableHead><TableRow><TableCell>Sipariş No</TableCell><TableCell>Müşteri</TableCell><TableCell>Tarih</TableCell><TableCell>Ürün</TableCell><TableCell>Tutar</TableCell><TableCell>Durum</TableCell><TableCell align="right">İşlem</TableCell></TableRow></TableHead>
          <TableBody>
            {loading && Array.from({ length: 5 }).map((_, i) => <TableRow key={i}><TableCell colSpan={7}><Skeleton height={40} /></TableCell></TableRow>)}
            {!loading && data?.content.length === 0 && <TableRow><TableCell colSpan={7}><Typography sx={{ py: 3, textAlign: 'center' }} color="text.secondary">Sipariş bulunamadı.</Typography></TableCell></TableRow>}
            {!loading && data?.content.map((o) => (
              <TableRow key={o.id} hover>
                <TableCell sx={{ fontWeight: 600, whiteSpace: 'nowrap' }}>{o.orderNumber}</TableCell>
                <TableCell><Typography>{o.fullName}</Typography><Typography variant="caption" color="text.secondary">{o.email}</Typography></TableCell>
                <TableCell sx={{ whiteSpace: 'nowrap' }}>{formatDateTime(o.createdAt)}</TableCell>
                <TableCell>{o.itemCount}</TableCell>
                <TableCell sx={{ whiteSpace: 'nowrap' }}>{formatPrice(o.total)}</TableCell>
                <TableCell>
                  <Select size="small" value={o.status} disabled={o.status === 'CANCELLED'} onChange={(e) => onSelectStatus(o, e.target.value as OrderStatus)}
                    inputProps={{ 'aria-label': `${o.orderNumber} durumu` }} sx={{ minWidth: 160, fontSize: 13 }}>
                    {STATUSES.map((s) => <MenuItem key={s} value={s}>{orderStatusLabel[s]}</MenuItem>)}
                  </Select>
                </TableCell>
                <TableCell align="right"><Button size="small" onClick={() => setSelected(o)}>Detay</Button></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
      {(data?.totalPages ?? 0) > 1 && <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}><Pagination count={data!.totalPages} page={page} onChange={(_, p) => setPage(p)} /></Box>}

      <Dialog open={Boolean(selected)} onClose={() => setSelected(null)} fullWidth maxWidth="md" aria-labelledby="order-title">
        {selected && <>
          <DialogTitle id="order-title" sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2 }}>
            <span>{selected.orderNumber}</span><OrderStatusChip status={selected.status} />
          </DialogTitle>
          <DialogContent>
            <Typography color="text.secondary">{formatDateTime(selected.createdAt)} · Müşteri #{selected.userId}</Typography>
            <OrderDetails order={selected} showCustomer />
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}><Button onClick={() => setSelected(null)}>Kapat</Button></DialogActions>
        </>}
      </Dialog>

      <ConfirmDialog open={Boolean(cancelTarget)} danger confirmLabel="Siparişi İptal Et" title="Sipariş iptali"
        text={`${cancelTarget?.orderNumber} iptal edilecek ve ürünleri stoğa geri eklenecek. Bu işlem geri alınamaz.`}
        onClose={() => setCancelTarget(null)} onConfirm={() => { if (cancelTarget) updateStatus(cancelTarget, 'CANCELLED'); setCancelTarget(null) }} />
    </>
  )
}
