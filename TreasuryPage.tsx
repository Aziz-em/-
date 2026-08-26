import { useEffect, useState } from 'react'
import { Box, Typography, Paper, Grid } from '@mui/material'
import api from '../api/client'
import { toast } from 'react-toastify'

export default function TreasuryPage() {
  const [t, setT] = useState<any>(null)
  useEffect(() => {
    api.get('/Shifts/treasury').then(r => setT(r.data)).catch(e => toast.error(e?.response?.data?.message || 'لا وردية'))
  }, [])
  if (!t) return <Typography>جاري التحميل...</Typography>
  const card = (label: string, val: number) => (
    <Grid item xs={6} sm={4}>
      <Paper sx={{ p: 2, textAlign: 'center' }}>
        <Typography color="text.secondary">{label}</Typography>
        <Typography variant="h5" fontWeight="bold">{val.toFixed(2)}</Typography>
      </Paper>
    </Grid>
  )
  return (
    <Box>
      <Typography variant="h5" fontWeight="bold" gutterBottom>الخزنة</Typography>
      <Grid container spacing={2}>
        {card('افتتاحي', t.openingBalance)}
        {card('مبيعات نقدي', t.salesCash)}
        {card('InstaPay', t.salesInsta)}
        {card('إجمالي المبيعات', t.salesTotal)}
        {card('المتوقع بالصندوق', t.expectedCash)}
        {card('عدد الفواتير', t.ordersCount)}
      </Grid>
    </Box>
  )
}
