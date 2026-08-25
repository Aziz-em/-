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
  const [categories, setCategories] = useState<any[]>([])
  const [subs, setSubs] = useState<any[]>([])
  const [products, setProducts] = useState<any[]>([])
  const [catId, setCatId] = useState<number | null>(null)
  const [q, setQ] = useState('')
  const { add, count } = useCart()
  const nav = useNavigate()

  const load = async () => {
    const [c, s, p] = await Promise.all([
      api.get('/Catalog/categories'),
      api.get('/Catalog/subcategories'),
      api.get('/Catalog/products', { params: { categoryId: catId || undefined, q: q || undefined } })
    ])
    setCategories(c.data)
    setSubs(s.data)
    setProducts(p.data)
  }

  useEffect(() => { load().catch(() => {}) }, [catId])

  const search = async () => {
    const p = await api.get('/Catalog/products', { params: { categoryId: catId || undefined, q: q || undefined } })
    setProducts(p.data)
  }

  const filteredSubs = catId ? subs.filter(s => s.categoryId === catId) : subs

  return (
    <Box>
      <AppBar position="sticky" color="default" elevation={1} sx={{ mb: 2, borderRadius: 1 }}>
        <Toolbar sx={{ flexWrap: 'wrap', gap: 1, py: 1 }}>
          <Chip label="الكل" color={!catId ? 'primary' : 'default'} onClick={() => setCatId(null)} />
          {categories.map(c => (
            <Chip key={c.id} label={c.name} color={catId === c.id ? 'primary' : 'default'} onClick={() => setCatId(c.id)} />
          ))}
          <Box sx={{ flexGrow: 1 }} />
          <Button variant="contained" size="large" onClick={() => nav('/cart')}
            startIcon={<Badge badgeContent={count} color="error"><ShoppingCartIcon fontSize="large" /></Badge>}>
            تأكيد الطلب
          </Button>
        </Toolbar>
      </AppBar>

      <TextField fullWidth size="small" label="بحث عن صنف" value={q}
        onChange={e => setQ(e.target.value)} onKeyDown={e => e.key === 'Enter' && search()} sx={{ mb: 2 }} />
      <Button size="small" onClick={search} sx={{ mb: 2 }}>بحث</Button>

      {filteredSubs.map(sub => {
        const items = products.filter(p => p.subCategoryId === sub.id)
        if (items.length === 0 && q) return null
        return (
          <Accordion key={sub.id} defaultExpanded sx={{ mb: 1 }}>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography fontWeight="bold">{sub.name}</Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Grid container spacing={1}>
                {items.map(p => (
                  <Grid item xs={12} sm={6} md={4} key={p.id}>
                    <Paper sx={{ p: 1.5, display: 'flex', alignItems: 'center', gap: 1 }}>
                      {p.imagePath && (
                        <img src={p.imagePath} alt="" style={{ width: 48, height: 48, objectFit: 'cover', borderRadius: 6 }} />
                      )}
                      <Box sx={{ flex: 1 }}>
                        <Typography fontWeight="bold">{p.name}</Typography>
                        <Typography color="text.secondary">{p.price} ج.م</Typography>
                      </Box>
                      <Button variant="contained" onClick={() => {
                        add({ id: p.id, name: p.name, price: p.price, imagePath: p.imagePath })
                        toast.success('أُضيف للسلة')
                      }}>+</Button>
                    </Paper>
                  </Grid>
                ))}
                {items.length === 0 && <Typography color="text.secondary">لا أصناف</Typography>}
              </Grid>
            </AccordionDetails>
          </Accordion>
        )
      })}
    </Box>
  )
}
