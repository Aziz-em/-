import { useEffect, useState } from 'react'
import { Box, Typography, Paper, TextField, Button, Table, TableHead, TableRow, TableCell, TableBody } from '@mui/material'
import api from '../api/client'
import { toast } from 'react-toastify'

export default function ArchivePage() {
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [list, setList] = useState<any[]>([])

  const load = () => {
    api.get('/Orders/archive', { params: { from: from || undefined, to: to || undefined } })
      .then(r => setList(r.data))
      .catch(() => toast.error('تعذر التحميل'))
  }

  useEffect(() => { load() }, [])

  const printOne = (o: any) => {
    const w = window.open('', '_blank', 'width=320,height=700')
    if (!w) return
    const rows = (o.lines || []).map((l: any) =>
      `<tr><td>${l.productName}</td><td style="text-align:center">${l.qty}</td><td style="text-align:left">${l.lineTotal}</td></tr>`
    ).join('')
    w.document.write(`<!DOCTYPE html><html dir="rtl"><head><title>${o.receiptNumber}</title>
<style>body{font-family:Tahoma;width:280px;margin:8px auto;font-size:12px}
table{width:100%;border-collapse:collapse}th,td{border:1px solid #333;padding:4px}</style></head><body>
<h3 style="text-align:center">فاتورة ${o.receiptNumber}</h3>
<table><thead><tr><th>الصنف</th><th>كمية</th><th>المبلغ</th></tr></thead><tbody>${rows}</tbody></table>
<div>الإجمالي: <b>${o.totalAmount} ج.م</b></div>
<script>setTimeout(()=>print(),300)<\/script></body></html>`)
    w.document.close()
  }

  const exportCsv = () => {
    const lines = ['الإيصال,التاريخ,المبلغ,نقدي,InstaPay']
    list.forEach(o => {
      lines.push(`"${o.receiptNumber}","${o.createdAt}",${o.totalAmount},${o.paidCash},${o.paidInstaPay}`)
    })
    const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `orders_${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
  }

  return (
    <Box>
      <Typography variant="h5" fontWeight="bold" gutterBottom>أرشيف الفواتير</Typography>
      <Paper sx={{ p: 2, mb: 2 }}>
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          <TextField type="date" label="من" InputLabelProps={{ shrink: true }} value={from} onChange={e => setFrom(e.target.value)} size="small" />
          <TextField type="date" label="إلى" InputLabelProps={{ shrink: true }} value={to} onChange={e => setTo(e.target.value)} size="small" />
          <Button variant="contained" onClick={load}>فلترة</Button>
          <Button onClick={exportCsv}>تصدير CSV</Button>
        </Box>
      </Paper>
      <Table size="small" component={Paper}>
        <TableHead>
          <TableRow>
            <TableCell>الإيصال</TableCell>
            <TableCell>التاريخ</TableCell>
            <TableCell>المبلغ</TableCell>
            <TableCell>أصناف</TableCell>
            <TableCell></TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {list.map(o => (
            <TableRow key={o.id}>
              <TableCell>{o.receiptNumber}</TableCell>
              <TableCell>{new Date(o.createdAt).toLocaleString('ar-EG')}</TableCell>
              <TableCell>{o.totalAmount}</TableCell>
              <TableCell>{(o.lines || []).map((l: any) => `${l.productName}×${l.qty}`).join('، ')}</TableCell>
              <TableCell><Button size="small" onClick={() => printOne(o)}>طباعة</Button></TableCell>
            </TableRow>
          ))}
          {list.length === 0 && (
            <TableRow><TableCell colSpan={5} align="center">لا فواتير</TableCell></TableRow>
          )}
        </TableBody>
      </Table>
    </Box>
  )
}
