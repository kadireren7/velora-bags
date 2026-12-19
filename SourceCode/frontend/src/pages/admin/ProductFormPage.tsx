import CloseIcon from '@mui/icons-material/Close'
import CloudUploadOutlinedIcon from '@mui/icons-material/CloudUploadOutlined'
import {
  Alert, Box, Button, Card, CardContent, FormControl, FormControlLabel, FormHelperText, IconButton, InputAdornment, InputLabel,
  LinearProgress, MenuItem, Select, Switch, TextField, Typography,
} from '@mui/material'
import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ErrorState } from '../../components/ui'
import { useNotify } from '../../context/SnackbarContext'
import { useApi } from '../../hooks/useApi'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { AdminPageTitle } from '../../layouts/AdminLayout'
import { adminService, productService } from '../../services'
import { ApiError } from '../../services/api'
import { brand } from '../../theme/theme'

interface FormState {
  name: string; description: string; categoryId: string; price: string; compareAtPrice: string; stock: string
  color: string; material: string; dimensions: string; imageUrls: string[]; newSeason: boolean; bestSeller: boolean; active: boolean
}
const EMPTY: FormState = {
  name: '', description: '', categoryId: '', price: '', compareAtPrice: '', stock: '0', color: '', material: '', dimensions: '',
  imageUrls: [], newSeason: true, bestSeller: false, active: true,
}
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp']

