import { Box, Skeleton, Typography } from '@mui/material'
import { Link as RouterLink } from 'react-router-dom'
import { ErrorState, PageBreadcrumbs, PageContainer } from '../components/ui'
import { useApi } from '../hooks/useApi'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { productService } from '../services'
import { brand } from '../theme/theme'

/** Lists every category (collection) from the database as an editorial grid. */
export function CollectionsPage() {
  useDocumentTitle('Koleksiyonlar')
  const { data, loading, error, reload } = useApi(() => productService.categories(), [])
  return (
    <PageContainer>
      <PageBreadcrumbs items={[{ label: 'Koleksiyonlar' }]} />
      <Typography variant="h2" component="h1">Koleksiyonlar</Typography>
      <Typography color="text.secondary" sx={{ mb: 5, maxWidth: 560 }}>Her stile ve her ana uygun, özenle bir araya getirilmiş çanta koleksiyonlarımızı keşfedin.</Typography>
      {error && <ErrorState message={error} onRetry={reload} />}
      <Box sx={{ display: 'grid', gap: { xs: 4, md: 5 }, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}>
        {loading && [0, 1, 2, 3].map((i) => <Skeleton key={i} variant="rectangular" height={360} />)}
        {data?.map((c, i) => (
          <Box key={c.id} component={RouterLink} to={`/magaza?category=${c.slug}`} sx={{ textDecoration: 'none', color: 'inherit', '&:hover img': { transform: 'scale(1.04)' } }}>
            <Box sx={{ overflow: 'hidden', aspectRatio: i % 3 === 0 ? '4 / 3' : '4 / 3', bgcolor: brand.cream }}>
              <Box component="img" src={c.imageUrl ?? ''} alt={c.name} loading="lazy" sx={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform .7s ease' }} />
            </Box>
            <Typography variant="overline" color="primary" component="p" sx={{ mt: 2 }}>Koleksiyon 0{i + 1}</Typography>
            <Typography variant="h4" component="h2">{c.name}</Typography>
            <Typography color="text.secondary">{c.description}</Typography>
          </Box>
        ))}
      </Box>
    </PageContainer>
  )
}
