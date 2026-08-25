import { useEffect, useState } from 'react'
import {
  Box, Typography, Paper, TextField, Button, Grid, Chip, Accordion, AccordionSummary, AccordionDetails, Badge, AppBar, Toolbar
} from '@mui/material'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart'
import { useNavigate } from 'react-router-dom'
import api from '../api/client'
import { useCart } from '../features/cart'
import { toast } from 'react-toastify'

export default function MenuPage() {
  const [settings, setSettings] = useState<any>(null)
  const [categories, setCategories] = useState<any[]>([])
  const [subs, setSubs] = useState<any[]>([])
  const [products, setProducts] = useState<any[]>([])
  const [catId, setCatId] = useState<number | null>(null)
  const [q, setQ] = useState('')
  const { add, count } = useCart()
  const nav = useNavigate()

  const load = async () => {
    const [st, c, s, p] = await Promise.all([
      api.get('/Settings'),
      api.get('/Catalog/categories'),
      api.get('/Catalog/subcategories', { params: { categoryId: catId || undefined } }),
      api.get('/Catalog/products', { params: { categoryId: catId || undefined, q: q || undefined } })
    ])
    setSettings(st.data); setCategories(c.data); setSubs(s.data); setProducts(p.data)
  }
  useEffect(() => { load().catch(() => {}) }, [catId])

  const search = async () => {
    const p = await api.get('/Catalog/products', { params: { categoryId: catId || undefined, q: q || undefined } })
    setProducts(p.data)
  }

  const printMenu = () => {
    const w = window.open('', '_blank')
    if (!w) return
    let html = `<html dir="rtl"><head><title>المنيو</title><style>
body{font-family:Tahoma;padding:16px;background:#fff}
h1{text-align:center} .logo{text-align:left}
h2{margin:12px 0 4px;color:#6f4e37} h3{margin:8px 0 4px}
table{width:100%;border-collapse:collapse;margin-bottom:12px}td,th{border:1px solid #ccc;padding:6px}
</style></head><body>`
    if (settings?.logoPath) html += `<div class="logo"><img src="${settings.logoPath}" style="max-height:64px"/></div>`
    html += `<h1>${settings?.centerName || 'Coffee Shop'}</h1>`
    categories.forEach((c: any) => {
      html += `<h2>${c.name}</h2>`
      subs.filter((x: any) => x.categoryId === c.id).forEach((sub: any) => {
        html += `<h3>${sub.name}</h3><table><tr><th>الصنف</th><th>السعر</th></tr>`
        products.filter((p: any) => p.subCategoryId === sub.id && p.isActive).forEach((p: any) => {
          html += `<tr><td>${p.name}</td><td>${p.price} ج.م</td></tr>`
        })
        html += `</table>`
      })
    })
    html += `<script>setTimeout(()=>print(),300)<\/script></body></html>`
    w.document.write(html); w.document.close()
  }

  const bg = settings?.menuBackgroundPath ? { backgroundImage: `url(${settings.menuBackgroundPath})`, backgroundSize: 'cover', minHeight: '70vh', p: 1, borderRadius: 2 } : {}

  return (
    <Box sx={bg}>
      <Typography variant="h5" fontWeight="bold" gutterBottom>المنيو</Typography>
      <AppBar position="sticky" color="default" elevation={1} sx={{ mb: 2, borderRadius: 1 }}>
        <Toolbar sx={{ flexWrap: 'wrap', gap: 1, py: 1 }}>
          <Chip label="الكل" color={!catId ? 'primary' : 'default'} onClick={() => setCatId(null)} />
          {categories.map(c => (
            <Chip key={c.id} avatar={c.imagePath ? <img src={c.imagePath} width={24} height={24} style={{ borderRadius: 12 }} /> : undefined}
              label={c.name} color={catId === c.id ? 'primary' : 'default'} onClick={() => setCatId(c.id)} />
          ))}
          <Box sx={{ flexGrow: 1 }} />
          <Button size="small" onClick={printMenu}>طباعة المنيو</Button>
          <Button variant="contained" size="large" onClick={() => nav('/cart')}
            startIcon={<Badge badgeContent={count} color="error"><ShoppingCartIcon fontSize="large" /></Badge>}>
            تأكيد الطلب
          </Button>
        </Toolbar>
      </AppBar>

      <TextField fullWidth size="small" label="بحث عن صنف" value={q} onChange={e => setQ(e.target.value)}
        onKeyDown={e => e.key === 'Enter' && search()} sx={{ mb: 1, bgcolor: 'rgba(255,255,255,0.9)' }} />
      <Button size="small" onClick={search} sx={{ mb: 2 }}>بحث</Button>

      {!catId && categories.map(c => (
        <Accordion key={c.id} sx={{ mb: 1 }}>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              {c.imagePath && <img src={c.imagePath} width={28} height={28} style={{ borderRadius: 4 }} />}
              <Typography fontWeight="bold">{c.name}</Typography>
            </Box>
          </AccordionSummary>
          <AccordionDetails>
            {subs.filter(s => s.categoryId === c.id).map(sub => (
              <Accordion key={sub.id} sx={{ mb: 1 }}>
                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    {sub.imagePath && <img src={sub.imagePath} width={24} height={24} style={{ borderRadius: 4 }} />}
                    <Typography>{sub.name}</Typography>
                  </Box>
                </AccordionSummary>
                <AccordionDetails>
                  <Grid container spacing={1}>
                    {products.filter(p => p.subCategoryId === sub.id).map(p => (
                      <Grid item xs={12} sm={6} md={4} key={p.id}>
                        <Paper sx={{ p: 1.5, display: 'flex', alignItems: 'center', gap: 1 }}>
                          {p.imagePath && <img src={p.imagePath} alt="" style={{ width: 48, height: 48, objectFit: 'cover', borderRadius: 6 }} />}
                          <Box sx={{ flex: 1 }}>
                            <Typography fontWeight="bold">{p.name}</Typography>
                            <Typography color="text.secondary">{p.price} ج.م</Typography>
                          </Box>
                          <Button variant="contained" onClick={() => { add({ id: p.id, name: p.name, price: p.price, imagePath: p.imagePath }); toast.success('أُضيف') }}>+</Button>
                        </Paper>
                      </Grid>
                    ))}
                  </Grid>
                </AccordionDetails>
              </Accordion>
            ))}
          </AccordionDetails>
        </Accordion>
      ))}

      {catId && subs.map(sub => (
        <Accordion key={sub.id} defaultExpanded sx={{ mb: 1 }}>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              {sub.imagePath && <img src={sub.imagePath} width={24} height={24} style={{ borderRadius: 4 }} />}
              <Typography fontWeight="bold">{sub.name}</Typography>
            </Box>
          </AccordionSummary>
          <AccordionDetails>
            <Grid container spacing={1}>
              {products.filter(p => p.subCategoryId === sub.id).map(p => (
                <Grid item xs={12} sm={6} md={4} key={p.id}>
                  <Paper sx={{ p: 1.5, display: 'flex', alignItems: 'center', gap: 1 }}>
                    {p.imagePath && <img src={p.imagePath} alt="" style={{ width: 48, height: 48, objectFit: 'cover', borderRadius: 6 }} />}
                    <Box sx={{ flex: 1 }}>
                      <Typography fontWeight="bold">{p.name}</Typography>
                      <Typography color="text.secondary">{p.price} ج.م</Typography>
                    </Box>
                    <Button variant="contained" onClick={() => { add({ id: p.id, name: p.name, price: p.price, imagePath: p.imagePath }); toast.success('أُضيف') }}>+</Button>
                  </Paper>
                </Grid>
              ))}
            </Grid>
          </AccordionDetails>
        </Accordion>
      ))}
    </Box>
  )
}
