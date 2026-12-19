import ArrowForwardIcon from '@mui/icons-material/ArrowForward'
import AutorenewIcon from '@mui/icons-material/Autorenew'
import HeadsetMicOutlinedIcon from '@mui/icons-material/HeadsetMicOutlined'
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined'
import VerifiedUserOutlinedIcon from '@mui/icons-material/VerifiedUserOutlined'
import { Box, Button, Container, Skeleton, Typography } from '@mui/material'
import { Link as RouterLink } from 'react-router-dom'
import { ProductGrid } from '../components/ProductCard'
import { ErrorState, SectionHeading } from '../components/ui'
import { useApi } from '../hooks/useApi'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { productService } from '../services'
import { brand } from '../theme/theme'

export function HomePage() {
  useDocumentTitle('')
  // All home page data comes from the Spring Boot API (nothing is hard-coded).
  const categories = useApi(() => productService.categories(), [])
  const bestSellers = useApi(() => productService.list({ bestSeller: true, size: 8, sort: 'newest' }), [])
  const newArrivals = useApi(() => productService.list({ newSeason: true, size: 4, sort: 'newest' }), [])

  return (
    <>
      {/* HERO */}
      <Box component="section" aria-label="Yeni sezon" sx={{ position: 'relative', height: { xs: '78vh', md: '86vh' }, minHeight: 480, overflow: 'hidden', bgcolor: brand.cream }}>
        <Box component="img" src="/images/banners/hero-1.jpg" alt="Kahverengi deri omuz çantası taşıyan kadın" fetchPriority="high"
          sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: { xs: '60% center', md: 'center 40%' } }} />
        <Box sx={{ position: 'absolute', inset: 0, background: 'linear-gradient(90deg, rgba(28,28,28,.55) 0%, rgba(28,28,28,.15) 60%, rgba(28,28,28,0) 100%)' }} />
        <Container maxWidth="lg" sx={{ position: 'relative', height: '100%', display: 'flex', alignItems: 'center' }}>
          <Box sx={{ color: '#fff', maxWidth: 560, animation: 'fadeUp .9s ease both', '@keyframes fadeUp': { from: { opacity: 0, transform: 'translateY(16px)' }, to: { opacity: 1, transform: 'none' } } }}>
            <Typography variant="overline" sx={{ color: brand.beige }}>Sonbahar – Kış 2026</Typography>
            <Typography variant="h1" component="h1" sx={{ my: 2 }}>Yeni Sezon Koleksiyonu</Typography>
            <Typography sx={{ fontSize: { xs: 16, md: 18 }, mb: 4, color: 'rgba(255,255,255,.9)', maxWidth: 440 }}>
              Zamansız çizgiler, el işçiliği detaylar ve her güne eşlik eden zarafet.
            </Typography>
            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
              <Button variant="contained" size="large" component={RouterLink} to="/magaza" sx={{ bgcolor: '#fff', color: brand.text, '&:hover': { bgcolor: brand.beige } }}>
                Alışverişe Başla
              </Button>
              <Button variant="outlined" size="large" component={RouterLink} to="/yeni-sezon" sx={{ color: '#fff', borderColor: '#fff', '&:hover': { bgcolor: '#fff', color: brand.text } }}>
                Yeni Sezon
              </Button>
            </Box>
          </Box>
        </Container>
      </Box>

      {/* CATEGORIES */}
      <Container maxWidth="lg" component="section" sx={{ py: { xs: 7, md: 11 } }} aria-labelledby="cat-title">
        <Box id="cat-title"><SectionHeading overline="Kategoriler" title="Tarzınızı Keşfedin" align="center" /></Box>
        {categories.error && <ErrorState message={categories.error} onRetry={categories.reload} />}
        <Box sx={{ display: 'grid', gap: { xs: 1.5, md: 2.5 }, gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' } }}>
          {categories.loading && Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} variant="rectangular" sx={{ aspectRatio: '1', height: 'auto' }} />)}
          {categories.data?.map((c) => (
            <Box key={c.id} component={RouterLink} to={`/magaza?category=${c.slug}`}
              sx={{ position: 'relative', aspectRatio: { xs: '3 / 4', md: '1' }, overflow: 'hidden', display: 'block', color: '#fff', textDecoration: 'none',
                '&:hover img, &:focus-visible img': { transform: 'scale(1.05)' } }}>
              <Box component="img" src={c.imageUrl ?? ''} alt={c.name} loading="lazy" sx={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform .7s ease' }} />
              <Box sx={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(0,0,0,0) 45%, rgba(0,0,0,.55) 100%)' }} />
              <Box sx={{ position: 'absolute', left: { xs: 14, md: 24 }, bottom: { xs: 14, md: 22 }, right: 14 }}>
                <Typography variant="h4" component="h3" sx={{ fontSize: { xs: 20, md: 28 } }}>{c.name}</Typography>
                <Typography sx={{ fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  Keşfet <ArrowForwardIcon sx={{ fontSize: 14 }} />
                </Typography>
              </Box>
            </Box>
          ))}
        </Box>
      </Container>

      {/* BEST SELLERS */}
      <Box component="section" sx={{ bgcolor: brand.cream, py: { xs: 7, md: 11 } }}>
        <Container maxWidth="lg">
          <SectionHeading overline="En Sevilenler" title="Çok Satanlar"
            action={<Button component={RouterLink} to="/magaza" endIcon={<ArrowForwardIcon />} color="inherit">Tümünü Gör</Button>} />
          {bestSellers.error ? <ErrorState message={bestSellers.error} onRetry={bestSellers.reload} />
            : <ProductGrid products={bestSellers.data?.content ?? []} loading={bestSellers.loading} />}
        </Container>
      </Box>

      {/* SEASON BANNER */}
      <Box component="section" sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, minHeight: { md: 560 } }}>
        <Box component="img" src="/images/banners/season.jpg" alt="Siyah blazer ve siyah çanta ile sezon kombini" loading="lazy"
          sx={{ width: '100%', height: { xs: 360, md: '100%' }, objectFit: 'cover', objectPosition: 'center 30%' }} />
        <Box sx={{ bgcolor: brand.text, color: '#fff', display: 'flex', alignItems: 'center', p: { xs: 4, md: 8 } }}>
          <Box sx={{ maxWidth: 440 }}>
            <Typography variant="overline" sx={{ color: brand.beige }}>Sezon Koleksiyonu</Typography>
            <Typography variant="h2" sx={{ my: 2 }}>Şehrin ritmine uyan siyahın zarafeti</Typography>
            <Typography sx={{ color: '#CFC7BC', mb: 4 }}>
              Minimal formlar ve güçlü dokular. Ofisten akşam davetine kadar her ana uyum sağlayan sezonun öne çıkan modelleri.
            </Typography>
            <Button variant="outlined" component={RouterLink} to="/yeni-sezon" sx={{ color: '#fff', borderColor: '#fff', '&:hover': { bgcolor: '#fff', color: brand.text } }}>
              Koleksiyonu İncele
            </Button>
          </Box>
        </Box>
      </Box>

      {/* NEW ARRIVALS */}
      <Container maxWidth="lg" component="section" sx={{ py: { xs: 7, md: 11 } }}>
        <SectionHeading overline="Yeni Gelenler" title="Yeni Sezon Ürünleri"
          action={<Button component={RouterLink} to="/yeni-sezon" endIcon={<ArrowForwardIcon />} color="inherit">Tümünü Gör</Button>} />
        {newArrivals.error ? <ErrorState message={newArrivals.error} onRetry={newArrivals.reload} />
          : <ProductGrid products={newArrivals.data?.content ?? []} loading={newArrivals.loading} skeletonCount={4} />}
      </Container>

      {/* BRAND STORY */}
      <Box component="section" sx={{ bgcolor: brand.cream }}>
        <Container maxWidth="lg" sx={{ py: { xs: 7, md: 11 }, display: 'grid', gap: { xs: 4, md: 8 }, gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, alignItems: 'center' }}>
          <Box component="img" src="/images/banners/story.jpg" alt="Atölyede sergilenen üç deri tote çanta" loading="lazy" sx={{ width: '100%', aspectRatio: '1', objectFit: 'cover' }} />
          <Box>
            <Typography variant="overline" color="primary">Hikayemiz</Typography>
            <Typography variant="h2" sx={{ my: 2 }}>Zamansız tasarım, bilinçli üretim</Typography>
            <Typography color="text.secondary" sx={{ mb: 2 }}>
              VELORA BAGS, sade ama karakterli çantaların modern kadının gündelik hayatına eşlik etmesi fikriyle doğdu.
              Her model; doğal tonlar, özenle seçilmiş malzemeler ve uzun yıllar kullanılabilecek bir sağlamlık düşünülerek tasarlanır.
            </Typography>
            <Typography color="text.secondary" sx={{ mb: 4 }}>
              Trendleri takip ederken modası geçmeyen parçalar yaratmayı amaçlıyoruz: Timeless Elegance, Everyday Style.
            </Typography>
            <Button variant="outlined" component={RouterLink} to="/hakkimizda">Hakkımızda</Button>
          </Box>
        </Container>
      </Box>

      {/* SERVICE INFO */}
      <Container maxWidth="lg" component="section" aria-label="Teslimat ve destek" sx={{ py: { xs: 6, md: 8 } }}>
        <Box sx={{ display: 'grid', gap: 3, gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, 1fr)' } }}>
          {[
            { icon: <LocalShippingOutlinedIcon />, title: 'Ücretsiz Kargo', text: '1.500 ₺ üzeri siparişlerde, 1-3 iş gününde kargoda.' },
            { icon: <AutorenewIcon />, title: 'Kolay İade', text: '14 gün içinde ücretsiz iade ve değişim.' },
            { icon: <VerifiedUserOutlinedIcon />, title: 'Güvenli Alışveriş', text: 'Hesabınız JWT ve şifreli parola ile korunur.' },
            { icon: <HeadsetMicOutlinedIcon />, title: 'Müşteri Desteği', text: 'Hafta içi 09.00 – 18.00 arası destek ekibimiz yanınızda.' },
          ].map((f) => (
            <Box key={f.title} sx={{ textAlign: 'center', px: 1 }}>
              <Box sx={{ color: brand.brown, '& svg': { fontSize: 32 } }}>{f.icon}</Box>
              <Typography variant="h6" component="h3" sx={{ mt: 1 }}>{f.title}</Typography>
              <Typography variant="body2" color="text.secondary">{f.text}</Typography>
            </Box>
          ))}
        </Box>
      </Container>
    </>
  )
}
