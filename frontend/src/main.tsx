import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { ThemeProvider, CssBaseline, createTheme } from '@mui/material'
import { arSA } from '@mui/material/locale'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import App from './App'
import { AuthProvider } from './features/auth'
import { CartProvider } from './features/cart'

const theme = createTheme({
  direction: 'rtl',
  typography: { fontFamily: 'Tahoma, Arial, sans-serif' },
  palette: { primary: { main: '#6f4e37' }, secondary: { main: '#c4a484' } }
}, arSA)

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <AuthProvider>
          <CartProvider>
            <App />
            <ToastContainer position="top-center" rtl />
          </CartProvider>
        </AuthProvider>
      </BrowserRouter>
    </ThemeProvider>
  </React.StrictMode>
)
