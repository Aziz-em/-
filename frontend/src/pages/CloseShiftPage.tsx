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
    } catch (e: any) {
      toast.error(e?.response?.data?.message || 'فشل')
    }
  }

  const printReport = () => {
    if (!report) return
    const w = window.open('', '_blank')
    if (!w) return
    const top = (report.topProducts || []).map((x: any) => `<tr><td>${x.label}</td><td>${x.count}</td><td>${x.amount}</td></tr>`).join('')
    w.document.write(`<!DOCTYPE html><html dir="rtl"><head><title>تقرير</title>
<style>body{font-family:Tahoma;padding:16px}table{border-collapse:collapse;width:100%}td,th{border:1px solid #333;padding:6px}</style></head><body>
<h2>${report.centerName}</h2>
<p>الكاشير: ${report.cashierName}</p>
<p>من ${new Date(report.openedAt).toLocaleString('ar-EG')} إلى ${report.closedAt ? new Date(report.closedAt).toLocaleString('ar-EG') : ''}</p>
<p>افتتاحي: ${report.openingBalance} | نقدي: ${report.salesCash} | Insta: ${report.salesInsta} | إجمالي: ${report.salesTotal}</p>
<p>الفعلي: ${report.actualCash} | الفرق: ${report.difference}</p>
<p>عدد الفواتير: ${report.ordersCount}</p>
${report.emergencyNotes ? `<p>طوارئ: ${report.emergencyNotes}</p>` : ''}
<table><thead><tr><th>صنف</th><th>كمية</th><th>مبلغ</th></tr></thead><tbody>${top}</tbody></table>
<script>setTimeout(()=>print(),300)<\/script></body></html>`)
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
        <TextField fullWidth type="number" label="النقد الفعلي في الصندوق" value={actual}
          onChange={e => setActual(Number(e.target.value) || 0)} sx={{ mb: 2 }} />
        <TextField fullWidth label="ملاحظات طوارئ (للمالي لاحقاً)" value={notes}
          onChange={e => setNotes(e.target.value)} sx={{ mb: 2 }} />
        <Button fullWidth variant="contained" color="error" size="large" onClick={close}>إقفال الوردية</Button>
      </Paper>
    </Box>
  )
}
