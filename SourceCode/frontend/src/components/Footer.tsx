import { Box, Container, Divider, Link, Typography } from '@mui/material'
import { Link as RouterLink } from 'react-router-dom'
import { brand } from '../theme/theme'
import { Logo } from './Header'

const columns = [
  { title: 'Alışveriş', links: [['Mağaza', '/magaza'], ['Yeni Sezon', '/yeni-sezon'], ['Koleksiyonlar', '/koleksiyonlar'], ['Favorilerim', '/favoriler']] },
  { title: 'Hesabım', links: [['Giriş Yap', '/giris'], ['Kayıt Ol', '/kayit'], ['Siparişlerim', '/hesabim/siparisler'], ['Sepetim', '/sepet']] },
  { title: 'Kurumsal', links: [['Hakkımızda', '/hakkimizda'], ['Teslimat ve İade', '/hakkimizda#teslimat'], ['İletişim', '/hakkimizda#iletisim']] },
]

export function Footer() {
  return (
    <Box component="footer" sx={{ bgcolor: brand.text, color: '#E9E4DC', mt: 'auto' }}>
      <Container maxWidth="lg" sx={{ py: { xs: 6, md: 8 } }}>
        <Box sx={{ display: 'grid', gap: 5, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: '1.4fr 1fr 1fr 1fr' } }}>
          <Box>
            <Box sx={{ display: 'inline-block' }}><Logo light /></Box>
            <Typography sx={{ mt: 2, color: '#BDB5A9', maxWidth: 300, fontFamily: '"Cormorant Garamond", serif', fontSize: 20, fontStyle: 'italic' }}>
              Timeless Elegance, Everyday Style.
            </Typography>
          </Box>
          {columns.map((col) => (
            <Box key={col.title} component="nav" aria-label={col.title}>
              <Typography variant="subtitle2" sx={{ color: '#fff', mb: 2 }}>{col.title}</Typography>
              {col.links.map(([label, to]) => (
                <Link key={label} component={RouterLink} to={to} sx={{ display: 'block', color: '#BDB5A9', py: 0.6, fontSize: 14, '&:hover': { color: '#fff' } }}>
                  {label}
                </Link>
              ))}
            </Box>
          ))}
        </Box>
        <Divider sx={{ borderColor: 'rgba(255,255,255,.12)', my: 4 }} />
        <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap', fontSize: 12.5, color: '#9C958A' }}>
          <span>© 2026 VELORA BAGS. Üniversite ders projesi – demo mağaza, gerçek satış yapılmaz.</span>
          <span>Ürün fotoğrafları: Unsplash (Unsplash License)</span>
        </Box>
      </Container>
    </Box>
  )
}
