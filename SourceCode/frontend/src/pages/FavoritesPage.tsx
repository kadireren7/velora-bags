import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder'
import { Button, Typography } from '@mui/material'
import { Link as RouterLink } from 'react-router-dom'
import { ProductGrid } from '../components/ProductCard'
import { EmptyState, ErrorState, PageBreadcrumbs, PageContainer } from '../components/ui'
import { useShop } from '../context/ShopContext'
import { useApi } from '../hooks/useApi'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { favoriteService } from '../services'

export function FavoritesPage() {
  useDocumentTitle('Favorilerim')
  const { favoriteIds } = useShop()
  const { data, loading, error, reload } = useApi(() => favoriteService.list(), [])
  // hide products that were just removed with the heart button
  const products = (data ?? []).filter((p) => favoriteIds.has(p.id))

  return (
    <PageContainer>
      <PageBreadcrumbs items={[{ label: 'Favorilerim' }]} />
      <Typography variant="h2" component="h1" sx={{ mb: 4 }}>Favorilerim</Typography>
      {error && <ErrorState message={error} onRetry={reload} />}
      {!loading && !error && products.length === 0
        ? <EmptyState icon={<FavoriteBorderIcon />} title="Favori listeniz boş" text="Beğendiğiniz ürünlerdeki kalp simgesine dokunarak favorilerinize ekleyin."
            action={<Button variant="contained" component={RouterLink} to="/magaza">Ürünleri Keşfet</Button>} />
        : <ProductGrid products={products} loading={loading} skeletonCount={4} />}
    </PageContainer>
  )
}
