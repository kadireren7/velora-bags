import Visibility from '@mui/icons-material/Visibility'
import VisibilityOff from '@mui/icons-material/VisibilityOff'
import { Alert, Box, Button, IconButton, InputAdornment, Link, TextField, Typography } from '@mui/material'
import { useState, type FormEvent } from 'react'
import { Link as RouterLink, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useNotify } from '../context/SnackbarContext'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { ApiError } from '../services/api'
import { brand } from '../theme/theme'

function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, minHeight: { md: 'calc(100vh - 120px)' } }}>
      <Box sx={{ display: { xs: 'none', md: 'block' }, backgroundImage: 'url(/images/banners/hero-2.jpg)', backgroundSize: 'cover', backgroundPosition: 'center' }} role="img" aria-label="Beyaz deri çanta" />
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', px: 2, py: { xs: 6, md: 8 }, bgcolor: brand.cream }}>
        <Box sx={{ width: '100%', maxWidth: 420 }}>
          <Typography variant="h2" component="h1">{title}</Typography>
          <Typography color="text.secondary" sx={{ mb: 4 }}>{subtitle}</Typography>
          {children}
        </Box>
      </Box>
    </Box>
  )
}

function PasswordField(props: { label: string; value: string; onChange: (v: string) => void; error?: string; autoComplete: string }) {
  const [show, setShow] = useState(false)
  return (
    <TextField label={props.label} type={show ? 'text' : 'password'} value={props.value} onChange={(e) => props.onChange(e.target.value)}
      error={Boolean(props.error)} helperText={props.error} autoComplete={props.autoComplete} required
      slotProps={{ input: { endAdornment: (
        <InputAdornment position="end">
          <IconButton aria-label={show ? 'Parolayı gizle' : 'Parolayı göster'} onClick={() => setShow(!show)} edge="end">
            {show ? <VisibilityOff /> : <Visibility />}
          </IconButton>
        </InputAdornment>
      ) } }} />
  )
}

export function LoginPage() {
  useDocumentTitle('Giriş Yap')
  const { login, user } = useAuth()
  const notify = useNotify()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const redirect = params.get('redirect')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState('')
  const [loading, setLoading] = useState(false)

  if (user) return <Navigate to={redirect ?? '/'} replace />

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const next: Record<string, string> = {}
    if (!/^\S+@\S+\.\S+$/.test(email)) next.email = 'Geçerli bir e-posta adresi girin.'
    if (!password) next.password = 'Parola zorunludur.'
    setErrors(next)
    if (Object.keys(next).length) return
    setLoading(true)
    setFormError('')
    try {
      const u = await login(email.trim(), password)
      notify(`Hoş geldiniz, ${u.fullName.split(' ')[0]}!`)
      navigate(redirect ?? (u.role === 'ADMIN' ? '/admin' : '/'), { replace: true })
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : 'Giriş yapılamadı.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell title="Giriş Yap" subtitle="Siparişlerinizi takip etmek ve alışverişe devam etmek için hesabınıza giriş yapın.">
      <Box component="form" onSubmit={submit} noValidate sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
        {formError && <Alert severity="error">{formError}</Alert>}
        <TextField label="E-posta" type="email" value={email} onChange={(e) => setEmail(e.target.value)} error={Boolean(errors.email)}
          helperText={errors.email} autoComplete="email" required />
        <PasswordField label="Parola" value={password} onChange={setPassword} error={errors.password} autoComplete="current-password" />
        <Button type="submit" variant="contained" color="secondary" size="large" disabled={loading}>{loading ? 'Giriş yapılıyor…' : 'Giriş Yap'}</Button>
        <Typography sx={{ textAlign: 'center' }} variant="body2">
          Hesabınız yok mu? <Link component={RouterLink} to={`/kayit${redirect ? `?redirect=${encodeURIComponent(redirect)}` : ''}`} sx={{ color: brand.brown, fontWeight: 600 }}>Kayıt olun</Link>
        </Typography>
      </Box>
    </AuthShell>
  )
}

export function RegisterPage() {
  useDocumentTitle('Kayıt Ol')
  const { register, user } = useAuth()
  const notify = useNotify()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const redirect = params.get('redirect')
  const [form, setForm] = useState({ fullName: '', email: '', phone: '', password: '', confirm: '' })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState('')
  const [loading, setLoading] = useState(false)

  if (user) return <Navigate to={redirect ?? '/'} replace />
  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [key]: e.target.value })

  const validate = () => {
    const next: Record<string, string> = {}
    if (form.fullName.trim().length < 2) next.fullName = 'Ad soyad en az 2 karakter olmalıdır.'
    if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = 'Geçerli bir e-posta adresi girin.'
    if (form.phone && !/^[0-9+()\s-]{10,20}$/.test(form.phone)) next.phone = 'Geçerli bir telefon numarası girin.'
    if (form.password.length < 8 || !/[A-Za-z]/.test(form.password) || !/\d/.test(form.password)) next.password = 'En az 8 karakter, bir harf ve bir rakam içermelidir.'
    if (form.confirm !== form.password) next.confirm = 'Parolalar eşleşmiyor.'
    return next
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const next = validate()
    setErrors(next)
    if (Object.keys(next).length) return
    setLoading(true)
    setFormError('')
    try {
      await register({ fullName: form.fullName.trim(), email: form.email.trim(), phone: form.phone.trim(), password: form.password })
      notify('Hesabınız oluşturuldu. Hoş geldiniz!')
      navigate(redirect ?? '/', { replace: true })
    } catch (err) {
      if (err instanceof ApiError) {
        setFormError(err.message)
        if (err.fieldErrors) setErrors(err.fieldErrors)
      } else setFormError('Kayıt oluşturulamadı.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell title="Kayıt Ol" subtitle="VELORA ailesine katılın, siparişlerinizi ve favorilerinizi tek yerden yönetin.">
      <Box component="form" onSubmit={submit} noValidate sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
        {formError && <Alert severity="error">{formError}</Alert>}
        <TextField label="Ad Soyad" value={form.fullName} onChange={set('fullName')} error={Boolean(errors.fullName)} helperText={errors.fullName} autoComplete="name" required />
        <TextField label="E-posta" type="email" value={form.email} onChange={set('email')} error={Boolean(errors.email)} helperText={errors.email} autoComplete="email" required />
        <TextField label="Telefon (isteğe bağlı)" type="tel" value={form.phone} onChange={set('phone')} error={Boolean(errors.phone)} helperText={errors.phone} autoComplete="tel" />
        <PasswordField label="Parola" value={form.password} onChange={(v) => setForm({ ...form, password: v })} error={errors.password} autoComplete="new-password" />
        <PasswordField label="Parola (tekrar)" value={form.confirm} onChange={(v) => setForm({ ...form, confirm: v })} error={errors.confirm} autoComplete="new-password" />
        <Button type="submit" variant="contained" color="secondary" size="large" disabled={loading}>{loading ? 'Kaydediliyor…' : 'Hesap Oluştur'}</Button>
        <Typography sx={{ textAlign: 'center' }} variant="body2">
          Zaten hesabınız var mı? <Link component={RouterLink} to="/giris" sx={{ color: brand.brown, fontWeight: 600 }}>Giriş yapın</Link>
        </Typography>
      </Box>
    </AuthShell>
  )
}
