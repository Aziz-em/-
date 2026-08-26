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
  const [users, setUsers] = useState<any[]>([])
  const [newUser, setNewUser] = useState({ username: '', displayName: '', password: '', role: 'Cashier' })

  const load = async () => {
    const st = await api.get('/Settings')
    setS(st.data)
    if (user?.role === 'Owner') {
      const u = await api.get('/Settings/users')
      setUsers(u.data)
    }
  }
  useEffect(() => { load().catch(() => {}) }, [])

  if (user?.role !== 'Owner') return <Alert severity="warning">الإعدادات للمالك فقط</Alert>
  if (!s) return null

  const save = async () => {
    try {
      await api.put('/Settings', {
        centerName: s.centerName, centerPhone: s.centerPhone, iconTheme: s.iconTheme,
        splitPaymentEnabled: s.splitPaymentEnabled, qrOnReceipt: s.qrOnReceipt
      })
      toast.success('تم الحفظ')
    } catch (e: any) { toast.error(e?.response?.data?.message || 'فشل') }
  }

  const up = async (type: string, file: File) => {
    const fd = new FormData(); fd.append('file', file)
    await api.post(`/Uploads/${type}`, fd)
    toast.success('تم رفع الصورة'); load()
  }

  return (
    <Box>
      <Typography variant="h5" fontWeight="bold" gutterBottom>الإعدادات</Typography>
      <Alert severity="info" sx={{ mb: 2 }}>الأصناف والأسعار تُدار من صفحة <b>المخزون</b></Alert>

      <Accordion defaultExpanded sx={{ mb: 1 }}>
        <AccordionSummary expandIcon={<ExpandMoreIcon />}><Typography fontWeight="bold">الهوية والصور</Typography></AccordionSummary>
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
            <Grid item xs={12}><FormControlLabel control={<Switch checked={!!s.splitPaymentEnabled} onChange={e => setS({ ...s, splitPaymentEnabled: e.target.checked })} />} label="تفعيل تجزئة الدفع" /></Grid>
            {(['logo','loginBg','homeBg','menuBg'] as const).map(t => (
              <Grid item xs={12} sm={6} key={t}>
                <Typography variant="body2">{t === 'logo' ? 'الشعار' : t === 'loginBg' ? 'خلفية تسجيل الدخول' : t === 'homeBg' ? 'خلفية الرئيسية' : 'خلفية المنيو'}</Typography>
                {s[{ logo: 'logoPath', loginBg: 'loginBackgroundPath', homeBg: 'homeBackgroundPath', menuBg: 'menuBackgroundPath' }[t]] && (
                  <img src={s[{ logo: 'logoPath', loginBg: 'loginBackgroundPath', homeBg: 'homeBackgroundPath', menuBg: 'menuBackgroundPath' }[t]]} alt="" style={{ maxHeight: 60, display: 'block', marginBottom: 4 }} />
                )}
                <Button component="label" size="small" variant="outlined" sx={{ mr: 1 }}>رفع
                  <input hidden type="file" accept="image/*" onChange={e => e.target.files?.[0] && up(t, e.target.files[0])} />
                </Button>
                <Button size="small" color="error" onClick={async () => {
                  try {
                    await api.delete(`/Uploads/media/${t}`)
                    toast.success('تم الحذف')
                    load()
                  } catch (e: any) { toast.error(e?.response?.data?.message || 'فشل الحذف') }
                }}>حذف</Button>
              </Grid>
            ))}
            <Grid item xs={12}><Button variant="contained" onClick={save}>حفظ</Button></Grid>
          </Grid>
        </AccordionDetails>
      </Accordion>

      <Accordion sx={{ mb: 1 }}>
        <AccordionSummary expandIcon={<ExpandMoreIcon />}><Typography fontWeight="bold">المستخدمون</Typography></AccordionSummary>
        <AccordionDetails>
          {users.map(u => (
            <Box key={u.id} sx={{ display: 'flex', gap: 1, mb: 1, alignItems: 'center' }}>
              <Typography sx={{ minWidth: 220 }}>{u.displayName} ({u.username}) — {u.role}</Typography>
              <Button size="small" onClick={async () => { await api.post(`/Settings/users/${u.id}/toggle`); load() }}>{u.isActive ? 'تعطيل' : 'تفعيل'}</Button>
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
            <Grid item xs={2}><Button fullWidth variant="contained" onClick={async () => { await api.post('/Settings/users', newUser); setNewUser({ username: '', displayName: '', password: '', role: 'Cashier' }); load() }}>إضافة</Button></Grid>
          </Grid>
        </AccordionDetails>
      </Accordion>
    </Box>
  )
}
