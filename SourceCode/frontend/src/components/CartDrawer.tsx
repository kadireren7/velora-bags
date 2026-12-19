import CloseIcon from '@mui/icons-material/Close'
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlined'
import LocalMallOutlinedIcon from '@mui/icons-material/LocalMallOutlined'
import { Box, Button, Divider, Drawer, IconButton, LinearProgress, Typography } from '@mui/material'
import { Link as RouterLink } from 'react-router-dom'
import { useShop } from '../context/ShopContext'
import { brand } from '../theme/theme'
import { formatPrice } from '../utils/format'
import { QuantitySelector } from './ui'

/** Slide-in mini cart opened from the header. */
export function CartDrawer() {
  const { cart, drawerOpen, closeDrawer, updateQuantity, removeItem } = useShop()
  const items = cart?.items ?? []
  const remaining = cart ? Math.max(cart.freeShippingThreshold - cart.subtotal, 0) : 0

  return (
    <Drawer anchor="right" open={drawerOpen} onClose={closeDrawer} slotProps={{ paper: { sx: { width: 'min(420px, 100vw)', display: 'flex' } } }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', px: 3, py: 2 }}>
        <Typography variant="h5" component="h2">Sepetim ({cart?.totalQuantity ?? 0})</Typography>
        <IconButton aria-label="Sepeti kapat" onClick={closeDrawer}><CloseIcon /></IconButton>
      </Box>
      <Divider />

      {items.length === 0 ? (
        <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', p: 4, textAlign: 'center' }}>
          <LocalMallOutlinedIcon sx={{ fontSize: 48, color: brand.brown, mb: 2 }} />
          <Typography variant="h5" component="p">Sepetiniz boş</Typography>
          <Typography color="text.secondary" sx={{ mb: 3 }}>Koleksiyonumuzu keşfederek alışverişe başlayın.</Typography>
          <Button variant="contained" component={RouterLink} to="/magaza" onClick={closeDrawer}>Alışverişe Başla</Button>
        </Box>
      ) : (
        <>
          <Box sx={{ px: 3, py: 2, bgcolor: brand.cream }}>
            <Typography variant="body2" sx={{ mb: 1 }}>
              {remaining > 0 ? <>Ücretsiz kargo için <b>{formatPrice(remaining)}</b> daha ekleyin.</> : 'Siparişiniz ücretsiz kargo kazandı.'}
            </Typography>
            <LinearProgress variant="determinate" value={Math.min((cart!.subtotal / cart!.freeShippingThreshold) * 100, 100)}
              aria-label="Ücretsiz kargo ilerlemesi" sx={{ height: 3, bgcolor: brand.beige }} />
          </Box>
          <Box sx={{ flex: 1, overflowY: 'auto', px: 3 }}>
            {items.map((item) => (
              <Box key={item.id} sx={{ display: 'flex', gap: 2, py: 2.5, borderBottom: `1px solid ${brand.border}` }}>
                <Box component={RouterLink} to={`/urun/${item.productId}/${item.productSlug}`} onClick={closeDrawer} sx={{ flexShrink: 0 }}>
                  <Box component="img" src={item.imageUrl ?? ''} alt={item.productName} loading="lazy" sx={{ width: 84, height: 105, objectFit: 'cover', bgcolor: brand.cream }} />
                </Box>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1 }}>
                    <Typography variant="h6" component="p" sx={{ fontSize: 18 }}>{item.productName}</Typography>
                    <IconButton size="small" aria-label={`${item.productName} sepetten çıkar`} onClick={() => removeItem(item.id)}><DeleteOutlineIcon fontSize="small" /></IconButton>
                  </Box>
                  {item.color && <Typography variant="body2" color="text.secondary">Renk: {item.color}</Typography>}
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 1, gap: 1, flexWrap: 'wrap' }}>
                    <QuantitySelector size="small" value={item.quantity} max={item.availableStock} onChange={(q) => updateQuantity(item.id, q)} />
                    <Typography sx={{ fontWeight: 600 }}>{formatPrice(item.lineTotal)}</Typography>
                  </Box>
                </Box>
              </Box>
            ))}
          </Box>
          <Box sx={{ p: 3, borderTop: `1px solid ${brand.border}` }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}><Typography color="text.secondary">Ara toplam</Typography><Typography>{formatPrice(cart!.subtotal)}</Typography></Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}><Typography color="text.secondary">Kargo</Typography><Typography>{cart!.shippingFee === 0 ? 'Ücretsiz' : formatPrice(cart!.shippingFee)}</Typography></Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}><Typography sx={{ fontWeight: 600 }}>Toplam</Typography><Typography sx={{ fontWeight: 600 }}>{formatPrice(cart!.total)}</Typography></Box>
            <Button fullWidth variant="contained" color="secondary" component={RouterLink} to="/odeme" onClick={closeDrawer} sx={{ mb: 1 }}>Ödemeye Geç</Button>
            <Button fullWidth variant="outlined" component={RouterLink} to="/sepet" onClick={closeDrawer}>Sepete Git</Button>
          </Box>
        </>
      )}
    </Drawer>
  )
}
