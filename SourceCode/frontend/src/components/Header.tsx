import CloseIcon from '@mui/icons-material/Close'
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder'
import LocalMallOutlinedIcon from '@mui/icons-material/LocalMallOutlined'
import MenuIcon from '@mui/icons-material/Menu'
import PersonOutlineIcon from '@mui/icons-material/PersonOutlined'
import SearchIcon from '@mui/icons-material/Search'
import {
  AppBar, Badge, Box, Button, Dialog, Divider, Drawer, IconButton, InputAdornment, List, ListItemButton, ListItemText,
  Menu, MenuItem, TextField, Toolbar, Tooltip, Typography,
} from '@mui/material'
import { useState, type FormEvent } from 'react'
import { Link as RouterLink, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useShop } from '../context/ShopContext'
import { useNotify } from '../context/SnackbarContext'
import { brand } from '../theme/theme'

export const NAV_LINKS = [
  { label: 'Anasayfa', to: '/' },
  { label: 'Mağaza', to: '/magaza' },
  { label: 'Yeni Sezon', to: '/yeni-sezon' },
  { label: 'Koleksiyonlar', to: '/koleksiyonlar' },
  { label: 'Hakkımızda', to: '/hakkimizda' },
]

const ANNOUNCEMENTS = ['1.500 ₺ üzeri siparişlerde ücretsiz kargo', 'Yeni sezon koleksiyonu mağazada', '14 gün içinde kolay iade']

export function Logo({ light }: { light?: boolean }) {
  return (
    <Box component={RouterLink} to="/" aria-label="VELORA BAGS anasayfa" sx={{ textDecoration: 'none', color: light ? '#fff' : brand.text, textAlign: 'center', lineHeight: 1 }}>
      <Typography component="span" sx={{ fontFamily: '"Cormorant Garamond", serif', fontSize: { xs: 24, md: 30 }, letterSpacing: '0.32em', fontWeight: 600, display: 'block', pl: '0.32em' }}>
        VELORA
      </Typography>
      <Typography component="span" sx={{ fontSize: 9, letterSpacing: '0.6em', display: 'block', color: light ? brand.beige : brand.brown, pl: '0.6em', mt: 0.25 }}>
        BAGS
      </Typography>
    </Box>
  )
}

