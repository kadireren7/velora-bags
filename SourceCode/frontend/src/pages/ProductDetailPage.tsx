import FavoriteIcon from '@mui/icons-material/Favorite'
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder'
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined'
import { Box, Button, Divider, Skeleton, Typography } from '@mui/material'
import { useEffect, useState } from 'react'
import { Link as RouterLink, useParams } from 'react-router-dom'
import { ProductGrid } from '../components/ProductCard'
import { ProductQuestions } from '../components/ProductQuestions'
import { EmptyState, ErrorState, PageBreadcrumbs, PageContainer, QuantitySelector, StockLabel } from '../components/ui'
import { useShop } from '../context/ShopContext'
import { useApi } from '../hooks/useApi'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { productService } from '../services'
import { brand } from '../theme/theme'
import { formatPrice } from '../utils/format'

export function ProductDetailPage() {
  const id = Number(useParams().id)
  const { data: product, loading, error, reload } = useApi(() => productService.get(id), [id])
  const similar = useApi(() => productService.similar(id), [id])
  const { addToCart, favoriteIds, toggleFavorite, cart } = useShop()
  const [activeImage, setActiveImage] = useState(0)
  const [quantity, setQuantity] = useState(1)
  const [adding, setAdding] = useState(false)
  useDocumentTitle(product?.name ?? 'Ürün')
  useEffect(() => { setActiveImage(0); setQuantity(1) }, [id])

  if (loading) {
    return (
      <PageContainer>
        <Box sx={{ display: 'grid', gap: 6, gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' } }}>
          <Skeleton variant="rectangular" sx={{ aspectRatio: '4 / 5', height: 'auto' }} />
          <Box><Skeleton width="60%" height={60} /><Skeleton width="30%" height={40} /><Skeleton height={140} /></Box>
        </Box>
      </PageContainer>
    )
  }
  if (error || !product) {
    return (
      <PageContainer>
        {error?.includes('bulunamadı')
          ? <EmptyState title="Ürün bulunamadı" text="Aradığınız ürün yayından kaldırılmış olabilir." action={<Button variant="contained" component={RouterLink} to="/magaza">Mağazaya Dön</Button>} />
          : <ErrorState message={error ?? 'Ürün yüklenemedi.'} onRetry={reload} />}
      </PageContainer>
    )
  }

  // quantity can never exceed the real stock (minus what is already in the cart)
  const inCart = cart?.items.find((i) => i.productId === product.id)?.quantity ?? 0
  const maxQty = Math.max(product.stock - inCart, 0)
  const isFav = favoriteIds.has(product.id)

  const handleAdd = async () => {
    setAdding(true)
    if (await addToCart(product.id, quantity)) setQuantity(1)
    setAdding(false)
  }

  return (
    <PageContainer>
      <PageBreadcrumbs items={[{ label: 'Mağaza', to: '/magaza' }, { label: product.category.name, to: `/magaza?category=${product.category.slug}` }, { label: product.name }]} />

      <Box sx={{ display: 'grid', gap: { xs: 4, md: 8 }, gridTemplateColumns: { xs: '1fr', md: '1.1fr 1fr' }, alignItems: 'start' }}>
        {/* gallery */}
        <Box sx={{ display: 'flex', gap: 2, flexDirection: { xs: 'column-reverse', sm: 'row' } }}>
          {product.images.length > 1 && (
            <Box sx={{ display: 'flex', flexDirection: { xs: 'row', sm: 'column' }, gap: 1.5 }} role="tablist" aria-label="Ürün görselleri">
              {product.images.map((img, i) => (
                <Box key={img} component="button" role="tab" aria-selected={i === activeImage} aria-label={`Görsel ${i + 1}`} onClick={() => setActiveImage(i)}
                  sx={{ p: 0, border: `1px solid ${i === activeImage ? brand.text : brand.border}`, cursor: 'pointer', width: 76, height: 95, bgcolor: brand.cream, flexShrink: 0 }}>
                  <Box component="img" src={img} alt="" loading="lazy" sx={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </Box>
              ))}
            </Box>
          )}
          <Box sx={{ flex: 1, position: 'relative', bgcolor: brand.cream, aspectRatio: '4 / 5', overflow: 'hidden' }}>
            <Box component="img" key={product.images[activeImage]} src={product.images[activeImage]} alt={`${product.name} - görsel ${activeImage + 1}`}
              sx={{ width: '100%', height: '100%', objectFit: 'cover', animation: 'fade .4s ease', '@keyframes fade': { from: { opacity: 0.4 }, to: { opacity: 1 } } }} />
            {product.discountPercent && (
              <Box sx={{ position: 'absolute', top: 16, left: 16, bgcolor: brand.brown, color: '#fff', px: 1.5, py: 0.5, fontSize: 12, letterSpacing: '0.1em' }}>
                %{product.discountPercent} İNDİRİM
              </Box>
            )}
          </Box>
        </Box>

        {/* info */}
        <Box sx={{ position: { md: 'sticky' }, top: { md: 110 } }}>
          <Typography variant="overline" color="text.secondary">{product.category.name}{product.newSeason && ' · Yeni Sezon'}</Typography>
          <Typography variant="h2" component="h1" sx={{ mt: 0.5 }}>{product.name}</Typography>
          <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'baseline', my: 2 }}>
            <Typography sx={{ fontSize: 26, fontWeight: 500, color: product.compareAtPrice ? brand.brown : 'text.primary' }}>{formatPrice(product.price)}</Typography>
            {product.compareAtPrice && <Typography color="text.secondary" sx={{ textDecoration: 'line-through' }}>{formatPrice(product.compareAtPrice)}</Typography>}
          </Box>
          <StockLabel stock={product.stock} />
          <Typography color="text.secondary" sx={{ my: 3 }}>{product.description}</Typography>

          <Box component="dl" sx={{ display: 'grid', gridTemplateColumns: 'auto 1fr', columnGap: 3, rowGap: 1, m: 0, mb: 3, '& dt': { color: 'text.secondary', fontSize: 14 }, '& dd': { m: 0, fontSize: 14 } }}>
            {product.color && <><dt>Renk</dt><dd>{product.color}</dd></>}
            {product.material && <><dt>Malzeme</dt><dd>{product.material}</dd></>}
            {product.dimensions && <><dt>Ölçüler</dt><dd>{product.dimensions}</dd></>}
            <dt>Stok</dt><dd>{product.stock} adet</dd>
          </Box>

          {product.inStock ? (
            <>
              <Typography variant="subtitle2" component="p" sx={{ mb: 1 }}>Adet</Typography>
              <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
                <QuantitySelector value={Math.min(quantity, Math.max(maxQty, 1))} max={maxQty} onChange={setQuantity} disabled={maxQty === 0} />
                <Button variant="contained" color="secondary" size="large" sx={{ flex: 1, minWidth: 180 }} disabled={adding || maxQty === 0} onClick={handleAdd}>
                  {maxQty === 0 ? 'Stoktaki tüm adetler sepette' : adding ? 'Ekleniyor…' : 'Sepete Ekle'}
                </Button>
                <Button variant="outlined" size="large" onClick={() => toggleFavorite(product.id)} aria-pressed={isFav}
                  aria-label={isFav ? 'Favorilerden çıkar' : 'Favorilere ekle'} sx={{ px: 2, minWidth: 56 }}>
                  {isFav ? <FavoriteIcon sx={{ color: brand.brown }} /> : <FavoriteBorderIcon />}
                </Button>
              </Box>
              {inCart > 0 && <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>Sepetinizde bu üründen {inCart} adet var.</Typography>}
            </>
          ) : (
            <Box sx={{ display: 'flex', gap: 1.5 }}>
              <Button variant="contained" disabled size="large" sx={{ flex: 1 }}>Stokta Yok</Button>
              <Button variant="outlined" size="large" onClick={() => toggleFavorite(product.id)} aria-label="Favorilere ekle">
                {isFav ? <FavoriteIcon sx={{ color: brand.brown }} /> : <FavoriteBorderIcon />}
              </Button>
            </Box>
          )}

          <Divider sx={{ my: 3 }} />
          <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center', color: 'text.secondary' }}>
            <LocalShippingOutlinedIcon sx={{ color: brand.brown }} />
            <Typography variant="body2">1.500 ₺ üzeri ücretsiz kargo · 1-3 iş gününde kargoda · 14 gün kolay iade</Typography>
          </Box>
        </Box>
      </Box>

      <ProductQuestions productId={product.id} />

      {(similar.data?.length ?? 0) > 0 && (
        <Box component="section" sx={{ mt: { xs: 8, md: 12 } }} aria-labelledby="similar-title">
          <Typography id="similar-title" variant="h3" component="h2" sx={{ mb: 4 }}>Benzer Ürünler</Typography>
          <ProductGrid products={similar.data ?? []} />
        </Box>
      )}
    </PageContainer>
  )
}
