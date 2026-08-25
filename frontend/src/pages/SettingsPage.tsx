import { useEffect, useState } from 'react'
import {
  Box, Typography, TextField, Button, Switch, FormControlLabel, MenuItem, Accordion, AccordionSummary, AccordionDetails, Grid, Alert
} from '@mui/material'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import api from '../api/client'
import { useAuth } from '../features/auth'
import { toast } from 'react-toastify'

export default function SettingsPage() {
  const { user } = useAuth()
  const [s, setS] = useState<any>(null)
  const [cats, setCats] = useState<any[]>([])
  const [subs, setSubs] = useState<any[]>([])
  const [prods, setProds] = useState<any[]>([])
  const [users, setUsers] = useState<any[]>([])
  const [newCat, setNewCat] = useState('')
  const [newSub, setNewSub] = useState({ categoryId: 0, name: '' })
  const [newProd, setNewProd] = useState({ subCategoryId: 0, name: '', price: 0, stockQty: 0, minStock: 5, isActive: true })
  const [newUser, setNewUser] = useState({ username: '', displayName: '', password: '', role: 'Cashier' })

  const load = async () => {
    const [st, c, sub, p, u] = await Promise.all([
      api.get('/Settings'),
      api.get('/Catalog/categories', { params: { all: true } }),
      api.get('/Catalog/subcategories', { params: { all: true } }),
      api.get('/Catalog/products', { params: { all: true } }),
      user?.role === 'Owner' ? api.get('/Settings/users') : Promise.resolve({ data: [] })
    ])
    setS(st.data)
    setCats(c.data)
    setSubs(sub.data)
    setProds(p.data)
    setUsers(u.data)
  }

  useEffect(() => { load().catch(() => {}) }, [])

  if (user?.role !== 'Owner') return <Alert severity="warning">الإعدادات للمالك فقط</Alert>
  if (!s) return null

  const save = async () => {
    try {
      await api.put('/Settings', {
        centerName: s.centerName,
        centerPhone: s.centerPhone,
        iconTheme: s.iconTheme,
        splitPaymentEnabled: s.splitPaymentEnabled,
        qrOnReceipt: s.qrOnReceipt
      })
      toast.success('تم الحفظ')
    } catch (e: any) {
      toast.error(e?.response?.data?.message || 'فشل')
    }
  }

  const printMenu = () => {
    const w = window.open('', '_blank')
    if (!w) return
    let html = `<html dir="rtl"><head><title>المينيو</title><style>
body{font-family:Tahoma;padding:16px}h2{margin:12px 0 4px}h3{margin:8px 0 4px;color:#6f4e37}
table{width:100%;border-collapse:collapse;margin-bottom:12px}td,th{border:1px solid #ccc;padding:6px}
</style></head><body><h1>${s.centerName}</h1>`
    cats.forEach(c => {
      html += `<h2>${c.name}</h2>`
      subs.filter(x => x.categoryId === c.id).forEach(sub => {
        html += `<h3>${sub.name}</h3><table><tr><th>الصنف</th><th>السعر</th></tr>`
        prods.filter(p => p.subCategoryId === sub.id && p.isActive).forEach(p => {
          html += `<tr><td>${p.name}</td><td>${p.price} ج.م</td></tr>`
        })
        html += `</table>`
      })
    })
    html += `<script>setTimeout(()=>print(),300)<\/script></body></html>`
    w.document.write(html)
    w.document.close()
  }

  return (
    <Box>
      <Typography variant="h5" fontWeight="bold" gutterBottom>الإعدادات</Typography>

      <Accordion defaultExpanded sx={{ mb: 1 }}>
        <AccordionSummary expandIcon={<ExpandMoreIcon />}><Typography fontWeight="bold">الهوية والسمات</Typography></AccordionSummary>
        <AccordionDetails>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}><TextField fullWidth label="اسم المكان" value={s.centerName} onChange={e => setS({ ...s, centerName: e.target.value })} /></Grid>
            <Grid item xs={12} sm={6}><TextField fullWidth label="الهاتف" value={s.centerPhone || ''} onChange={e => setS({ ...s, centerPhone: e.target.value })} /></Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth select label="السمة" value={s.iconTheme} onChange={e => setS({ ...s, iconTheme: e.target.value })}>
                <MenuItem value="classic">كلاسيك</MenuItem>
                <MenuItem value="coffee">قهوة</MenuItem>
                <MenuItem value="modern">حديث</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={12}>
              <FormControlLabel control={<Switch checked={!!s.splitPaymentEnabled} onChange={e => setS({ ...s, splitPaymentEnabled: e.target.checked })} />} label="تفعيل تجزئة الدفع" />
            </Grid>
            <Grid item xs={12}><Button variant="contained" onClick={save}>حفظ الهوية</Button></Grid>
          </Grid>
        </AccordionDetails>
      </Accordion>

      <Accordion sx={{ mb: 1 }}>
        <AccordionSummary expandIcon={<ExpandMoreIcon />}><Typography fontWeight="bold">التصنيفات</Typography></AccordionSummary>
        <AccordionDetails>
          {cats.map(c => <Typography key={c.id}>• {c.name}</Typography>)}
          <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
            <TextField size="small" label="تصنيف جديد" value={newCat} onChange={e => setNewCat(e.target.value)} />
            <Button variant="contained" onClick={async () => {
              await api.post('/Catalog/categories', { name: newCat, sortOrder: cats.length + 1 })
              setNewCat(''); load()
            }}>إضافة</Button>
          </Box>
        </AccordionDetails>
      </Accordion>

      <Accordion sx={{ mb: 1 }}>
        <AccordionSummary expandIcon={<ExpandMoreIcon />}><Typography fontWeight="bold">تصنيفات فرعية</Typography></AccordionSummary>
        <AccordionDetails>
          {subs.map(s => <Typography key={s.id}>• {s.name} (تصنيف {s.categoryId})</Typography>)}
          <Grid container spacing={1} sx={{ mt: 1 }}>
            <Grid item xs={4}>
              <TextField fullWidth size="small" select label="التصنيف" value={newSub.categoryId}
                onChange={e => setNewSub({ ...newSub, categoryId: Number(e.target.value) })}>
                {cats.map(c => <MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid item xs={5}>
              <TextField fullWidth size="small" label="اسم فرعي" value={newSub.name} onChange={e => setNewSub({ ...newSub, name: e.target.value })} />
            </Grid>
            <Grid item xs={3}>
              <Button fullWidth variant="contained" onClick={async () => {
                await api.post('/Catalog/subcategories', { ...newSub, sortOrder: 1 })
                setNewSub({ categoryId: 0, name: '' }); load()
              }}>إضافة</Button>
            </Grid>
          </Grid>
        </AccordionDetails>
      </Accordion>

      <Accordion sx={{ mb: 1 }}>
        <AccordionSummary expandIcon={<ExpandMoreIcon />}><Typography fontWeight="bold">الأصناف</Typography></AccordionSummary>
        <AccordionDetails>
          {prods.slice(0, 30).map(p => (
            <Typography key={p.id}>• {p.name} — {p.price} ج.م — مخزون {p.stockQty}</Typography>
          ))}
          <Grid container spacing={1} sx={{ mt: 1 }}>
            <Grid item xs={3}>
              <TextField fullWidth size="small" select label="فرعي" value={newProd.subCategoryId}
                onChange={e => setNewProd({ ...newProd, subCategoryId: Number(e.target.value) })}>
                {subs.map(s => <MenuItem key={s.id} value={s.id}>{s.name}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid item xs={3}><TextField fullWidth size="small" label="الاسم" value={newProd.name} onChange={e => setNewProd({ ...newProd, name: e.target.value })} /></Grid>
            <Grid item xs={2}><TextField fullWidth size="small" type="number" label="سعر" value={newProd.price} onChange={e => setNewProd({ ...newProd, price: Number(e.target.value) })} /></Grid>
            <Grid item xs={2}><TextField fullWidth size="small" type="number" label="مخزون" value={newProd.stockQty} onChange={e => setNewProd({ ...newProd, stockQty: Number(e.target.value) })} /></Grid>
            <Grid item xs={2}>
              <Button fullWidth variant="contained" onClick={async () => {
                await api.post('/Catalog/products', newProd)
                setNewProd({ subCategoryId: 0, name: '', price: 0, stockQty: 0, minStock: 5, isActive: true }); load()
              }}>إضافة</Button>
            </Grid>
          </Grid>
        </AccordionDetails>
      </Accordion>

      <Accordion sx={{ mb: 1 }}>
        <AccordionSummary expandIcon={<ExpandMoreIcon />}><Typography fontWeight="bold">طباعة المينيو</Typography></AccordionSummary>
        <AccordionDetails>
          <Button variant="outlined" onClick={printMenu}>طباعة / حفظ PDF للمينيو</Button>
        </AccordionDetails>
      </Accordion>

      <Accordion sx={{ mb: 1 }}>
        <AccordionSummary expandIcon={<ExpandMoreIcon />}><Typography fontWeight="bold">المستخدمون</Typography></AccordionSummary>
        <AccordionDetails>
          {users.map(u => (
            <Box key={u.id} sx={{ display: 'flex', gap: 1, mb: 1, alignItems: 'center' }}>
              <Typography sx={{ minWidth: 200 }}>{u.displayName} ({u.username}) — {u.role}</Typography>
              <Button size="small" onClick={async () => { await api.post(`/Settings/users/${u.id}/toggle`); load() }}>
                {u.isActive ? 'تعطيل' : 'تفعيل'}
              </Button>
            </Box>
          ))}
          <Grid container spacing={1} sx={{ mt: 1 }}>
            <Grid item xs={3}><TextField fullWidth size="small" label="مستخدم" value={newUser.username} onChange={e => setNewUser({ ...newUser, username: e.target.value })} /></Grid>
            <Grid item xs={3}><TextField fullWidth size="small" label="الاسم" value={newUser.displayName} onChange={e => setNewUser({ ...newUser, displayName: e.target.value })} /></Grid>
            <Grid item xs={2}><TextField fullWidth size="small" type="password" label="كلمة المرور" value={newUser.password} onChange={e => setNewUser({ ...newUser, password: e.target.value })} /></Grid>
            <Grid item xs={2}>
              <TextField fullWidth size="small" select label="دور" value={newUser.role} onChange={e => setNewUser({ ...newUser, role: e.target.value })}>
                <MenuItem value="Cashier">كاشير</MenuItem>
                <MenuItem value="Owner">مالك</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={2}>
              <Button fullWidth variant="contained" onClick={async () => {
                await api.post('/Settings/users', newUser)
                setNewUser({ username: '', displayName: '', password: '', role: 'Cashier' }); load()
              }}>إضافة</Button>
            </Grid>
          </Grid>
        </AccordionDetails>
      </Accordion>
    </Box>
  )
}