export function Header() {
  const { user, isAdmin, logout } = useAuth()
  const { cartCount, openDrawer, favoriteIds } = useShop()
  const notify = useNotify()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)

  const submitSearch = (e: FormEvent) => {
    e.preventDefault()
    setSearchOpen(false)
    navigate(`/magaza?search=${encodeURIComponent(query.trim())}`)
  }

  const handleLogout = async () => {
    setAnchor(null)
    await logout()
    notify('Çıkış yaptınız.', 'info')
    navigate('/')
  }

  const go = (to: string) => { setAnchor(null); navigate(to) }

  return (
    <>
      <Box sx={{ bgcolor: brand.text, color: '#fff', py: 0.9, overflow: 'hidden' }} role="region" aria-label="Kampanya duyuruları">
        <Box sx={{ display: 'flex', justifyContent: 'center', gap: { xs: 0, md: 6 }, fontSize: 11.5, letterSpacing: '0.16em', textTransform: 'uppercase' }}>
          {ANNOUNCEMENTS.map((a, i) => (
            <Box component="span" key={a} sx={{ display: { xs: i === 0 ? 'block' : 'none', md: 'block' }, textAlign: 'center', px: 1 }}>{a}</Box>
          ))}
        </Box>
      </Box>

      <AppBar position="sticky" elevation={0} color="inherit" sx={{ bgcolor: 'rgba(255,255,255,.96)', backdropFilter: 'blur(8px)', borderBottom: `1px solid ${brand.border}` }}>
        <Toolbar sx={{ minHeight: { xs: 64, md: 84 }, px: { xs: 1, sm: 2, md: 4 }, display: 'grid', gridTemplateColumns: '1fr auto 1fr', alignItems: 'center' }}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <IconButton aria-label="Menüyü aç" onClick={() => setMobileOpen(true)} sx={{ display: { md: 'none' } }}>
              <MenuIcon />
            </IconButton>
            <Box component="nav" aria-label="Ana menü" sx={{ display: { xs: 'none', md: 'flex' }, gap: 3 }}>
              {NAV_LINKS.map((l) => (
                <Box key={l.to} component={NavLink} to={l.to} end={l.to === '/'}
                  sx={{ fontSize: 12, whiteSpace: 'nowrap', letterSpacing: '0.12em', textTransform: 'uppercase', textDecoration: 'none', color: brand.text, py: 1,
                    borderBottom: '1px solid transparent', transition: 'color .2s, border-color .2s',
                    '&:hover': { color: brand.brown }, '&.active': { borderColor: brand.brown, color: brand.brown } }}>
                  {l.label}
                </Box>
              ))}
            </Box>
          </Box>

          <Logo />

          <Box sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: { xs: 0, sm: 0.5 } }}>
            <Tooltip title="Ara"><IconButton aria-label="Ürün ara" onClick={() => setSearchOpen(true)}><SearchIcon /></IconButton></Tooltip>
            <Tooltip title={user ? 'Hesabım' : 'Giriş yap'}>
              <IconButton aria-label="Kullanıcı hesabı" aria-haspopup="menu" onClick={(e) => (user ? setAnchor(e.currentTarget) : navigate('/giris'))}>
                <PersonOutlineIcon />
              </IconButton>
            </Tooltip>
            <Tooltip title="Favoriler">
              <IconButton aria-label={`Favoriler, ${favoriteIds.size} ürün`} component={RouterLink} to="/favoriler" sx={{ display: { xs: 'none', sm: 'inline-flex' } }}>
                <Badge badgeContent={favoriteIds.size} color="primary"><FavoriteBorderIcon /></Badge>
              </IconButton>
            </Tooltip>
            <Tooltip title="Sepet">
              <IconButton aria-label={`Sepet, ${cartCount} ürün`} onClick={openDrawer}>
                <Badge badgeContent={cartCount} color="primary" showZero={false}><LocalMallOutlinedIcon /></Badge>
              </IconButton>
            </Tooltip>
          </Box>
        </Toolbar>
      </AppBar>

      <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={() => setAnchor(null)} slotProps={{ paper: { sx: { minWidth: 220, mt: 1 } } }}>
        <Box sx={{ px: 2, py: 1 }}>
          <Typography sx={{ fontWeight: 600 }}>{user?.fullName}</Typography>
          <Typography variant="body2" color="text.secondary">{user?.email}</Typography>
        </Box>
        <Divider />
        <MenuItem onClick={() => go('/hesabim')}>Profilim</MenuItem>
        <MenuItem onClick={() => go('/hesabim/siparisler')}>Siparişlerim</MenuItem>
        <MenuItem onClick={() => go('/favoriler')}>Favorilerim</MenuItem>
        {isAdmin && <MenuItem onClick={() => go('/admin')} sx={{ color: brand.brown, fontWeight: 600 }}>Yönetim Paneli</MenuItem>}
        <Divider />
        <MenuItem onClick={handleLogout}>Çıkış Yap</MenuItem>
      </Menu>

      <Drawer open={mobileOpen} onClose={() => setMobileOpen(false)} slotProps={{ paper: { sx: { width: 'min(320px, 86vw)' } } }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 2 }}>
          <Logo />
          <IconButton aria-label="Menüyü kapat" onClick={() => setMobileOpen(false)}><CloseIcon /></IconButton>
        </Box>
        <Divider />
        <List component="nav" aria-label="Mobil menü">
          {NAV_LINKS.map((l) => (
            <ListItemButton key={l.to} component={NavLink} to={l.to} end={l.to === '/'} onClick={() => setMobileOpen(false)}
              sx={{ py: 1.5, '&.active': { color: brand.brown } }}>
              <ListItemText primary={l.label} slotProps={{ primary: { sx: { letterSpacing: '0.12em', textTransform: 'uppercase', fontSize: 13 } } }} />
            </ListItemButton>
          ))}
          <Divider sx={{ my: 1 }} />
          <ListItemButton component={RouterLink} to="/favoriler" onClick={() => setMobileOpen(false)}><ListItemText primary="Favorilerim" /></ListItemButton>
          <ListItemButton component={RouterLink} to={user ? '/hesabim/siparisler' : '/giris'} onClick={() => setMobileOpen(false)}>
            <ListItemText primary={user ? 'Siparişlerim' : 'Giriş Yap / Kayıt Ol'} />
          </ListItemButton>
          {isAdmin && <ListItemButton component={RouterLink} to="/admin" onClick={() => setMobileOpen(false)}><ListItemText primary="Yönetim Paneli" /></ListItemButton>}
        </List>
      </Drawer>

      <Dialog open={searchOpen} onClose={() => setSearchOpen(false)} fullWidth maxWidth="sm" aria-label="Ürün arama">
        <Box component="form" onSubmit={submitSearch} sx={{ p: 3 }} role="search">
          <Typography variant="h5" component="h2" gutterBottom>Ne aramıştınız?</Typography>
          <TextField autoFocus label="Ürün adı" placeholder="Örn. Milano Tote" value={query} onChange={(e) => setQuery(e.target.value)}
            slotProps={{ input: { endAdornment: <InputAdornment position="end"><IconButton type="submit" aria-label="Ara"><SearchIcon /></IconButton></InputAdornment> } }} />
          <Box sx={{ display: 'flex', gap: 1, mt: 2, flexWrap: 'wrap' }}>
            {['Tote', 'Mini', 'Classic', 'Clutch'].map((s) => (
              <Button key={s} size="small" variant="outlined" onClick={() => { setSearchOpen(false); navigate(`/magaza?search=${s}`) }}>{s}</Button>
            ))}
          </Box>
        </Box>
      </Dialog>
    </>
  )
}
