import { useEffect, useState } from 'react'
import { Box, Typography, Paper, Button, TextField, Grid, IconButton, Divider, Alert } from '@mui/material'
import DeleteIcon from '@mui/icons-material/Delete'
import { useNavigate } from 'react-router-dom'
import { useCart } from '../features/cart'
import api from '../api/client'
import { toast } from 'react-toastify'

export default function CartPage() {
  const { items, setQty, remove, clear, total } = useCart()
  const [settings, setSettings] = useState<any>(null)
  const [paidCash, setPaidCash] = useState(0)
  const [paidInsta, setPaidInsta] = useState(0)
  const [instaRef, setInstaRef] = useState('')
  const [result, setResult] = useState<any>(null)
  const nav = useNavigate()

  useEffect(() => {
    api.get('/Settings').then(r => {
      setSettings(r.data)
      setPaidCash(total)
      setPaidInsta(0)
    }).catch(() => {})
  }, [])

  useEffect(() => {
    if (!settings?.splitPaymentEnabled) {
      setPaidCash(total)
      setPaidInsta(0)
    }
  }, [total, settings])

  const pay = async () => {
    if (items.length === 0) return toast.error('السلة فارغة')
    try {
      const body = {
        lines: items.map(i => ({ productId: i.productId, qty: i.qty })),
        paidCash,
        paidInstaPay: paidInsta,
        paidOther: 0,
        instaPayReference: instaRef || null,
        notes: null
      }
      const r = await api.post('/Orders', body)
      setResult(r.data)
      clear()
      printReceipt(r.data)
      toast.success('تم إصدار الفاتورة')
    } catch (e: any) {
      toast.error(e?.response?.data?.message || 'فشل')
    }
  }

  const printReceipt = (data: any) => {
    const w = window.open('', '_blank', 'width=320,height=700')
    if (!w) return
    const rows = (data.lines || []).map((l: any) =>
      `<tr><td>${l.productName}</td><td style="text-align:center">${l.qty}</td><td style="text-align:left">${l.lineTotal} ج.م</td></tr>`
    ).join('')
    const payText = [
      data.paidCash > 0 ? 'نقدي' : null,
      data.paidInstaPay > 0 ? 'InstaPay' : null
    ].filter(Boolean).join(' + ') || '—'

    w.document.write(`<!DOCTYPE html><html dir="rtl"><head><title>فاتورة</title>
<style>
body{font-family:Tahoma;width:280px;margin:8px auto;font-size:12px}
h3,h4{text-align:center;margin:6px 0}
table{width:100%;border-collapse:collapse;margin:8px 0}
th,td{border:1px solid #333;padding:4px}
.line{border-top:1px dashed #333;margin:10px 0}
.thanks{text-align:center;margin:16px 0;font-weight:bold}
</style></head><body>
<h3>${settings?.centerName || 'Coffee Shop'}</h3>
<div style="text-align:center">${settings?.centerPhone || ''}</div>
<div class="line"></div>
<h4>فاتورة بيع</h4>
<div>رقم: <b>${data.receiptNumber}</b></div> 
<div>التاريخ: ${new Date(data.createdAt || Date.now()).toLocaleString('ar-EG')}</div>
<table>
<thead><tr><th>الصنف</th><th>كمية</th><th>المبلغ</th></tr></thead>
<tbody>${rows}</tbody>
</table>
<div class="line"></div>
<div>الإجمالي: <b>${data.totalAmount} ج.م</b> (${payText})</div>
<div class="thanks">شكراً لزيارتكم</div>
<script>setTimeout(function(){window.print()},300)<\/script>
</body></html>`)
    w.document.close()
  }

  if (result) {
    return (
      <Paper sx={{ p: 3, maxWidth: 420 }}>
        <Alert severity="success" sx={{ mb: 2 }}>تم الدفع</Alert>
        <Typography>الإيصال: <b>{result.receiptNumber}</b></Typography>
        <Typography>المبلغ: {result.totalAmount} ج.م</Typography>
        <Button fullWidth variant="contained" sx={{ mt: 2 }} onClick={() => printReceipt(result)}>إعادة طباعة</Button>
        <Button fullWidth sx={{ mt: 1 }} onClick={() => { setResult(null); nav('/menu') }}>العودة للمينيو</Button>
      </Paper>
    )
  }

  return (
    <Box>
      <Typography variant="h5" fontWeight="bold" gutterBottom>تأكيد الطلب</Typography>
      <Paper sx={{ p: 2 }}>
        {items.length === 0 && <Typography color="text.secondary">السلة فارغة</Typography>}
        {items.map(i => (
          <Box key={i.productId} sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
            <Typography sx={{ flex: 1 }}>{i.name}</Typography>
            <TextField type="number" size="small" value={i.qty} sx={{ width: 80 }}
              onChange={e => setQty(i.productId, Number(e.target.value) || 0)} inputProps={{ min: 1 }} />
            <Typography sx={{ width: 80, textAlign: 'left' }}>{(i.price * i.qty).toFixed(2)}</Typography>
            <IconButton color="error" onClick={() => remove(i.productId)}><DeleteIcon /></IconButton>
          </Box>
        ))}
        <Button sx={{ mt: 1 }} onClick={() => nav('/menu')}>إضافة المزيد من المينيو</Button>
        <Divider sx={{ my: 2 }} />
        <Typography variant="h6">الإجمالي: {total.toFixed(2)} ج.م</Typography>

        {settings?.splitPaymentEnabled ? (
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={6}>
              <TextField fullWidth type="number" label="نقدي" value={paidCash} onChange={e => setPaidCash(Number(e.target.value) || 0)} />
            </Grid>
            <Grid item xs={6}>
              <TextField fullWidth type="number" label="InstaPay" value={paidInsta} onChange={e => setPaidInsta(Number(e.target.value) || 0)} />
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth label="مرجع InstaPay" value={instaRef} onChange={e => setInstaRef(e.target.value)} />
            </Grid>
          </Grid>
        ) : (
          <Alert severity="info" sx={{ my: 1 }}>الدفع نقداً بالمبلغ الكامل تلقائياً ({total.toFixed(2)} ج.م)</Alert>
        )}

        <Button fullWidth variant="contained" size="large" sx={{ mt: 2 }} disabled={items.length === 0} onClick={pay}>
          دفع {total.toFixed(2)} ج.م
        </Button>
      </Paper>
    </Box>
  )
}
