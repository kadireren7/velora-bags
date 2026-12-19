import FavoriteIcon from '@mui/icons-material/Favorite'
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder'
import { Box, Button, IconButton, Skeleton, Tooltip, Typography } from '@mui/material'
import { useState } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import { useShop } from '../context/ShopContext'
import { brand } from '../theme/theme'
import type { Product } from '../types'
import { formatPrice } from '../utils/format'

/** Product card used in every product grid (home page, store, favorites, similar products). */
export function ProductCard({ product }: { product: Product }) {
  const { addToCart, favoriteIds, toggleFavorite } = useShop()
  const [adding, setAdding] = useState(false)
  const isFav = favoriteIds.has(product.id)
  const url = `/urun/${product.id}/${product.slug}`

  const handleAdd = async () => {
    setAdding(true)
    await addToCart(product.id, 1)
    setAdding(false)
  }

  return (
    <Box component="article" sx={{ position: 'relative', '&:hover .pc-img': { transform: 'scale(1.04)' }, '&:hover .pc-add': { opacity: 1, transform: 'none' } }}>
      <Box sx={{ position: 'relative', aspectRatio: '4 / 5', overflow: 'hidden', bgcolor: brand.cream }}>
        <RouterLink to={url} aria-label={`${product.name} ürün detayı`}>
          <Box component="img" className="pc-img" src={product.images[0]} alt={product.name} loading="lazy" decoding="async"
            sx={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform .6s ease', opacity: product.inStock ? 1 : 0.6 }} />
        </RouterLink>

        <Box sx={{ position: 'absolute', top: 10, left: 10, display: 'flex', flexDirection: 'column', gap: 0.75 }}>
          {product.newSeason && <Badge bg={brand.text}>Yeni</Badge>}
          {product.discountPercent && <Badge bg={brand.brown}>{`%${product.discountPercent} İndirim`}</Badge>}
          {!product.inStock && <Badge bg="#9E9E9E">Tükendi</Badge>}
        </Box>

        <Tooltip title={isFav ? 'Favorilerden çıkar' : 'Favorilere ekle'}>
          <IconButton onClick={() => toggleFavorite(product.id)} aria-pressed={isFav}
            aria-label={isFav ? `${product.name} favorilerden çıkar` : `${product.name} favorilere ekle`}
            sx={{ position: 'absolute', top: 6, right: 6, bgcolor: 'rgba(255,255,255,.85)', '&:hover': { bgcolor: '#fff' }, width: 38, height: 38 }}>
            {isFav ? <FavoriteIcon fontSize="small" sx={{ color: brand.brown }} /> : <FavoriteBorderIcon fontSize="small" />}
          </IconButton>
        </Tooltip>

        <Button className="pc-add" fullWidth variant="contained" color="secondary" disabled={!product.inStock || adding}
          onClick={handleAdd}
          sx={{ position: 'absolute', left: 0, right: 0, bottom: 0, py: 1.4, opacity: { xs: 1, md: 0 }, transform: { md: 'translateY(8px)' },
            transition: 'opacity .3s ease, transform .3s ease', '&:focus-visible': { opacity: 1, transform: 'none' },
            display: { xs: 'none', sm: 'flex' }, '&.Mui-disabled': { bgcolor: 'rgba(28,28,28,.55)', color: '#fff' } }}>
          {product.inStock ? (adding ? 'Ekleniyor…' : 'Sepete Ekle') : 'Stokta Yok'}
        </Button>
      </Box>

      <Box sx={{ pt: 1.75 }}>
        <Typography variant="caption" color="text.secondary" sx={{ letterSpacing: '0.1em', textTransform: 'uppercase' }}>
          {product.category.name}
        </Typography>
        <Typography component={RouterLink} to={url} variant="h6"
          sx={{ display: 'block', textDecoration: 'none', color: 'text.primary', mt: 0.25, lineHeight: 1.25, '&:hover': { color: brand.brown } }}>
          {product.name}
        </Typography>
        <Box sx={{ display: 'flex', gap: 1, alignItems: 'baseline', mt: 0.5, flexWrap: 'wrap' }}>
          <Typography sx={{ fontWeight: 600 }} color={product.compareAtPrice ? brand.brown : 'text.primary'}>{formatPrice(product.price)}</Typography>
          {product.compareAtPrice && (
            <Typography variant="body2" color="text.secondary" sx={{ textDecoration: 'line-through' }}
              aria-label={`Eski fiyat ${formatPrice(product.compareAtPrice)}`}>
              {formatPrice(product.compareAtPrice)}
            </Typography>
          )}
        </Box>
        {product.inStock && product.stock <= 5 && (
          <Typography variant="caption" color="warning.main">Son {product.stock} ürün</Typography>
        )}
        <Button size="small" variant="outlined" fullWidth disabled={!product.inStock || adding} onClick={handleAdd}
          sx={{ mt: 1, display: { xs: 'flex', sm: 'none' }, fontSize: 11, letterSpacing: '0.08em' }}>
          {product.inStock ? 'Sepete Ekle' : 'Stokta Yok'}
        </Button>
      </Box>
    </Box>
  )
}

function Badge({ children, bg }: { children: string; bg: string }) {
  return (
    <Box component="span" sx={{ bgcolor: bg, color: '#fff', fontSize: 10.5, letterSpacing: '0.12em', textTransform: 'uppercase',
      px: 1, py: 0.4, fontWeight: 500, width: 'fit-content' }}>
      {children}
    </Box>
  )
}

export function ProductCardSkeleton() {
  return (
    <Box aria-hidden>
      <Skeleton variant="rectangular" sx={{ aspectRatio: '4 / 5', height: 'auto' }} />
      <Skeleton width="40%" sx={{ mt: 1.5 }} />
      <Skeleton width="80%" height={28} />
      <Skeleton width="30%" />
    </Box>
  )
}

/** Responsive grid: 2 columns on mobile, 3 on tablet, 4 on desktop. */
export function ProductGrid({ products, loading, skeletonCount = 8 }: { products: Product[]; loading?: boolean; skeletonCount?: number }) {
  return (
    <Box sx={{ display: 'grid', gap: { xs: '28px 12px', sm: '36px 20px', md: '44px 24px' },
      gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', sm: 'repeat(3, minmax(0, 1fr))', md: 'repeat(4, minmax(0, 1fr))' } }}>
      {loading
        ? Array.from({ length: skeletonCount }).map((_, i) => <ProductCardSkeleton key={i} />)
        : products.map((p) => <ProductCard key={p.id} product={p} />)}
    </Box>
  )
}
