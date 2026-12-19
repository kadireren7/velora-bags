import { Alert, Box, Button, Chip, TextField, Typography } from '@mui/material'
import { useState, type FormEvent } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import { PageBreadcrumbs, PageContainer } from '../components/ui'
import { useAuth } from '../context/AuthContext'
import { useNotify } from '../context/SnackbarContext'
import { useApi } from '../hooks/useApi'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { authService, questionService } from '../services'
import { ApiError } from '../services/api'
import { brand } from '../theme/theme'
import { formatDate } from '../utils/format'

export function ProfilePage() {
  useDocumentTitle('Hesabım')
  const { user, setUser } = useAuth()
  const notify = useNotify()
  const questions = useApi(() => questionService.mine(), [])
  const [form, setForm] = useState({
    fullName: user?.fullName ?? '', phone: user?.phone ?? '', address: user?.address ?? '', city: user?.city ?? '', district: user?.district ?? '',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [saving, setSaving] = useState(false)
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [k]: e.target.value })

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const next: Record<string, string> = {}
    if (form.fullName.trim().length < 2) next.fullName = 'Ad soyad zorunludur.'
    if (form.phone && !/^[0-9+()\s-]{10,20}$/.test(form.phone)) next.phone = 'Geçerli bir telefon numarası girin.'
    setErrors(next)
    if (Object.keys(next).length) return
    setSaving(true)
    try {
      setUser(await authService.updateProfile(form))
      notify('Profil bilgileriniz güncellendi.')
    } catch (err) {
      notify(err instanceof ApiError ? err.message : 'Profil güncellenemedi.', 'error')
      if (err instanceof ApiError && err.fieldErrors) setErrors(err.fieldErrors)
    } finally {
      setSaving(false)
    }
  }

  return (
    <PageContainer>
      <PageBreadcrumbs items={[{ label: 'Hesabım' }]} />
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 2, flexWrap: 'wrap', mb: 4 }}>
        <Box>
          <Typography variant="h2" component="h1">Hesabım</Typography>
          <Typography color="text.secondary">{user?.email} · Üyelik: {user && formatDate(user.createdAt)}</Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button variant="outlined" component={RouterLink} to="/hesabim/siparisler">Siparişlerim</Button>
          <Button variant="outlined" component={RouterLink} to="/favoriler">Favorilerim</Button>
        </Box>
      </Box>
      <Box sx={{ display: 'grid', gap: { xs: 4, md: 6 }, gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, alignItems: 'start' }}>
        <Box component="form" onSubmit={submit} noValidate sx={{ bgcolor: brand.cream, p: { xs: 3, md: 4 }, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
          <Typography variant="h4" component="h2">Profil Bilgileri</Typography>
          <TextField label="Ad Soyad" value={form.fullName} onChange={set('fullName')} error={!!errors.fullName} helperText={errors.fullName} required />
          <TextField label="E-posta" value={user?.email ?? ''} disabled helperText="E-posta adresi değiştirilemez." />
          <TextField label="Telefon" value={form.phone} onChange={set('phone')} error={!!errors.phone} helperText={errors.phone} />
          <TextField label="Adres" value={form.address} onChange={set('address')} multiline minRows={2} />
          <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: '1fr 1fr' }}>
            <TextField label="Şehir" value={form.city} onChange={set('city')} />
            <TextField label="İlçe" value={form.district} onChange={set('district')} />
          </Box>
          <Button type="submit" variant="contained" disabled={saving}>{saving ? 'Kaydediliyor…' : 'Kaydet'}</Button>
        </Box>
        <Box>
          <Typography variant="h4" component="h2" sx={{ mb: 2 }}>Ürün Sorularım</Typography>
          {questions.error && <Alert severity="error">{questions.error}</Alert>}
          {questions.data?.length === 0 && <Typography color="text.secondary">Henüz bir ürün sorusu sormadınız.</Typography>}
          {questions.data?.map((q) => (
            <Box key={q.id} sx={{ py: 2, borderBottom: `1px solid ${brand.border}` }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1, mb: 0.5 }}>
                <Typography component={RouterLink} to={`/urun/${q.productId}`} sx={{ color: brand.brown, fontWeight: 600, textDecoration: 'none' }}>{q.productName}</Typography>
                <Chip size="small" variant="outlined" color={q.status === 'ANSWERED' ? 'success' : 'warning'} label={q.status === 'ANSWERED' ? 'Yanıtlandı' : 'Yanıt bekleniyor'} />
              </Box>
              <Typography>S: {q.question}</Typography>
              {q.answer && <Typography color="text.secondary">C: {q.answer}</Typography>}
            </Box>
          ))}
        </Box>
      </Box>
    </PageContainer>
  )
}
