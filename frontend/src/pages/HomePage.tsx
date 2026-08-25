import { Grid, Button, Typography, Paper, Box } from '@mui/material'
import { useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import api from '../api/client'

export default function HomePage() {
  const nav = useNavigate()
  const [low, setLow] = useState(0)
  useEffect(() => {
    api.get('/Catalog/low-stock').then(r => setLow(r.data.length)).catch(() => {})
  }, [])

  const btn = (label: string, path: string, color: any = 'primary') => (
    <Grid item xs={6} sm={4} key={path}>
      <Button fullWidth variant="contained" color={color} size="large" sx={{ py: 3, fontWeight: 700 }} onClick={() => nav(path)}>
        {label}
      </Button>
    </Grid>
  )

  return (
    <Box>
      {low > 0 && (
        <Paper sx={{ p: 2, mb: 2, bgcolor: '#fff3e0' }}>
          <Typography color="warning.main" fontWeight="bold">تنبيه مخزون: {low} صنف تحت الحد الأدنى</Typography>
        </Paper>
      )}
      <Grid container spacing={2}>
        {btn('المينيو', '/menu', 'success')}
        {btn('تأكيد الطلب', '/cart', 'primary')}
        {btn('أرشيف الفواتير', '/archive', 'info')}
        {btn('المخزون', '/inventory', 'secondary')}
        {btn('الخزنة', '/treasury', 'warning')}
        {btn('إقفال الوردية', '/close-shift', 'error')}
      </Grid>
    </Box>
  )
}
