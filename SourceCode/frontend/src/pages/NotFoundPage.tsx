import { Button } from '@mui/material'
import { Link as RouterLink } from 'react-router-dom'
import { EmptyState, PageContainer } from '../components/ui'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

export function NotFoundPage() {
  useDocumentTitle('Sayfa bulunamadı')
  return (
    <PageContainer>
      <EmptyState title="Sayfa bulunamadı" text="Aradığınız sayfa taşınmış veya hiç var olmamış olabilir."
        action={<Button variant="contained" component={RouterLink} to="/">Anasayfaya Dön</Button>} />
    </PageContainer>
  )
}
