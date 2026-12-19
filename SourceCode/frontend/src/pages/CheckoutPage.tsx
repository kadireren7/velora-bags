import LockOutlinedIcon from '@mui/icons-material/LockOutlined'
import {
  Alert, Box, Button, Divider, FormControl, FormControlLabel, FormLabel, Radio, RadioGroup, TextField, Typography,
} from '@mui/material'
import { useState, type FormEvent } from 'react'
import { Link as RouterLink, Navigate, useNavigate } from 'react-router-dom'
import { PageBreadcrumbs, PageContainer } from '../components/ui'
import { useAuth } from '../context/AuthContext'
import { useShop } from '../context/ShopContext'
import { useNotify } from '../context/SnackbarContext'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { orderService } from '../services'
import { ApiError } from '../services/api'
import { brand } from '../theme/theme'
import type { CheckoutPayload } from '../types'
import { formatPrice } from '../utils/format'
import { Row } from './CartPage'

/**
 * Checkout. Only delivery data is sent; the backend reads products and prices from the database.
 * The payment is a DEMO - no card number or CVV is collected.
 */
export function CheckoutPage() {
  useDocumentTitle('Ödeme')
  const { user } = useAuth()
  const { cart, refreshCart } = useShop()
  const notify = useNotify()
  const navigate = useNavigate()
  const [form, setForm] = useState<CheckoutPayload>({
    fullName: user?.fullName ?? '', email: user?.email ?? '', phone: user?.phone ?? '',
    address: user?.address ?? '', city: user?.city ?? '', district: user?.district ?? '', paymentMethod: 'DEMO_CARD',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (cart && cart.items.length === 0 && !submitting) return <Navigate to="/sepet" replace />

  const set = (key: keyof CheckoutPayload) => (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [key]: e.target.value })

  const validate = () => {
    const e: Record<string, string> = {}
    if (form.fullName.trim().length < 2) e.fullName = 'Ad soyad zorunludur.'
    if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Geçerli bir e-posta adresi girin.'
    if (!/^[0-9+()\s-]{10,20}$/.test(form.phone)) e.phone = 'Geçerli bir telefon numarası girin (en az 10 hane).'
    if (form.address.trim().length < 10) e.address = 'Adres en az 10 karakter olmalıdır.'
    if (!form.city.trim()) e.city = 'Şehir zorunludur.'
    if (!form.district.trim()) e.district = 'İlçe zorunludur.'
    return e
  }

  const submit = async (ev: FormEvent) => {
    ev.preventDefault()
    const e = validate()
    setErrors(e)
    if (Object.keys(e).length) return
    setSubmitting(true)
    setFormError('')
    try {
      const order = await orderService.place(form)
      await refreshCart()
      notify('Siparişiniz başarıyla oluşturuldu.')
      navigate(`/siparis-basarili/${order.id}`, { replace: true })
    } catch (err) {
      if (err instanceof ApiError) {
        setFormError(err.message)
        if (err.fieldErrors) setErrors(err.fieldErrors)
      } else setFormError('Sipariş oluşturulamadı.')
      await refreshCart().catch(() => {})
      setSubmitting(false)
    }
  }

  return (
    <PageContainer>
      <PageBreadcrumbs items={[{ label: 'Sepetim', to: '/sepet' }, { label: 'Ödeme' }]} />
      <Typography variant="h2" component="h1" sx={{ mb: 4 }}>Ödeme</Typography>
      <Box component="form" onSubmit={submit} noValidate sx={{ display: 'grid', gap: { xs: 4, md: 6 }, gridTemplateColumns: { xs: '1fr', md: '3fr 2fr' }, alignItems: 'start' }}>
        <Box>
          {formError && <Alert severity="error" sx={{ mb: 3 }}>{formError}</Alert>}
          <Typography variant="h4" component="h2" sx={{ mb: 2 }}>Teslimat Bilgileri</Typography>
          <Box sx={{ display: 'grid', gap: 2.5, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}>
            <TextField label="Ad Soyad" value={form.fullName} onChange={set('fullName')} error={!!errors.fullName} helperText={errors.fullName} autoComplete="name" required sx={{ gridColumn: { sm: 'span 2' } }} />
            <TextField label="E-posta" type="email" value={form.email} onChange={set('email')} error={!!errors.email} helperText={errors.email} autoComplete="email" required />
            <TextField label="Telefon" type="tel" value={form.phone} onChange={set('phone')} error={!!errors.phone} helperText={errors.phone} autoComplete="tel" required />
            <TextField label="Teslimat Adresi" value={form.address} onChange={set('address')} error={!!errors.address} helperText={errors.address} autoComplete="street-address" required multiline minRows={2} sx={{ gridColumn: { sm: 'span 2' } }} />
            <TextField label="Şehir" value={form.city} onChange={set('city')} error={!!errors.city} helperText={errors.city} autoComplete="address-level1" required />
            <TextField label="İlçe" value={form.district} onChange={set('district')} error={!!errors.district} helperText={errors.district} autoComplete="address-level2" required />
          </Box>

          <FormControl sx={{ mt: 4, width: '100%' }}>
            <FormLabel id="pay-label" sx={{ mb: 1, color: 'text.primary', fontFamily: '"Cormorant Garamond", serif', fontSize: 28, '&.Mui-focused': { color: 'text.primary' } }}>Ödeme Yöntemi</FormLabel>
            <Alert severity="info" icon={<LockOutlinedIcon />} sx={{ mb: 2 }}>
              Bu bir <b>demo ödeme</b> sistemidir. Gerçek kart bilgisi istenmez, hiçbir ücret tahsil edilmez.
            </Alert>
            <RadioGroup aria-labelledby="pay-label" value={form.paymentMethod} onChange={(e) => setForm({ ...form, paymentMethod: e.target.value as CheckoutPayload['paymentMethod'] })}>
              <FormControlLabel value="DEMO_CARD" control={<Radio />} label="Demo Kart Ödemesi (simülasyon)" sx={{ border: `1px solid ${brand.border}`, m: 0, mb: 1, p: 1 }} />
              <FormControlLabel value="CASH_ON_DELIVERY" control={<Radio />} label="Kapıda Ödeme (demo)" sx={{ border: `1px solid ${brand.border}`, m: 0, p: 1 }} />
            </RadioGroup>
          </FormControl>
        </Box>

        <Box component="aside" aria-label="Sipariş özeti" sx={{ bgcolor: brand.cream, p: { xs: 3, md: 4 }, position: { md: 'sticky' }, top: { md: 110 } }}>
          <Typography variant="h4" component="h2" sx={{ mb: 2 }}>Sipariş Özeti</Typography>
          {cart?.items.map((i) => (
            <Box key={i.id} sx={{ display: 'flex', gap: 2, mb: 2, alignItems: 'center' }}>
              <Box component="img" src={i.imageUrl ?? ''} alt={i.productName} sx={{ width: 56, height: 70, objectFit: 'cover' }} />
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography sx={{ fontWeight: 500 }} noWrap>{i.productName}</Typography>
                <Typography variant="body2" color="text.secondary">{i.quantity} × {formatPrice(i.unitPrice)}</Typography>
              </Box>
              <Typography>{formatPrice(i.lineTotal)}</Typography>
            </Box>
          ))}
          <Divider sx={{ my: 2 }} />
          {cart && <>
            <Row label="Ara toplam" value={formatPrice(cart.subtotal)} />
            <Row label="Kargo" value={cart.shippingFee === 0 ? 'Ücretsiz' : formatPrice(cart.shippingFee)} />
            <Divider sx={{ my: 2 }} />
            <Row label="Toplam" value={formatPrice(cart.total)} bold />
          </>}
          <Button type="submit" fullWidth variant="contained" color="secondary" size="large" disabled={submitting || !cart} sx={{ mt: 3 }}>
            {submitting ? 'Sipariş oluşturuluyor…' : 'Siparişi Tamamla'}
          </Button>
          <Button fullWidth component={RouterLink} to="/sepet" color="inherit" sx={{ mt: 1 }}>Sepete Dön</Button>
        </Box>
      </Box>
    </PageContainer>
  )
}
