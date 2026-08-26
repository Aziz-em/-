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

  const printMenu = async () => {
    const w = window.open('', '_blank')
    if (!w) return
    // جلب كل التصنيفات والأصناف للطباعة الكاملة
    let allCats = categories
    let allSubs = subs
    let allProds = products
    try {
      const [c, s, p] = await Promise.all([
        api.get('/Catalog/categories'),
        api.get('/Catalog/subcategories'),
        api.get('/Catalog/products')
      ])
      allCats = c.data; allSubs = s.data; allProds = p.data
    } catch { /* استخدم البيانات الحالية */ }

    const absUrl = (path?: string | null) => {
      if (!path) return ''
      if (path.startsWith('http')) return path
      const apiOrigin = window.location.origin.replace(':3001', ':5100').replace(':5173', ':5100')
      return apiOrigin + (path.startsWith('/') ? path : '/' + path)
    }
    const menuBg = absUrl(settings?.menuBackgroundPath)
    const logoAbs = absUrl(settings?.logoPath)

    const mkTable = (items: any[]) => {
      if (!items.length) return '<p class="empty">—</p>'
      let rows = items.map((p: any) =>
        `<tr><td class="n">${p.name}</td><td class="pr">${p.price}</td></tr>`
      ).join('')
      return `<table><thead><tr><th>الصنف</th><th>السعر</th></tr></thead><tbody>${rows}</tbody></table>`
    }

    let body = ''
    allCats.forEach((c: any) => {
      body += `<h2>${c.name}</h2>`
      const catSubs = allSubs.filter((x: any) => x.categoryId === c.id)
      catSubs.forEach((sub: any) => {
        const items = allProds.filter((p: any) => p.subCategoryId === sub.id && p.isActive !== false)
        const mid = Math.ceil(items.length / 2)
        const left = items.slice(0, mid)
        const right = items.slice(mid)
        body += `<h3>${sub.name}</h3>
        <div class="cols">
          <div class="col">${mkTable(left)}</div>
          <div class="col">${mkTable(right)}</div>
        </div>`
      })
    })

    const logo = settings?.logoPath
      ? `<img class="logo" src="${logoAbs}" alt=""/>`
      : ''
    const phone = settings?.centerPhone ? `<div class="phone">${settings.centerPhone}</div>` : ''

    w.document.write(`<!DOCTYPE html><html dir="rtl"><head><meta charset="utf-8"/><title>المنيو</title>
<style>
  @page { size: A4; margin: 12mm; }
  * { box-sizing: border-box; }
  body {
    font-family: Tahoma, Arial, sans-serif;
    font-size: 11px;
    color: #222;
    margin: 0;
    padding: 8px 12px;
    width: 210mm;
    max-width: 100%;
    background-color: #fff;
    background-image: url('${menuBg}');
    background-size: cover;
    background-position: center;
    background-repeat: no-repeat;
  }
  .sheet {
    background: rgba(255,255,255,0.90);
    padding: 10px;
    border-radius: 4px;
    min-height: 80vh;
  }
  .header {
    position: relative;
    text-align: center;
    margin-bottom: 10px;
    min-height: 48px;
  }
  .logo {
    position: absolute;
    top: 0;
    right: 0;
    max-height: 48px;
    max-width: 90px;
    object-fit: contain;
  }
  h1 {
    margin: 4px 0 2px;
    font-size: 18px;
    font-weight: bold;
  }
  .phone { font-size: 11px; color: #555; margin-bottom: 6px; }
  .line { border-top: 1px solid #999; margin: 6px 0 10px; }
  h2 {
    margin: 10px 0 4px;
    font-size: 13px;
    color: #6f4e37;
    background: #f5efe9;
    padding: 3px 8px;
    border-radius: 3px;
  }
  h3 {
    margin: 6px 0 3px;
    font-size: 11px;
    font-weight: bold;
  }
  .cols {
    display: flex;
    gap: 8px;
    margin-bottom: 6px;
    align-items: flex-start;
  }
  .col { flex: 1; min-width: 0; }
  table {
    width: 100%;
    border-collapse: collapse;
    table-layout: fixed;
  }
  th, td {
    border: 1px solid #bbb;
    padding: 2px 5px;
    font-size: 10px;
    vertical-align: middle;
  }
  th {
    background: #f0ebe6;
    font-weight: bold;
  }
  td.n { width: 72%; text-align: right; }
  td.pr { width: 28%; text-align: center; white-space: nowrap; }
  .empty { margin: 0; color: #999; font-size: 10px; }
  @media print {
    body { width: auto; }
    .cols { break-inside: avoid; }
    h2 { break-after: avoid; }
  }
</style></head><body>
  <div class="sheet">
  <div class="header">
    ${logo}
    <h1>${settings?.centerName || 'Coffee Shop'}</h1>
    ${phone}
  </div>
  <div class="line"></div>
  ${body}
  </div>
  <script>setTimeout(function(){ window.print(); }, 400);<\/script>
</body></html>`)
    w.document.close()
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
