import { useEffect, useState } from 'react'
import { Outlet, useNavigate, useLocation } from 'react-router-dom'
import { AppBar, Toolbar, Typography, IconButton, Drawer, List, ListItemButton, ListItemText, Box, Button, Badge } from '@mui/material'
import MenuIcon from '@mui/icons-material/Menu'
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart'
import { useAuth } from '../features/auth'
import { useCart } from '../features/cart'
import api from '../api/client'

const links = [
  { t: 'الرئيسية', p: '/' },
  { t: 'المينيو', p: '/menu' },
  { t: 'تأكيد الطلب', p: '/cart' },
  { t: 'أرشيف الفواتير', p: '/archive' },
  { t: 'المخزون', p: '/inventory' },
  { t: 'الخزنة', p: '/treasury' },
  { t: 'إقفال الوردية', p: '/close-shift' },
  { t: 'الإعدادات', p: '/settings', owner: true },
]

export default function Layout() {
  const [open, setOpen] = useState(false)
  const [brand, setBrand] = useState<any>(null)
  const { user, logout } = useAuth()
  const { count } = useCart()
  const nav = useNavigate()
  const loc = useLocation()

  useEffect(() => {
    api.get('/Settings').then(r => setBrand(r.data)).catch(() => {})
    const allowed = ['/open-shift', '/archive', '/settings', '/inventory']
    const needs = !allowed.some(p => loc.pathname === p || loc.pathname.startsWith(p + '/'))
    api.get('/Shifts/current').then(r => {
      if (!r.data.open && needs) nav('/open-shift')
    }).catch(() => {})
  }, [loc.pathname])

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#faf6f1' }}>
      <AppBar position="sticky" sx={{ bgcolor: '#6f4e37' }}>
        <Toolbar>
          <IconButton color="inherit" onClick={() => setOpen(true)}><MenuIcon /></IconButton>
          <Typography variant="h6" sx={{ flexGrow: 1, textAlign: 'center', fontWeight: 'bold' }}>
            {brand?.centerName || 'Coffee Shop'}
          </Typography>
          <Button color="inherit" onClick={() => nav('/cart')} startIcon={
            <Badge badgeContent={count} color="secondary"><ShoppingCartIcon fontSize="large" /></Badge>
          }>
            تأكيد الطلب
          </Button>
          <Typography variant="body2" sx={{ mx: 1 }}>{user?.displayName}</Typography>
          <Button color="inherit" onClick={() => { logout(); nav('/login') }}>خروج</Button>
        </Toolbar>
      </AppBar>
      <Drawer anchor="right" open={open} onClose={() => setOpen(false)}>
        <Box sx={{ width: 260, pt: 2 }}>
          <List>
            {links.filter(l => !l.owner || user?.role === 'Owner').map(l => (
              <ListItemButton key={l.p} selected={loc.pathname === l.p} onClick={() => { nav(l.p); setOpen(false) }}>
                <ListItemText primary={l.t} />
              </ListItemButton>
            ))}
          </List>
        </Box>
      </Drawer>
      <Box sx={{ p: 2, maxWidth: 1100, mx: 'auto' }}><Outlet /></Box>
    </Box>
  )
}
