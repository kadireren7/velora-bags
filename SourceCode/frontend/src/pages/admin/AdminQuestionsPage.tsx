import {
  Alert, Box, Button, Card, CardContent, Chip, Dialog, DialogActions, DialogContent, DialogTitle, Skeleton, Tab, Tabs, TextField, Typography,
} from '@mui/material'
import { useState } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import { EmptyState, ErrorState } from '../../components/ui'
import { useNotify } from '../../context/SnackbarContext'
import { useApi } from '../../hooks/useApi'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { AdminPageTitle } from '../../layouts/AdminLayout'
import { adminService } from '../../services'
import { ApiError } from '../../services/api'
import { brand } from '../../theme/theme'
import type { Question, QuestionStatus } from '../../types'
import { formatDateTime } from '../../utils/format'

/** "Kullanıcı Mesajları / Ürün Soruları" tab: list, filter, answer and edit answers. */
export function AdminQuestionsPage() {
  useDocumentTitle('Ürün Soruları')
  const notify = useNotify()
  const [status, setStatus] = useState<QuestionStatus | ''>('PENDING')
  const { data, setData, loading, error, reload } = useApi(() => adminService.questions(status), [status])
  const [selected, setSelected] = useState<Question | null>(null)
  const [answer, setAnswer] = useState('')
  const [answerError, setAnswerError] = useState('')
  const [saving, setSaving] = useState(false)

  const open = (q: Question) => { setSelected(q); setAnswer(q.answer ?? ''); setAnswerError('') }

  const save = async () => {
    if (!selected) return
    if (answer.trim().length < 2) { setAnswerError('Cevap en az 2 karakter olmalıdır.'); return }
    setSaving(true)
    try {
      const updated = await adminService.answer(selected.id, answer.trim())
      // in the "PENDING" tab an answered question disappears from the list
      setData((list) => (list ?? []).flatMap((q) => (q.id !== updated.id ? [q] : status === 'PENDING' ? [] : [updated])))
      notify(selected.answer ? 'Cevap güncellendi.' : 'Soru cevaplandı. Cevap ürün sayfasında yayında.')
      setSelected(null)
    } catch (e) {
      setAnswerError(e instanceof ApiError ? e.message : 'Cevap kaydedilemedi.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <AdminPageTitle title="Ürün Soruları" subtitle="Müşterilerin ürünler hakkında sorduğu sorular" />
      <Tabs value={status} onChange={(_, v) => setStatus(v)} sx={{ mb: 2 }} aria-label="Soru filtresi">
        <Tab value="PENDING" label="Cevap Bekleyenler" />
        <Tab value="ANSWERED" label="Cevaplananlar" />
        <Tab value="" label="Tümü" />
      </Tabs>
      {error && <ErrorState message={error} onRetry={reload} />}
      {loading && [0, 1, 2].map((i) => <Skeleton key={i} variant="rectangular" height={110} sx={{ mb: 2 }} />)}
      {!loading && data?.length === 0 && <EmptyState title="Soru yok" text={status === 'PENDING' ? 'Cevap bekleyen soru bulunmuyor.' : 'Bu filtrede soru yok.'} />}
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {!loading && data?.map((q) => (
          <Card key={q.id}>
            <CardContent sx={{ display: 'flex', gap: 2, alignItems: 'flex-start', flexWrap: { xs: 'wrap', sm: 'nowrap' } }}>
              <Box component="img" src={q.productImageUrl ?? ''} alt="" sx={{ width: 56, height: 70, objectFit: 'cover', flexShrink: 0 }} />
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap', mb: 0.5 }}>
                  <Typography component={RouterLink} to={`/urun/${q.productId}`} target="_blank" sx={{ fontWeight: 600, color: brand.brown, textDecoration: 'none' }}>{q.productName}</Typography>
                  <Chip size="small" variant="outlined" color={q.status === 'PENDING' ? 'warning' : 'success'} label={q.status === 'PENDING' ? 'PENDING' : 'ANSWERED'} />
                </Box>
                <Typography variant="body2" color="text.secondary">{q.userName} ({q.userEmail}) · {formatDateTime(q.createdAt)}</Typography>
                <Typography sx={{ mt: 1 }}>{q.question}</Typography>
                {q.answer && <Box sx={{ mt: 1, pl: 1.5, borderLeft: `2px solid ${brand.brown}` }}><Typography color="text.secondary">{q.answer}</Typography>
                  <Typography variant="caption" color="text.secondary">{q.answeredAt && formatDateTime(q.answeredAt)}</Typography></Box>}
              </Box>
              <Button variant={q.answer ? 'outlined' : 'contained'} onClick={() => open(q)} sx={{ flexShrink: 0 }}>{q.answer ? 'Cevabı Düzenle' : 'Cevapla'}</Button>
            </CardContent>
          </Card>
        ))}
      </Box>

      <Dialog open={Boolean(selected)} onClose={() => setSelected(null)} fullWidth maxWidth="sm" aria-labelledby="answer-title">
        <DialogTitle id="answer-title">{selected?.answer ? 'Cevabı Düzenle' : 'Soruyu Cevapla'}</DialogTitle>
        <DialogContent>
          <Alert severity="info" icon={false} sx={{ mb: 2 }}>
            <Typography sx={{ fontWeight: 600 }} variant="body2">{selected?.productName} · {selected?.userName}</Typography>
            <Typography>{selected?.question}</Typography>
          </Alert>
          <TextField autoFocus label="Cevabınız" multiline minRows={4} value={answer} onChange={(e) => setAnswer(e.target.value)}
            error={Boolean(answerError)} helperText={answerError || 'Cevap, ürün sayfasında herkese açık olarak yayınlanır.'} />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setSelected(null)} color="inherit">Vazgeç</Button>
          <Button variant="contained" onClick={save} disabled={saving}>{saving ? 'Kaydediliyor…' : 'Cevabı Kaydet'}</Button>
        </DialogActions>
      </Dialog>
    </>
  )
}
