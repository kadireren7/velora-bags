import AddBoxOutlinedIcon from '@mui/icons-material/AddBoxOutlined'
import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined'
import ForumOutlinedIcon from '@mui/icons-material/ForumOutlined'
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined'
import LogoutIcon from '@mui/icons-material/Logout'
import MenuIcon from '@mui/icons-material/Menu'
import PeopleOutlineIcon from '@mui/icons-material/PeopleOutlined'
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined'
import StorefrontOutlinedIcon from '@mui/icons-material/StorefrontOutlined'
import WarehouseOutlinedIcon from '@mui/icons-material/WarehouseOutlined'
import { Box, Divider, Drawer, IconButton, List, ListItemButton, ListItemIcon, ListItemText, Toolbar, Typography } from '@mui/material'
import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const WIDTH = 260
const ADMIN_BG = '#1F1B18'

/** The 8 admin tabs required by the project brief. */
const TABS = [
  { label: 'Dashboard', to: '/admin', icon: <DashboardOutlinedIcon />, end: true },
  { label: 'Ürün Ekle', to: '/admin/urun-ekle', icon: <AddBoxOutlinedIcon /> },
  { label: 'Ürün Yönetimi', to: '/admin/urunler', icon: <Inventory2OutlinedIcon /> },
  { label: 'Stok Yönetimi', to: '/admin/stok', icon: <WarehouseOutlinedIcon /> },
  { label: 'Ürün Soruları', to: '/admin/sorular', icon: <ForumOutlinedIcon /> },
  { label: 'Sipariş Yönetimi', to: '/admin/siparisler', icon: <ReceiptLongOutlinedIcon /> },
  { label: 'Kullanıcılar', to: '/admin/kullanicilar', icon: <PeopleOutlineIcon /> },
]

/** Admin panel layout - visually separate from the store (dark sidebar, grey workspace). */
export function AdminLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  const nav = (
    <Box sx={{ height: '100%', bgcolor: ADMIN_BG, color: '#E9E4DC', display: 'flex', flexDirection: 'column' }}>
      <Box sx={{ px: 3, py: 3 }}>
        <Typography sx={{ fontFamily: '"Cormorant Garamond", serif', fontSize: 26, letterSpacing: '0.28em', fontWeight: 600 }}>VELORA</Typography>
        <Typography sx={{ fontSize: 11, letterSpacing: '0.3em', color: '#B9A58F' }}>YÖNETİM PANELİ</Typography>
      </Box>
      <Divider sx={{ borderColor: 'rgba(255,255,255,.1)' }} />
      <List component="nav" aria-label="Yönetim menüsü" sx={{ px: 1.5, py: 2, flex: 1 }}>
        {TABS.map((t) => (
          <ListItemButton key={t.to} component={NavLink} to={t.to} end={t.end} onClick={() => setOpen(false)}
            sx={{ mb: 0.5, borderRadius: 1, color: '#CFC7BC', '& .MuiListItemIcon-root': { color: 'inherit', minWidth: 38 },
              '&:hover': { bgcolor: 'rgba(255,255,255,.06)' }, '&.active': { bgcolor: '#765746', color: '#fff' } }}>
            <ListItemIcon>{t.icon}</ListItemIcon>
            <ListItemText primary={t.label} slotProps={{ primary: { sx: { fontSize: 14 } } }} />
          </ListItemButton>
        ))}
        <Divider sx={{ borderColor: 'rgba(255,255,255,.1)', my: 1.5 }} />
        <ListItemButton component={NavLink} to="/" sx={{ borderRadius: 1, color: '#CFC7BC', '& .MuiListItemIcon-root': { color: 'inherit', minWidth: 38 } }}>
          <ListItemIcon><StorefrontOutlinedIcon /></ListItemIcon>
          <ListItemText primary="Mağazaya Dön" slotProps={{ primary: { sx: { fontSize: 14 } } }} />
        </ListItemButton>
      </List>
      <Box sx={{ p: 2, borderTop: '1px solid rgba(255,255,255,.1)', display: 'flex', alignItems: 'center', gap: 1 }}>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography sx={{ fontSize: 13, fontWeight: 600 }} noWrap>{user?.fullName}</Typography>
          <Typography sx={{ fontSize: 12 }} color="#9C958A" noWrap>{user?.email}</Typography>
        </Box>
        <IconButton aria-label="Çıkış yap" sx={{ color: '#CFC7BC' }} onClick={async () => { await logout(); navigate('/') }}>
          <LogoutIcon fontSize="small" />
        </IconButton>
      </Box>
    </Box>
  )

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: '#F4F2EE' }}>
      <Drawer variant="permanent" sx={{ display: { xs: 'none', md: 'block' }, width: WIDTH, flexShrink: 0, '& .MuiDrawer-paper': { width: WIDTH, border: 0 } }}>{nav}</Drawer>
      <Drawer open={open} onClose={() => setOpen(false)} sx={{ display: { md: 'none' }, '& .MuiDrawer-paper': { width: WIDTH } }}>{nav}</Drawer>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Toolbar sx={{ display: { md: 'none' }, bgcolor: ADMIN_BG, color: '#fff' }}>
          <IconButton color="inherit" aria-label="Yönetim menüsünü aç" onClick={() => setOpen(true)}><MenuIcon /></IconButton>
          <Typography sx={{ ml: 1, letterSpacing: '0.2em' }}>VELORA ADMIN</Typography>
        </Toolbar>
        <Box component="main" sx={{ p: { xs: 2, sm: 3, md: 4 }, maxWidth: 1400 }}>
          <Outlet />
        </Box>
      </Box>
    </Box>
  )
}

export function AdminPageTitle({ title, subtitle, action }: { title: string; subtitle?: string; action?: React.ReactNode }) {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 2, mb: 3, flexWrap: 'wrap' }}>
      <Box>
        <Typography variant="h3" component="h1">{title}</Typography>
        {subtitle && <Typography color="text.secondary">{subtitle}</Typography>}
      </Box>
      {action}
    </Box>
  )
}
