import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlined'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import OpenInNewIcon from '@mui/icons-material/OpenInNew'
import {
  Box, Button, Card, Chip, FormControl, IconButton, InputLabel, MenuItem, Pagination, Select, Skeleton, Switch, Table, TableBody,
  TableCell, TableHead, TableRow, TextField, Tooltip, Typography,
} from '@mui/material'
import { useEffect, useState } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import { ConfirmDialog, ErrorState } from '../../components/ui'
import { useNotify } from '../../context/SnackbarContext'
import { useApi } from '../../hooks/useApi'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { AdminPageTitle } from '../../layouts/AdminLayout'
import { adminService, productService } from '../../services'
import { ApiError } from '../../services/api'
import type { Product } from '../../types'
import { formatPrice } from '../../utils/format'

/** "Ürün Yönetimi" tab: list, search, filter, edit, activate/deactivate and soft delete products. */
export function AdminProductsPage() {
  useDocumentTitle('Ürün Yönetimi')
  const notify = useNotify()
  const [search, setSearch] = useState('')
  const [debounced, setDebounced] = useState('')
  const [category, setCategory] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const [toDelete, setToDelete] = useState<Product | null>(null)
  useEffect(() => { const t = setTimeout(() => { setDebounced(search); setPage(1) }, 350); return () => clearTimeout(t) }, [search])

  const categories = useApi(() => productService.categories(), [])
  const { data, setData, loading, error, reload } = useApi(() => adminService.products({
    search: debounced, category, active: status === '' ? null : status === 'active', page: page - 1, size: 15,
  }), [debounced, category, status, page])

  const toggleActive = async (p: Product) => {
    try {
      const updated = await adminService.setProductActive(p.id, !p.active)
      setData((d) => d && { ...d, content: d.content.map((x) => (x.id === p.id ? updated : x)) })
      notify(updated.active ? 'Ürün aktif edildi, mağazada görünür.' : 'Ürün pasif yapıldı, mağazada gizlendi.')
    } catch (e) {
      notify(e instanceof ApiError ? e.message : 'İşlem başarısız.', 'error')
    }
  }

  const confirmDelete = async () => {
    if (!toDelete) return
    try {
      await adminService.deleteProduct(toDelete.id)
      notify(`"${toDelete.name}" kaldırıldı. Geçmiş siparişler korunur.`)
      setToDelete(null)
      reload()
    } catch (e) {
      notify(e instanceof ApiError ? e.message : 'Ürün kaldırılamadı.', 'error')
    }
  }

  return (
    <>
      <AdminPageTitle title="Ürün Yönetimi" subtitle={`${data?.totalElements ?? 0} ürün`}
        action={<Button variant="contained" component={RouterLink} to="/admin/urun-ekle">Yeni Ürün</Button>} />
      <Card sx={{ p: 2, mb: 2, display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', md: '2fr 1fr 1fr' } }}>
        <TextField size="small" label="Ürün ara" value={search} onChange={(e) => setSearch(e.target.value)} />
        <FormControl size="small">
          <InputLabel id="f-cat">Kategori</InputLabel>
          <Select labelId="f-cat" label="Kategori" value={category} onChange={(e) => { setCategory(e.target.value); setPage(1) }}>
            <MenuItem value="">Tümü</MenuItem>
            {categories.data?.map((c) => <MenuItem key={c.id} value={c.slug}>{c.name}</MenuItem>)}
          </Select>
        </FormControl>
        <FormControl size="small">
          <InputLabel id="f-status">Durum</InputLabel>
          <Select labelId="f-status" label="Durum" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1) }}>
            <MenuItem value="">Tümü</MenuItem><MenuItem value="active">Aktif</MenuItem><MenuItem value="passive">Pasif</MenuItem>
          </Select>
        </FormControl>
      </Card>
      {error && <ErrorState message={error} onRetry={reload} />}
      <Card sx={{ overflowX: 'auto' }}>
        <Table size="small" sx={{ minWidth: 820 }}>
          <TableHead><TableRow>
            <TableCell>Ürün</TableCell><TableCell>Kategori</TableCell><TableCell>Fiyat</TableCell><TableCell>Stok</TableCell>
            <TableCell>Etiket</TableCell><TableCell>Aktif</TableCell><TableCell align="right">İşlemler</TableCell>
          </TableRow></TableHead>
          <TableBody>
            {loading && Array.from({ length: 6 }).map((_, i) => <TableRow key={i}><TableCell colSpan={7}><Skeleton height={40} /></TableCell></TableRow>)}
            {!loading && data?.content.length === 0 && <TableRow><TableCell colSpan={7}><Typography color="text.secondary" sx={{ py: 3, textAlign: 'center' }}>Ürün bulunamadı.</Typography></TableCell></TableRow>}
            {!loading && data?.content.map((p) => (
              <TableRow key={p.id} hover>
                <TableCell>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Box component="img" src={p.images[0]} alt="" sx={{ width: 40, height: 50, objectFit: 'cover' }} />
                    <Typography sx={{ fontWeight: 500 }}>{p.name}</Typography>
                  </Box>
                </TableCell>
                <TableCell>{p.category.name}</TableCell>
                <TableCell sx={{ whiteSpace: 'nowrap' }}>{formatPrice(p.price)}</TableCell>
                <TableCell><Chip size="small" variant="outlined" label={p.stock} color={p.stock === 0 ? 'error' : p.stock <= 5 ? 'warning' : 'default'} /></TableCell>
                <TableCell>{p.newSeason && <Chip size="small" label="Yeni" sx={{ mr: 0.5 }} />}{p.bestSeller && <Chip size="small" label="Çok satan" />}</TableCell>
                <TableCell><Switch checked={p.active} onChange={() => toggleActive(p)} slotProps={{ input: { 'aria-label': `${p.name} aktif/pasif` } }} /></TableCell>
                <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                  <Tooltip title="Mağazada gör"><span><IconButton size="small" component={RouterLink} to={`/urun/${p.id}/${p.slug}`} disabled={!p.active} aria-label="Mağazada gör"><OpenInNewIcon fontSize="small" /></IconButton></span></Tooltip>
                  <Tooltip title="Düzenle"><IconButton size="small" component={RouterLink} to={`/admin/urunler/${p.id}/duzenle`} aria-label={`${p.name} düzenle`}><EditOutlinedIcon fontSize="small" /></IconButton></Tooltip>
                  <Tooltip title="Kaldır"><IconButton size="small" color="error" onClick={() => setToDelete(p)} aria-label={`${p.name} kaldır`}><DeleteOutlineIcon fontSize="small" /></IconButton></Tooltip>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
      {(data?.totalPages ?? 0) > 1 && <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}><Pagination count={data!.totalPages} page={page} onChange={(_, p) => setPage(p)} /></Box>}
      <ConfirmDialog open={Boolean(toDelete)} danger confirmLabel="Kaldır" title="Ürünü kaldır" onClose={() => setToDelete(null)} onConfirm={confirmDelete}
        text={`"${toDelete?.name}" mağazadan kaldırılacak. Ürün veritabanından fiziksel olarak silinmez (soft delete), böylece geçmiş siparişler bozulmaz.`} />
    </>
  )
}
