import { useEffect, useState } from 'react'
import {
  Box, Typography, Paper, TextField, Button, Grid, MenuItem, Accordion, AccordionSummary, AccordionDetails, IconButton
} from '@mui/material'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import DeleteIcon from '@mui/icons-material/Delete'
import api from '../api/client'
import { toast } from 'react-toastify'

export default function InventoryPage() {
  const [cats, setCats] = useState<any[]>([])
  const [subs, setSubs] = useState<any[]>([])
  const [prods, setProds] = useState<any[]>([])
  const [newCat, setNewCat] = useState('')
  const [newSub, setNewSub] = useState({ categoryId: 0, name: '' })
  const [newProd, setNewProd] = useState({ subCategoryId: 0, name: '', price: 0, stockQty: 0, minStock: 5, isActive: true, sortOrder: 0 })

  const load = async () => {
    const [c, s, p] = await Promise.all([
      api.get('/Catalog/categories', { params: { all: true } }),
      api.get('/Catalog/subcategories', { params: { all: true } }),
      api.get('/Catalog/products', { params: { all: true } })
    ])
    setCats(c.data); setSubs(s.data); setProds(p.data)
  }
  useEffect(() => { load().catch(() => {}) }, [])

  const upload = async (url: string, file: File) => {
    const fd = new FormData(); fd.append('file', file)
    await api.post(url, fd)
    toast.success('تم رفع الصورة'); load()
  }

  return (
    <Box>
      <Typography variant="h5" fontWeight="bold" gutterBottom>المخزون</Typography>

      <Paper sx={{ p: 2, mb: 2 }}>
        <Typography fontWeight="bold" gutterBottom>إضافة سريعة</Typography>
        <Grid container spacing={1} sx={{ mb: 2 }}>
          <Grid item xs={8} sm={4}><TextField fullWidth size="small" label="تصنيف رئيسي" value={newCat} onChange={e => setNewCat(e.target.value)} /></Grid>
          <Grid item xs={4} sm={2}><Button fullWidth variant="contained" onClick={async () => {
            await api.post('/Catalog/categories', { name: newCat, sortOrder: cats.length + 1 }); setNewCat(''); load()
          }}>أضف تصنيف</Button></Grid>
        </Grid>
        <Grid container spacing={1} sx={{ mb: 2 }}>
          <Grid item xs={4}><TextField fullWidth size="small" select label="رئيسي" value={newSub.categoryId} onChange={e => setNewSub({ ...newSub, categoryId: +e.target.value })}>
            {cats.map(c => <MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>)}
          </TextField></Grid>
          <Grid item xs={4}><TextField fullWidth size="small" label="تصنيف فرعي" value={newSub.name} onChange={e => setNewSub({ ...newSub, name: e.target.value })} /></Grid>
          <Grid item xs={4}><Button fullWidth variant="contained" onClick={async () => {
            await api.post('/Catalog/subcategories', { ...newSub, sortOrder: 1 }); setNewSub({ categoryId: 0, name: '' }); load()
          }}>أضف فرعي</Button></Grid>
        </Grid>
        <Grid container spacing={1}>
          <Grid item xs={6} sm={2}><TextField fullWidth size="small" select label="فرعي" value={newProd.subCategoryId} onChange={e => setNewProd({ ...newProd, subCategoryId: +e.target.value })}>
            {subs.map(s => <MenuItem key={s.id} value={s.id}>{s.name}</MenuItem>)}
          </TextField></Grid>
          <Grid item xs={6} sm={2}><TextField fullWidth size="small" label="اسم الصنف" value={newProd.name} onChange={e => setNewProd({ ...newProd, name: e.target.value })} /></Grid>
          <Grid item xs={4} sm={2}><TextField fullWidth size="small" type="number" label="السعر" value={newProd.price} onChange={e => setNewProd({ ...newProd, price: +e.target.value })} /></Grid>
          <Grid item xs={4} sm={2}><TextField fullWidth size="small" type="number" label="الكمية" value={newProd.stockQty} onChange={e => setNewProd({ ...newProd, stockQty: +e.target.value })} /></Grid>
          <Grid item xs={4} sm={2}><TextField fullWidth size="small" type="number" label="تنبيه" value={newProd.minStock} onChange={e => setNewProd({ ...newProd, minStock: +e.target.value })} /></Grid>
          <Grid item xs={12} sm={2}><Button fullWidth variant="contained" onClick={async () => {
            await api.post('/Catalog/products', newProd); setNewProd({ subCategoryId: 0, name: '', price: 0, stockQty: 0, minStock: 5, isActive: true, sortOrder: 0 }); load(); toast.success('تمت الإضافة')
          }}>أضف صنف</Button></Grid>
        </Grid>
      </Paper>

      {cats.map(c => (
        <Accordion key={c.id} sx={{ mb: 1 }}>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, width: '100%' }}>
              {c.imagePath && <img src={c.imagePath} alt="" width={28} height={28} style={{ borderRadius: 4 }} />}
              <Typography fontWeight="bold" sx={{ flex: 1 }}>{c.name}</Typography>
              <Button size="small" component="label" onClick={e => e.stopPropagation()}>أيقونة
                <input hidden type="file" accept="image/*" onChange={e => e.target.files?.[0] && upload(`/Uploads/category/${c.id}`, e.target.files[0])} />
              </Button>
              <Button size="small" color="error" onClick={async e => { e.stopPropagation(); await api.delete(`/Uploads/category/${c.id}`); load() }}>حذف صورة</Button>
              <IconButton size="small" color="error" onClick={async e => { e.stopPropagation(); if (confirm('حذف التصنيف؟')) { await api.delete(`/Catalog/categories/${c.id}`); load() } }}><DeleteIcon /></IconButton>
            </Box>
          </AccordionSummary>
          <AccordionDetails>
            {subs.filter(s => s.categoryId === c.id).map(s => (
              <Accordion key={s.id} sx={{ mb: 1 }}>
                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, width: '100%' }}>
                    {s.imagePath && <img src={s.imagePath} alt="" width={24} height={24} style={{ borderRadius: 4 }} />}
                    <Typography sx={{ flex: 1 }}>{s.name}</Typography>
                    <Button size="small" component="label" onClick={e => e.stopPropagation()}>أيقونة
                      <input hidden type="file" accept="image/*" onChange={e => e.target.files?.[0] && upload(`/Uploads/subcategory/${s.id}`, e.target.files[0])} />
                    </Button>
                    <Button size="small" color="error" onClick={async e => { e.stopPropagation(); await api.delete(`/Uploads/subcategory/${s.id}`); load() }}>حذف صورة</Button>
                    <IconButton size="small" color="error" onClick={async e => { e.stopPropagation(); if (confirm('حذف؟')) { await api.delete(`/Catalog/subcategories/${s.id}`); load() } }}><DeleteIcon /></IconButton>
                  </Box>
                </AccordionSummary>
                <AccordionDetails>
                  {prods.filter(p => p.subCategoryId === s.id).map(p => (
                    <Paper key={p.id} sx={{ p: 1, mb: 1, display: 'flex', gap: 1, alignItems: 'center', bgcolor: p.stockQty <= p.minStock ? '#fff3e0' : undefined }}>
                      {p.imagePath && <img src={p.imagePath} alt="" width={36} height={36} style={{ borderRadius: 4 }} />}
                      <Box sx={{ flex: 1 }}>
                        <Typography fontWeight="bold">{p.name}</Typography>
                        <Typography variant="body2">{p.price} ج.م | كمية {p.stockQty} | تنبيه {p.minStock} | ترتيب {p.sortOrder}</Typography>
                      </Box>
                      <TextField size="small" type="number" label="سعر" defaultValue={p.price} sx={{ width: 80 }}
                        onBlur={async e => { await api.put(`/Catalog/products/${p.id}`, { name: p.name, price: +e.target.value, stockQty: p.stockQty, minStock: p.minStock, isActive: p.isActive, subCategoryId: p.subCategoryId, sortOrder: p.sortOrder }); load() }} />
                      <TextField size="small" type="number" label="كمية" defaultValue={p.stockQty} sx={{ width: 80 }}
                        onBlur={async e => { await api.put(`/Catalog/products/${p.id}`, { name: p.name, price: p.price, stockQty: +e.target.value, minStock: p.minStock, isActive: p.isActive, subCategoryId: p.subCategoryId, sortOrder: p.sortOrder }); load() }} />
                      <TextField size="small" type="number" label="ترتيب" defaultValue={p.sortOrder} sx={{ width: 70 }}
                        onBlur={async e => { await api.put(`/Catalog/products/${p.id}`, { name: p.name, price: p.price, stockQty: p.stockQty, minStock: p.minStock, isActive: p.isActive, subCategoryId: p.subCategoryId, sortOrder: +e.target.value }); load() }} />
                      <Button size="small" component="label">صورة
                        <input hidden type="file" accept="image/*" onChange={e => e.target.files?.[0] && upload(`/Uploads/product/${p.id}`, e.target.files[0])} />
                      </Button>
                      <Button size="small" color="error" onClick={async () => { await api.delete(`/Uploads/product/${p.id}`); load() }}>حذف صورة</Button>
                      <IconButton color="error" onClick={async () => { if (confirm('حذف الصنف؟')) { await api.delete(`/Catalog/products/${p.id}`); load() } }}><DeleteIcon /></IconButton>
                    </Paper>
                  ))}
                </AccordionDetails>
              </Accordion>
            ))}
          </AccordionDetails>
        </Accordion>
      ))}
    </Box>
  )
}
