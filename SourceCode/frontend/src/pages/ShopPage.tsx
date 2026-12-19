import FilterListIcon from '@mui/icons-material/FilterList'
import SearchOffIcon from '@mui/icons-material/SearchOff'
import {
  Box, Button, Drawer, FormControl, FormControlLabel, IconButton, InputLabel, MenuItem, Pagination, Radio, RadioGroup,
  Select, Slider, Switch, TextField, Typography,
} from '@mui/material'
import CloseIcon from '@mui/icons-material/Close'
import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ProductGrid } from '../components/ProductCard'
import { EmptyState, ErrorState, PageBreadcrumbs, PageContainer } from '../components/ui'
import { useApi } from '../hooks/useApi'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { productService } from '../services'
import { brand } from '../theme/theme'
import { formatPrice } from '../utils/format'

const PRICE_MAX = 5000
const PAGE_SIZE = 12

/** Store page: search, category / price / stock filters, sorting and pagination - all done by the backend. */
export function ShopPage({ newSeasonOnly = false }: { newSeasonOnly?: boolean }) {
  useDocumentTitle(newSeasonOnly ? 'Yeni Sezon' : 'Mağaza')
  const [params, setParams] = useSearchParams()
  const search = params.get('search') ?? ''
  const category = params.get('category') ?? ''
  const sort = params.get('sort') ?? 'newest'
  const inStock = params.get('inStock') === 'true'
  const minPrice = Number(params.get('minPrice') ?? 0)
  const maxPrice = Number(params.get('maxPrice') ?? PRICE_MAX)
  const page = Number(params.get('page') ?? 1)

  const [searchInput, setSearchInput] = useState(search)
  const [price, setPrice] = useState<number[]>([minPrice, maxPrice])
  const [filtersOpen, setFiltersOpen] = useState(false)
  useEffect(() => setSearchInput(search), [search])
  useEffect(() => setPrice([minPrice, maxPrice]), [minPrice, maxPrice])

  const categories = useApi(() => productService.categories(), [])
  const products = useApi(() => productService.list({
    search, category, sort, page: page - 1, size: PAGE_SIZE,
    inStock: inStock || null, newSeason: newSeasonOnly || null,
    minPrice: minPrice > 0 ? minPrice : null, maxPrice: maxPrice < PRICE_MAX ? maxPrice : null,
  }), [search, category, sort, page, inStock, minPrice, maxPrice, newSeasonOnly])

  const update = (changes: Record<string, string | null>) => {
    const next = new URLSearchParams(params)
    Object.entries(changes).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)))
    if (!('page' in changes)) next.delete('page')
    setParams(next)
  }

  // debounce the search box so we do not call the API on every key press
  useEffect(() => {
    const t = setTimeout(() => { if (searchInput !== search) update({ search: searchInput.trim() || null }) }, 400)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput])

  const clearFilters = () => { setSearchInput(''); setParams(new URLSearchParams()) }
  const hasFilters = Boolean(search || category || inStock || minPrice > 0 || maxPrice < PRICE_MAX)
  const activeCategory = categories.data?.find((c) => c.slug === category)
  const title = newSeasonOnly ? 'Yeni Sezon' : activeCategory?.name ?? 'Tüm Çantalar'

  const filters = (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3.5 }}>
      <TextField label="Ürün ara" size="small" value={searchInput} onChange={(e) => setSearchInput(e.target.value)} placeholder="Ürün adı" />
      <Box>
        <Typography variant="subtitle2" component="h3" gutterBottom id="cat-filter">Kategori</Typography>
        <RadioGroup aria-labelledby="cat-filter" value={category} onChange={(e) => update({ category: e.target.value || null })}>
          <FormControlLabel value="" control={<Radio size="small" />} label="Tümü" />
          {categories.data?.map((c) => <FormControlLabel key={c.id} value={c.slug} control={<Radio size="small" />} label={c.name} />)}
        </RadioGroup>
      </Box>
      <Box>
        <Typography variant="subtitle2" component="h3" gutterBottom id="price-filter">Fiyat Aralığı</Typography>
        <Box sx={{ px: 1 }}>
          <Slider value={price} min={0} max={PRICE_MAX} step={100} onChange={(_, v) => setPrice(v as number[])}
            onChangeCommitted={(_, v) => { const [a, b] = v as number[]; update({ minPrice: a > 0 ? String(a) : null, maxPrice: b < PRICE_MAX ? String(b) : null }) }}
            getAriaLabel={(i) => (i === 0 ? 'En düşük fiyat' : 'En yüksek fiyat')} getAriaValueText={(v) => formatPrice(v)} />
        </Box>
        <Typography variant="body2" color="text.secondary">{formatPrice(price[0])} – {price[1] >= PRICE_MAX ? `${formatPrice(PRICE_MAX)}+` : formatPrice(price[1])}</Typography>
      </Box>
      <FormControlLabel control={<Switch checked={inStock} onChange={(e) => update({ inStock: e.target.checked ? 'true' : null })} />} label="Sadece stoktakiler" />
      {hasFilters && <Button variant="outlined" onClick={clearFilters}>Filtreleri Temizle</Button>}
    </Box>
  )

  return (
    <PageContainer maxWidth="xl">
      <PageBreadcrumbs items={[{ label: newSeasonOnly ? 'Yeni Sezon' : 'Mağaza', to: activeCategory ? '/magaza' : undefined }, ...(activeCategory ? [{ label: activeCategory.name }] : [])]} />
      <Box sx={{ mb: 4 }}>
        <Typography variant="h2" component="h1">{title}</Typography>
        {newSeasonOnly && <Typography color="text.secondary">Sezonun en yeni tasarımları, ilk kez VELORA'da.</Typography>}
      </Box>

      <Box sx={{ display: 'grid', gap: 5, gridTemplateColumns: { xs: '1fr', md: '240px 1fr' } }}>
        <Box component="aside" aria-label="Filtreler" sx={{ display: { xs: 'none', md: 'block' } }}>{filters}</Box>

        <Box sx={{ minWidth: 0 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2, mb: 3, flexWrap: 'wrap', pb: 2, borderBottom: `1px solid ${brand.border}` }}>
            <Typography color="text.secondary" aria-live="polite">
              {products.loading ? 'Yükleniyor…' : `${products.data?.totalElements ?? 0} ürün bulundu`}
            </Typography>
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Button startIcon={<FilterListIcon />} variant="outlined" size="small" onClick={() => setFiltersOpen(true)} sx={{ display: { md: 'none' } }}>Filtrele</Button>
              <FormControl size="small" sx={{ minWidth: { xs: 140, sm: 180 } }}>
                <InputLabel id="sort-label">Sırala</InputLabel>
                <Select labelId="sort-label" label="Sırala" value={sort} onChange={(e) => update({ sort: e.target.value })}>
                  <MenuItem value="newest">En yeniler</MenuItem>
                  <MenuItem value="price_asc">Fiyat: Artan</MenuItem>
                  <MenuItem value="price_desc">Fiyat: Azalan</MenuItem>
                </Select>
              </FormControl>
            </Box>
          </Box>

          {products.error ? (
            <ErrorState message={products.error} onRetry={products.reload} />
          ) : !products.loading && products.data?.content.length === 0 ? (
            <EmptyState icon={<SearchOffIcon />} title="Ürün bulunamadı" text="Arama veya filtre kriterlerinize uygun ürün yok. Filtreleri değiştirerek tekrar deneyin."
              action={<Button variant="contained" onClick={clearFilters}>Filtreleri Temizle</Button>} />
          ) : (
            <ProductGrid products={products.data?.content ?? []} loading={products.loading} skeletonCount={PAGE_SIZE} />
          )}

          {(products.data?.totalPages ?? 0) > 1 && (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 6 }}>
              <Pagination count={products.data!.totalPages} page={page} shape="rounded"
                onChange={(_, p) => { update({ page: String(p) }); window.scrollTo({ top: 0, behavior: 'smooth' }) }} />
            </Box>
          )}
        </Box>
      </Box>

      <Drawer anchor="left" open={filtersOpen} onClose={() => setFiltersOpen(false)} slotProps={{ paper: { sx: { width: 'min(320px, 88vw)', p: 3 } } }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h5" component="h2">Filtreler</Typography>
          <IconButton aria-label="Filtreleri kapat" onClick={() => setFiltersOpen(false)}><CloseIcon /></IconButton>
        </Box>
        {filters}
        <Button variant="contained" sx={{ mt: 3 }} onClick={() => setFiltersOpen(false)}>Sonuçları Göster</Button>
      </Drawer>
    </PageContainer>
  )
}
