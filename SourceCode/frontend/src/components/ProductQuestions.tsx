import ForumOutlinedIcon from '@mui/icons-material/ForumOutlined'
import { Alert, Box, Button, Chip, Skeleton, TextField, Typography } from '@mui/material'
import { useState, type FormEvent } from 'react'
import { Link as RouterLink, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useNotify } from '../context/SnackbarContext'
import { useApi } from '../hooks/useApi'
import { questionService } from '../services'
import { ApiError } from '../services/api'
import { brand } from '../theme/theme'
import { formatDateTime } from '../utils/format'
import { ErrorState } from './ui'

/**
 * Product Q&A. Customers ask questions (saved as PENDING in PostgreSQL),
 * the admin answers them in the admin panel and the answer appears here.
 */
export function ProductQuestions({ productId }: { productId: number }) {
  const { user, isAdmin } = useAuth()
  const notify = useNotify()
  const location = useLocation()
  const { data, setData, loading, error, reload } = useApi(() => questionService.forProduct(productId), [productId, user?.id])
  const [text, setText] = useState('')
  const [sending, setSending] = useState(false)
  const [fieldError, setFieldError] = useState('')

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (text.trim().length < 5) {
      setFieldError('Sorunuz en az 5 karakter olmalıdır.')
      return
    }
    setSending(true)
    setFieldError('')
    try {
      const created = await questionService.ask(productId, text.trim())
      setData([created, ...(data ?? [])])
      setText('')
      notify('Sorunuz gönderildi. Yanıtlandığında burada görünecek.')
    } catch (err) {
      const msg = err instanceof ApiError ? (err.fieldErrors?.question ?? err.message) : 'Soru gönderilemedi.'
      setFieldError(msg)
    } finally {
      setSending(false)
    }
  }

  return (
    <Box component="section" aria-labelledby="qa-title" sx={{ mt: { xs: 6, md: 10 } }}>
      <Typography id="qa-title" variant="h3" component="h2" sx={{ mb: 1 }}>Ürün Soru & Cevap</Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>Merak ettiklerinizi sorun, ekibimiz en kısa sürede yanıtlasın.</Typography>

      <Box sx={{ display: 'grid', gap: 4, gridTemplateColumns: { xs: '1fr', md: '5fr 7fr' }, alignItems: 'start' }}>
        <Box sx={{ bgcolor: brand.cream, p: { xs: 2.5, md: 3.5 } }}>
          {user && !isAdmin ? (
            <Box component="form" onSubmit={submit} noValidate>
              <TextField label="Sorunuz" multiline minRows={4} value={text} onChange={(e) => setText(e.target.value)}
                placeholder="Örn. Bu çantanın içine tablet sığar mı?" error={Boolean(fieldError)} helperText={fieldError || `${text.length}/1000`}
                slotProps={{ htmlInput: { maxLength: 1000 } }} />
              <Button type="submit" variant="contained" disabled={sending} sx={{ mt: 2 }} fullWidth>
                {sending ? 'Gönderiliyor…' : 'Soruyu Gönder'}
              </Button>
            </Box>
          ) : user && isAdmin ? (
            <Alert severity="info">Soruları yanıtlamak için <RouterLink to="/admin/sorular">Yönetim Paneli → Ürün Soruları</RouterLink> sayfasını kullanın.</Alert>
          ) : (
            <Box>
              <Typography sx={{ mb: 2 }}>Soru sormak için giriş yapmanız gerekiyor.</Typography>
              <Button variant="outlined" component={RouterLink} to={`/giris?redirect=${encodeURIComponent(location.pathname)}`}>Giriş Yap</Button>
            </Box>
          )}
        </Box>

        <Box>
          {loading && [0, 1].map((i) => <Skeleton key={i} height={90} />)}
          {error && <ErrorState message={error} onRetry={reload} />}
          {!loading && !error && data?.length === 0 && (
            <Box sx={{ textAlign: 'center', py: 4, color: 'text.secondary' }}>
              <ForumOutlinedIcon sx={{ fontSize: 36, color: brand.brown }} />
              <Typography>Bu ürün için henüz soru sorulmadı. İlk soruyu siz sorun.</Typography>
            </Box>
          )}
          {data?.map((q) => (
            <Box key={q.id} sx={{ py: 2.5, borderBottom: `1px solid ${brand.border}` }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1, flexWrap: 'wrap', mb: 0.5 }}>
                <Typography variant="body2" color="text.secondary">{q.userName}{q.mine && ' (siz)'} · {formatDateTime(q.createdAt)}</Typography>
                {q.status === 'PENDING'
                  ? <Chip size="small" label="Yanıt bekleniyor" color="warning" variant="outlined" />
                  : <Chip size="small" label="Yanıtlandı" color="success" variant="outlined" />}
              </Box>
              <Typography sx={{ fontWeight: 500 }}>S: {q.question}</Typography>
              {q.answer && (
                <Box sx={{ mt: 1.5, pl: 2, borderLeft: `2px solid ${brand.brown}` }}>
                  <Typography>C: {q.answer}</Typography>
                  <Typography variant="caption" color="text.secondary">{q.answeredBy} · {q.answeredAt && formatDateTime(q.answeredAt)}</Typography>
                </Box>
              )}
            </Box>
          ))}
        </Box>
      </Box>
    </Box>
  )
}
