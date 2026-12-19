import AddIcon from '@mui/icons-material/Add'
import RemoveIcon from '@mui/icons-material/Remove'
import WarningAmberIcon from '@mui/icons-material/WarningAmber'
import {
  Alert, Box, Button, Card, Chip, IconButton, Pagination, Skeleton, Tab, Table, TableBody, TableCell, TableHead, TableRow, Tabs, TextField, Tooltip, Typography,
} from '@mui/material'
import { useEffect, useState } from 'react'
import { ErrorState } from '../../components/ui'
import { useNotify } from '../../context/SnackbarContext'
import { useApi } from '../../hooks/useApi'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { AdminPageTitle } from '../../layouts/AdminLayout'
import { adminService } from '../../services'
import { ApiError } from '../../services/api'
import type { Product } from '../../types'

const LOW = 5

/** "Stok Yönetimi" tab: increase / decrease / set stock. Every change is saved immediately via PATCH /api/admin/products/{id}/stock. */
export function StockPage() {
  useDocumentTitle('Stok Yönetimi')
  const [filter, setFilter] = useState<'all' | 'low' | 'out'>('all')
  const [search, setSearch] = useState('')
  const [debounced, setDebounced] = useState('')
  const [page, setPage] = useState(1)
  useEffect(() => { const t = setTimeout(() => { setDebounced(search); setPage(1) }, 350); return () => clearTimeout(t) }, [search])

  const { data, setData, loading, error, reload } = useApi(() => adminService.products({
    search: debounced, inStock: filter === 'out' ? false : null, sort: filter === 'all' ? 'name' : 'stock', page: page - 1, size: filter === 'low' ? 48 : 15,
  }), [debounced, filter, page])

  const rows = filter === 'low' ? (data?.content ?? []).filter((p) => p.stock > 0 && p.stock <= LOW) : data?.content ?? []
  const replace = (p: Product) => setData((d) => d && { ...d, content: d.content.map((x) => (x.id === p.id ? p : x)) })

  return (
    <>
      <AdminPageTitle title="Stok Yönetimi" subtitle="Stok değişiklikleri anında veritabanına kaydedilir. Stok negatif olamaz." />
      <Card sx={{ p: 2, mb: 2, display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
        <Tabs value={filter} onChange={(_, v) => { setFilter(v); setPage(1) }} aria-label="Stok filtresi">
          <Tab value="all" label="Tüm ürünler" />
          <Tab value="low" label={`Düşük stok (≤${LOW})`} />
          <Tab value="out" label="Tükenenler" />
        </Tabs>
        <TextField size="small" label="Ürün ara" value={search} onChange={(e) => setSearch(e.target.value)} sx={{ maxWidth: 280, ml: { md: 'auto' } }} />
      </Card>
      {error && <ErrorState message={error} onRetry={reload} />}
      <Card sx={{ overflowX: 'auto' }}>
        <Table size="small" sx={{ minWidth: 760 }}>
          <TableHead><TableRow><TableCell>Ürün</TableCell><TableCell>Mevcut Stok</TableCell><TableCell>Durum</TableCell><TableCell>Hızlı</TableCell><TableCell>Yeni stok belirle</TableCell></TableRow></TableHead>
          <TableBody>
            {loading && Array.from({ length: 6 }).map((_, i) => <TableRow key={i}><TableCell colSpan={5}><Skeleton height={40} /></TableCell></TableRow>)}
            {!loading && rows.length === 0 && <TableRow><TableCell colSpan={5}><Typography sx={{ py: 3, textAlign: 'center' }} color="text.secondary">Bu filtrede ürün yok.</Typography></TableCell></TableRow>}
            {!loading && rows.map((p) => <StockRow key={p.id} product={p} onUpdated={replace} />)}
          </TableBody>
        </Table>
      </Card>
      {filter !== 'low' && (data?.totalPages ?? 0) > 1 && <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}><Pagination count={data!.totalPages} page={page} onChange={(_, p) => setPage(p)} /></Box>}
      <Alert severity="info" sx={{ mt: 2 }}>Siparişler stoktan otomatik düşülür; iptal edilen siparişlerin ürünleri stoğa geri eklenir.</Alert>
    </>
  )
}

function StockRow({ product, onUpdated }: { product: Product; onUpdated: (p: Product) => void }) {
  const notify = useNotify()
  const [value, setValue] = useState(String(product.stock))
  const [busy, setBusy] = useState(false)
  useEffect(() => setValue(String(product.stock)), [product.stock])

  const change = async (operation: 'INCREASE' | 'DECREASE' | 'SET', amount: number) => {
    if (!Number.isInteger(amount) || amount < 0) { notify('Geçerli bir miktar girin (0 veya üzeri).', 'error'); return }
    setBusy(true)
    try {
      const updated = await adminService.updateStock(product.id, operation, amount)
      onUpdated(updated)
      notify(`${updated.name} stoğu ${updated.stock} olarak kaydedildi.`)
    } catch (e) {
      notify(e instanceof ApiError ? e.message : 'Stok güncellenemedi.', 'error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <TableRow hover>
      <TableCell>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box component="img" src={product.images[0]} alt="" sx={{ width: 36, height: 45, objectFit: 'cover' }} />
          <Box><Typography sx={{ fontWeight: 500 }}>{product.name}</Typography><Typography variant="caption" color="text.secondary">{product.category.name}</Typography></Box>
        </Box>
      </TableCell>
      <TableCell><Typography sx={{ fontSize: 18, fontWeight: 600 }}>{product.stock}</Typography></TableCell>
      <TableCell>
        {product.stock === 0 ? <Chip size="small" color="error" label="Tükendi" />
          : product.stock <= LOW ? <Chip size="small" color="warning" icon={<WarningAmberIcon />} label="Düşük stok" />
          : <Chip size="small" color="success" variant="outlined" label="Yeterli" />}
      </TableCell>
      <TableCell sx={{ whiteSpace: 'nowrap' }}>
        <Tooltip title="1 azalt"><span><IconButton size="small" disabled={busy || product.stock === 0} onClick={() => change('DECREASE', 1)} aria-label={`${product.name} stoğunu 1 azalt`}><RemoveIcon /></IconButton></span></Tooltip>
        <Tooltip title="1 artır"><span><IconButton size="small" disabled={busy} onClick={() => change('INCREASE', 1)} aria-label={`${product.name} stoğunu 1 artır`}><AddIcon /></IconButton></span></Tooltip>
        <Button size="small" disabled={busy} onClick={() => change('INCREASE', 10)}>+10</Button>
      </TableCell>
      <TableCell>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <TextField size="small" type="number" value={value} onChange={(e) => setValue(e.target.value)} sx={{ width: 100 }}
            slotProps={{ htmlInput: { min: 0, step: 1, 'aria-label': `${product.name} yeni stok` } }} />
          <Button size="small" variant="outlined" disabled={busy || value === String(product.stock)} onClick={() => change('SET', Number(value))}>Kaydet</Button>
        </Box>
      </TableCell>
    </TableRow>
  )
}
