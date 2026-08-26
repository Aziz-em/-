import { useState } from 'react'
import { Box, Paper, TextField, Button, Typography } from '@mui/material'
import { useNavigate } from 'react-router-dom'
import api from '../api/client'
import { toast } from 'react-toastify'

export default function OpenShiftPage() {
  const [bal, setBal] = useState(0)
  const [notes, setNotes] = useState('')
  const nav = useNavigate()

  const open = async () => {
    try {
      await api.post('/Shifts/open', { openingBalance: bal, notes: notes || null })
      toast.success('تم فتح الوردية')
      nav('/menu')
    } catch (e: any) {
      toast.error(e?.response?.data?.message || 'فشل')
    }
  }

  return (
    <Box>
      <Typography variant="h5" fontWeight="bold" gutterBottom>فتح وردية</Typography>
      <Paper sx={{ p: 3, maxWidth: 420 }}>
        <TextField fullWidth type="number" label="الرصيد الافتتاحي (سيولة الكاشير)" value={bal}
          onChange={e => setBal(Number(e.target.value) || 0)} sx={{ mb: 2 }} />
        <TextField fullWidth label="ملاحظات" value={notes} onChange={e => setNotes(e.target.value)} sx={{ mb: 2 }} />
        <Button fullWidth variant="contained" size="large" onClick={open}>فتح الوردية</Button>
        <Button fullWidth sx={{ mt: 1 }} onClick={() => nav('/archive')}>الأرشيف بدون وردية</Button>
        <Button fullWidth sx={{ mt: 1 }} onClick={() => nav('/settings')}>الإعدادات</Button>
      </Paper>
    </Box>
  )
}
