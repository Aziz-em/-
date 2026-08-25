import { useEffect, useState } from 'react'
import { Box, Typography, Paper, Table, TableHead, TableRow, TableCell, TableBody, Alert } from '@mui/material'
import api from '../api/client'

export default function InventoryPage() {
  const [list, setList] = useState<any[]>([])
  const [low, setLow] = useState<any[]>([])

  useEffect(() => {
    api.get('/Catalog/products', { params: { all: true } }).then(r => setList(r.data)).catch(() => {})
    api.get('/Catalog/low-stock').then(r => setLow(r.data)).catch(() => {})
  }, [])

  return (
    <Box>
      <Typography variant="h5" fontWeight="bold" gutterBottom>المخزون</Typography>
      {low.length > 0 && (
        <Alert severity="warning" sx={{ mb: 2 }}>أصناف تحت الحد الأدنى: {low.map(x => x.name).join('، ')}</Alert>
      )}
      <Table size="small" component={Paper}>
        <TableHead>
          <TableRow>
            <TableCell>الصنف</TableCell>
            <TableCell>التصنيف</TableCell>
            <TableCell>الكمية</TableCell>
            <TableCell>حد التنبيه</TableCell>
            <TableCell>السعر</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {list.map(p => (
            <TableRow key={p.id} sx={{ bgcolor: p.stockQty <= p.minStock ? '#fff3e0' : undefined }}>
              <TableCell>{p.name}</TableCell>
              <TableCell>{p.categoryName} / {p.subCategoryName}</TableCell>
              <TableCell>{p.stockQty}</TableCell>
              <TableCell>{p.minStock}</TableCell>
              <TableCell>{p.price}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Box>
  )
}
