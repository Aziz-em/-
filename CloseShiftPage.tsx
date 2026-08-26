import { useState } from 'react'
import { Box, Typography, Paper, TextField, Button } from '@mui/material'
import { useNavigate } from 'react-router-dom'
import api from '../api/client'
import { toast } from 'react-toastify'

export default function CloseShiftPage() {
  const [actual, setActual] = useState(0)
  const [notes, setNotes] = useState('')
  const [report, setReport] = useState<any>(null)
  const nav = useNavigate()

  const close = async () => {
    try {
      const r = await api.post('/Shifts/close', { actualCash: actual, emergencyNotes: notes || null })
      setReport(r.data)
      toast.success('تم إقفال الوردية')
    } catch (e: any) { toast.error(e?.response?.data?.message || 'فشل') }
  }

  const printReport = () => {
    if (!report) return
    const w = window.open('', '_blank')
    if (!w) return
    const products = report.products || []
    const mid = Math.ceil(products.length / 2)
    const left = products.slice(0, mid)
    const right = products.slice(mid)
    const row = (x: any) => `<tr style="${x.lowStock ? 'background:#fff3e0' : ''}"><td>${x.label}</td><td>${x.currentStock}</td><td>${x.count}</td><td>${x.amount}</td></tr>`
    w.document.write(`<!DOCTYPE html><html dir="rtl"><head><title>تقرير وردية</title>
<style>
body{font-family:Tahoma;padding:12px;font-size:12px}
.header{position:relative;text-align:center;margin-bottom:12px}
.logo{position:absolute;top:0;right:0;max-height:56px}
h2{margin:8px 0}
.meta{margin:6px 0}
table{border-collapse:collapse;width:100%;margin:8px 0}
td,th{border:1px solid #333;padding:5px}
.two{display:flex;gap:8px} .two>div{flex:1}
.line{border-top:1px dashed #333;margin:10px 0}
</style></head><body>
<div class="header">
  ${report.logoPath ? `<img class="logo" src="${report.logoPath}"/>` : ''}
  <h2>${report.centerName || ''}</h2>
</div>
<div class="meta">الكاشير: ${report.cashierName}</div>
<div class="meta">وقت الفتح: ${new Date(report.openedAt).toLocaleString('ar-EG')}</div>
<div class="meta">وقت الإغلاق: ${report.closedAt ? new Date(report.closedAt).toLocaleString('ar-EG') : ''}</div>
<div class="line"></div>
<table>
  <tr><td>نقدي: <b>${report.salesCash}</b></td><td>Insta: <b>${report.salesInsta}</b></td></tr>
  <tr><td>الفعلي: <b>${report.actualCash}</b></td><td>الفرق: <b>${report.difference}</b></td></tr>
  <tr><td>الافتتاحي: <b>${report.openingBalance}</b></td><td>الإجمالي: <b>${report.salesTotal}</b></td></tr>
</table>
<div class="line"></div>
<div>الصنف الأكثر مبيعاً: <b>${report.topProduct || '—'}</b> &nbsp; الكمية: <b>${report.topQty || 0}</b></div>
<div>الصنف الأقل مبيعاً: <b>${report.bottomProduct || '—'}</b> &nbsp; الكمية: <b>${report.bottomQty || 0}</b></div>
<div class="line"></div>
<div class="two">
  <div><table><thead><tr><th>صنف</th><th>مخزون</th><th>مباع</th><th>مبلغ</th></tr></thead><tbody>${left.map(row).join('')}</tbody></table></div>
  <div><table><thead><tr><th>صنف</th><th>مخزون</th><th>مباع</th><th>مبلغ</th></tr></thead><tbody>${right.map(row).join('')}</tbody></table></div>
</div>
${report.emergencyNotes ? `<p>طوارئ: ${report.emergencyNotes}</p>` : ''}
<script>setTimeout(()=>print(),300)<\/script>
</body></html>`)
    w.document.close()
  }

  if (report) {
    return (
      <Paper sx={{ p: 3 }}>
        <Typography variant="h6">تم الإقفال</Typography>
        <Typography>الإجمالي: {report.salesTotal} | الفرق: {report.difference}</Typography>
        <Button variant="contained" sx={{ mt: 2, mr: 1 }} onClick={printReport}>طباعة التقرير</Button>
        <Button sx={{ mt: 2 }} onClick={() => nav('/open-shift')}>فتح وردية جديدة</Button>
      </Paper>
    )
  }

  return (
    <Box>
      <Typography variant="h5" fontWeight="bold" gutterBottom>إقفال الوردية</Typography>
      <Paper sx={{ p: 3, maxWidth: 420 }}>
        <TextField fullWidth type="number" label="النقد الفعلي في الصندوق" value={actual} onChange={e => setActual(Number(e.target.value) || 0)} sx={{ mb: 2 }} />
        <TextField fullWidth label="ملاحظات طوارئ (للمالي لاحقاً)" value={notes} onChange={e => setNotes(e.target.value)} sx={{ mb: 2 }} />
        <Button fullWidth variant="contained" color="error" size="large" onClick={close}>إقفال الوردية</Button>
      </Paper>
    </Box>
  )
}