/** "Ürün Ekle" tab, also used to edit a product (/admin/urunler/:id/duzenle). */
export function ProductFormPage() {
  const editId = useParams().id ? Number(useParams().id) : null
  useDocumentTitle(editId ? 'Ürün Düzenle' : 'Ürün Ekle')
  const navigate = useNavigate()
  const notify = useNotify()
  const categories = useApi(() => productService.categories(), [])
  const [form, setForm] = useState<FormState>(EMPTY)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    if (!editId) { setForm(EMPTY); return }
    adminService.product(editId).then((p) => setForm({
      name: p.name, description: p.description, categoryId: String(p.category.id), price: String(p.price),
      compareAtPrice: p.compareAtPrice ? String(p.compareAtPrice) : '', stock: String(p.stock), color: p.color ?? '',
      material: p.material ?? '', dimensions: p.dimensions ?? '', imageUrls: p.images, newSeason: p.newSeason, bestSeller: p.bestSeller, active: p.active,
    })).catch((e) => setLoadError(e instanceof ApiError ? e.message : 'Ürün yüklenemedi.'))
  }, [editId])

  const set = (k: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [k]: e.target.value })

  const onFiles = async (files: FileList | null) => {
    if (!files) return
    for (const file of Array.from(files)) {
      if (!ALLOWED_TYPES.includes(file.type)) { notify(`${file.name}: sadece JPG, PNG veya WEBP yüklenebilir.`, 'error'); continue }
      if (file.size > 5 * 1024 * 1024) { notify(`${file.name}: dosya 5 MB'tan büyük.`, 'error'); continue }
      setUploading(true)
      try {
        const { url } = await adminService.uploadImage(file)
        setForm((f) => ({ ...f, imageUrls: [...f.imageUrls, url] }))
      } catch (e) {
        notify(e instanceof ApiError ? e.message : 'Görsel yüklenemedi.', 'error')
      } finally {
        setUploading(false)
      }
    }
  }

  const validate = () => {
    const e: Record<string, string> = {}
    if (form.name.trim().length < 2) e.name = 'Ürün adı zorunludur.'
    if (form.description.trim().length < 10) e.description = 'Açıklama en az 10 karakter olmalıdır.'
    if (!form.categoryId) e.categoryId = 'Kategori seçin.'
    const price = Number(form.price)
    if (!form.price || Number.isNaN(price) || price <= 0) e.price = 'Geçerli bir fiyat girin.'
    if (form.compareAtPrice && Number(form.compareAtPrice) < price) e.compareAtPrice = 'İndirim öncesi fiyat satış fiyatından düşük olamaz.'
    if (form.stock === '' || !Number.isInteger(Number(form.stock)) || Number(form.stock) < 0) e.stock = 'Stok 0 veya daha büyük bir tam sayı olmalıdır.'
    if (form.imageUrls.length === 0) e.imageUrls = 'En az bir ürün görseli yükleyin.'
    return e
  }

  const submit = async (ev: FormEvent) => {
    ev.preventDefault()
    const e = validate()
    setErrors(e)
    if (Object.keys(e).length) { setFormError('Lütfen işaretli alanları düzeltin.'); return }
    setSaving(true)
    setFormError('')
    const payload = {
      name: form.name.trim(), description: form.description.trim(), categoryId: Number(form.categoryId), price: Number(form.price),
      compareAtPrice: form.compareAtPrice ? Number(form.compareAtPrice) : null, stock: Number(form.stock), color: form.color,
      material: form.material, dimensions: form.dimensions, imageUrls: form.imageUrls, newSeason: form.newSeason, bestSeller: form.bestSeller, active: form.active,
    }
    try {
      const saved = editId ? await adminService.updateProduct(editId, payload) : await adminService.createProduct(payload)
      notify(editId ? 'Ürün güncellendi.' : `"${saved.name}" mağazaya eklendi.`)
      navigate('/admin/urunler')
    } catch (err) {
      if (err instanceof ApiError) { setFormError(err.message); if (err.fieldErrors) setErrors(err.fieldErrors) }
      else setFormError('Ürün kaydedilemedi.')
    } finally {
      setSaving(false)
    }
  }

  if (loadError) return <ErrorState message={loadError} />

  return (
    <>
      <AdminPageTitle title={editId ? 'Ürün Düzenle' : 'Ürün Ekle'} subtitle={editId ? form.name : 'Yeni ürün mağazada hemen görüntülenir.'} />
      <Box component="form" onSubmit={submit} noValidate sx={{ display: 'grid', gap: 3, gridTemplateColumns: { xs: '1fr', lg: '3fr 2fr' }, alignItems: 'start' }}>
        <Card><CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, p: 3 }}>
          {formError && <Alert severity="error">{formError}</Alert>}
          <TextField label="Ürün adı" value={form.name} onChange={set('name')} error={!!errors.name} helperText={errors.name} required />
          <TextField label="Açıklama" value={form.description} onChange={set('description')} error={!!errors.description} helperText={errors.description} required multiline minRows={4} />
          <FormControl error={!!errors.categoryId} required>
            <InputLabel id="cat-label">Kategori</InputLabel>
            <Select labelId="cat-label" label="Kategori" value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })}>
              {categories.data?.map((c) => <MenuItem key={c.id} value={String(c.id)}>{c.name}</MenuItem>)}
            </Select>
            {errors.categoryId && <FormHelperText>{errors.categoryId}</FormHelperText>}
          </FormControl>
          <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr 1fr' } }}>
            <TextField label="Fiyat" type="number" value={form.price} onChange={set('price')} error={!!errors.price} helperText={errors.price} required
              slotProps={{ input: { endAdornment: <InputAdornment position="end">₺</InputAdornment> }, htmlInput: { min: 0, step: '0.01' } }} />
            <TextField label="İndirim öncesi fiyat" type="number" value={form.compareAtPrice} onChange={set('compareAtPrice')} error={!!errors.compareAtPrice} helperText={errors.compareAtPrice ?? 'İsteğe bağlı'}
              slotProps={{ input: { endAdornment: <InputAdornment position="end">₺</InputAdornment> }, htmlInput: { min: 0, step: '0.01' } }} />
            <TextField label="Stok miktarı" type="number" value={form.stock} onChange={set('stock')} error={!!errors.stock} helperText={errors.stock} required slotProps={{ htmlInput: { min: 0, step: 1 } }} />
          </Box>
          <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr 1fr' } }}>
            <TextField label="Renk" value={form.color} onChange={set('color')} />
            <TextField label="Malzeme" value={form.material} onChange={set('material')} />
            <TextField label="Ölçüler" value={form.dimensions} onChange={set('dimensions')} placeholder="28 x 19 x 10 cm" />
          </Box>
        </CardContent></Card>

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          <Card><CardContent sx={{ p: 3 }}>
            <Typography variant="h5" component="h2" gutterBottom>Ürün Görselleri</Typography>
            <Button component="label" variant="outlined" startIcon={<CloudUploadOutlinedIcon />} fullWidth disabled={uploading}>
              Görsel Seç (JPG, PNG, WEBP · en fazla 5 MB)
              <input hidden type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={(e) => { onFiles(e.target.files); e.target.value = '' }} />
            </Button>
            {uploading && <LinearProgress sx={{ mt: 1 }} />}
            {errors.imageUrls && <FormHelperText error>{errors.imageUrls}</FormHelperText>}
            <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 1, mt: 2 }}>
              {form.imageUrls.map((url, i) => (
                <Box key={url} sx={{ position: 'relative', aspectRatio: '4 / 5', bgcolor: brand.cream }}>
                  <Box component="img" src={url} alt={`Ürün görseli ${i + 1}`} sx={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  {i === 0 && <Box sx={{ position: 'absolute', left: 4, bottom: 4, bgcolor: brand.text, color: '#fff', fontSize: 10, px: 0.5 }}>ANA</Box>}
                  <IconButton size="small" aria-label={`Görsel ${i + 1} kaldır`} onClick={() => setForm({ ...form, imageUrls: form.imageUrls.filter((u) => u !== url) })}
                    sx={{ position: 'absolute', top: 2, right: 2, bgcolor: 'rgba(255,255,255,.9)' }}><CloseIcon fontSize="small" /></IconButton>
                </Box>
              ))}
            </Box>
          </CardContent></Card>
          <Card><CardContent sx={{ p: 3, display: 'flex', flexDirection: 'column' }}>
            <Typography variant="h5" component="h2" gutterBottom>Durum</Typography>
            <FormControlLabel control={<Switch checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} />} label="Aktif (mağazada görünür)" />
            <FormControlLabel control={<Switch checked={form.newSeason} onChange={(e) => setForm({ ...form, newSeason: e.target.checked })} />} label="Yeni sezon ürünü" />
            <FormControlLabel control={<Switch checked={form.bestSeller} onChange={(e) => setForm({ ...form, bestSeller: e.target.checked })} />} label="Çok satanlarda göster" />
          </CardContent></Card>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button type="submit" variant="contained" size="large" disabled={saving || uploading} sx={{ flex: 1 }}>{saving ? 'Kaydediliyor…' : editId ? 'Değişiklikleri Kaydet' : 'Ürünü Ekle'}</Button>
            <Button size="large" color="inherit" onClick={() => navigate('/admin/urunler')}>İptal</Button>
          </Box>
        </Box>
      </Box>
    </>
  )
}
