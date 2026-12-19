import { Box, Typography } from '@mui/material'
import { PageBreadcrumbs, PageContainer } from '../components/ui'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { brand } from '../theme/theme'

export function AboutPage() {
  useDocumentTitle('Hakkımızda')
  return (
    <PageContainer>
      <PageBreadcrumbs items={[{ label: 'Hakkımızda' }]} />
      <Box sx={{ display: 'grid', gap: { xs: 4, md: 8 }, gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, alignItems: 'center', mb: 8 }}>
        <Box>
          <Typography variant="overline" color="primary">VELORA BAGS</Typography>
          <Typography variant="h1" component="h1" sx={{ fontSize: { xs: 40, md: 56 }, my: 2 }}>Timeless Elegance, Everyday Style.</Typography>
          <Typography color="text.secondary" sx={{ mb: 2 }}>
            VELORA BAGS; minimal, zarif ve uzun ömürlü çantaları modern butik deneyimiyle buluşturan bir tasarım markasıdır.
            Koleksiyonlarımızda doğal tonları, kaliteli malzemeleri ve işlevselliği bir araya getiriyoruz.
          </Typography>
          <Typography color="text.secondary">
            Bu web sitesi bir üniversite "Web Design and Programming" ders projesi olarak geliştirilmiştir. Ödemeler demo amaçlıdır ve gerçek satış yapılmaz.
          </Typography>
        </Box>
        <Box component="img" src="/images/banners/hero-2.jpg" alt="Beyaz deri çanta ile şehir kombini" loading="lazy" sx={{ width: '100%', aspectRatio: '4 / 3', objectFit: 'cover' }} />
      </Box>
      <Box sx={{ display: 'grid', gap: 3, gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' } }}>
        <Box id="teslimat" sx={{ bgcolor: brand.cream, p: 4 }}>
          <Typography variant="h5" component="h2" gutterBottom>Teslimat</Typography>
          <Typography color="text.secondary">Siparişler 1-3 iş günü içinde kargoya verilir. 1.500 ₺ ve üzeri siparişlerde kargo ücretsizdir, altındaki siparişlerde kargo ücreti 79,90 ₺'dir.</Typography>
        </Box>
        <Box sx={{ bgcolor: brand.cream, p: 4 }}>
          <Typography variant="h5" component="h2" gutterBottom>İade ve Değişim</Typography>
          <Typography color="text.secondary">Teslimattan itibaren 14 gün içinde kullanılmamış ürünlerinizi ücretsiz iade edebilir veya değiştirebilirsiniz.</Typography>
        </Box>
        <Box id="iletisim" sx={{ bgcolor: brand.cream, p: 4 }}>
          <Typography variant="h5" component="h2" gutterBottom>İletişim</Typography>
          <Typography color="text.secondary">Müşteri hizmetleri: hafta içi 09.00 – 18.00<br />E-posta: destek@velorabags.example<br />Ürünle ilgili sorularınızı ürün sayfasındaki soru-cevap alanından iletebilirsiniz.</Typography>
        </Box>
      </Box>
    </PageContainer>
  )
}
