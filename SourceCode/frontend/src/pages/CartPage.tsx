import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlined'
import LocalMallOutlinedIcon from '@mui/icons-material/LocalMallOutlined'
import { Box, Button, Divider, IconButton, Typography } from '@mui/material'
import { useState } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import { ConfirmDialog, EmptyState, PageBreadcrumbs, PageContainer, QuantitySelector } from '../components/ui'
import { useAuth } from '../context/AuthContext'
import { useShop } from '../context/ShopContext'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { brand } from '../theme/theme'
import type { CartItem } from '../types'
import { formatPrice } from '../utils/format'

export function CartPage() {
  useDocumentTitle('Sepetim')
  const { user } = useAuth()
  const { cart, updateQuantity, removeItem } = useShop()
  const [toRemove, setToRemove] = useState<CartItem | null>(null)

  if (!user) {
    return (
      <PageContainer>
        <EmptyState icon={<LocalMallOutlinedIcon />} title="Sepetinizi görmek için giriş yapın" text="Sepetiniz hesabınıza kaydedilir, böylece istediğiniz cihazdan alışverişe devam edebilirsiniz."
          action={<Button variant="contained" component={RouterLink} to="/giris?redirect=/sepet">Giriş Yap</Button>} />
      </PageContainer>
    )
  }

  const items = cart?.items ?? []
  return (
    <PageContainer>
      <PageBreadcrumbs items={[{ label: 'Sepetim' }]} />
      <Typography variant="h2" component="h1" sx={{ mb: 4 }}>Sepetim</Typography>
      {items.length === 0 ? (
        <EmptyState icon={<LocalMallOutlinedIcon />} title="Sepetiniz boş" text="Beğendiğiniz ürünleri sepetinize ekleyerek alışverişe başlayın."
          action={<Button variant="contained" component={RouterLink} to="/magaza">Alışverişe Başla</Button>} />
      ) : (
        <Box sx={{ display: 'grid', gap: { xs: 4, md: 6 }, gridTemplateColumns: { xs: '1fr', md: '2fr 1fr' }, alignItems: 'start' }}>
          <Box>
            {items.map((item) => (
              <Box key={item.id} sx={{ display: 'flex', gap: { xs: 2, sm: 3 }, py: 3, borderBottom: `1px solid ${brand.border}` }}>
                <Box component={RouterLink} to={`/urun/${item.productId}/${item.productSlug}`} sx={{ flexShrink: 0 }}>
                  <Box component="img" src={item.imageUrl ?? ''} alt={item.productName} loading="lazy" sx={{ width: { xs: 90, sm: 120 }, aspectRatio: '4 / 5', objectFit: 'cover', bgcolor: brand.cream }} />
                </Box>
                <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 1 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1 }}>
                    <Box>
                      <Typography variant="h5" component="h2">{item.productName}</Typography>
                      {item.color && <Typography variant="body2" color="text.secondary">Renk: {item.color}</Typography>}
                      <Typography variant="body2" color="text.secondary">Birim fiyat: {formatPrice(item.unitPrice)}</Typography>
                    </Box>
                    <IconButton aria-label={`${item.productName} sepetten çıkar`} onClick={() => setToRemove(item)}><DeleteOutlineIcon /></IconButton>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 'auto', flexWrap: 'wrap', gap: 1 }}>
                    <QuantitySelector size="small" value={item.quantity} max={item.availableStock} onChange={(q) => updateQuantity(item.id, q)} />
                    <Typography sx={{ fontWeight: 600, fontSize: 18 }}>{formatPrice(item.lineTotal)}</Typography>
                  </Box>
                  {item.quantity >= item.availableStock && <Typography variant="caption" color="warning.main">Stoktaki maksimum adede ulaştınız.</Typography>}
                </Box>
              </Box>
            ))}
          </Box>
          <Box component="aside" aria-label="Sipariş özeti" sx={{ bgcolor: brand.cream, p: { xs: 3, md: 4 }, position: { md: 'sticky' }, top: { md: 110 } }}>
            <Typography variant="h4" component="h2" sx={{ mb: 3 }}>Sipariş Özeti</Typography>
            <Row label={`Ara toplam (${cart!.totalQuantity} ürün)`} value={formatPrice(cart!.subtotal)} />
            <Row label="Kargo" value={cart!.shippingFee === 0 ? 'Ücretsiz' : formatPrice(cart!.shippingFee)} />
            {cart!.shippingFee > 0 && <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>{formatPrice(cart!.freeShippingThreshold)} üzeri kargo ücretsiz.</Typography>}
            <Divider sx={{ my: 2 }} />
            <Row label="Toplam" value={formatPrice(cart!.total)} bold />
            <Button fullWidth variant="contained" color="secondary" size="large" component={RouterLink} to="/odeme" sx={{ mt: 3 }}>Ödemeye Geç</Button>
            <Button fullWidth component={RouterLink} to="/magaza" sx={{ mt: 1 }} color="inherit">Alışverişe Devam Et</Button>
          </Box>
        </Box>
      )}
      <ConfirmDialog open={Boolean(toRemove)} title="Ürünü sepetten çıkar" text={`"${toRemove?.productName}" sepetinizden çıkarılsın mı?`}
        confirmLabel="Çıkar" danger onClose={() => setToRemove(null)} onConfirm={() => { if (toRemove) removeItem(toRemove.id); setToRemove(null) }} />
    </PageContainer>
  )
}

export function Row({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1, gap: 2 }}>
      <Typography sx={{ fontWeight: bold ? 600 : 400 }} color={bold ? 'text.primary' : 'text.secondary'}>{label}</Typography>
      <Typography sx={{ fontWeight: bold ? 600 : 400, fontSize: bold ? 18 : undefined }}>{value}</Typography>
    </Box>
  )
}
