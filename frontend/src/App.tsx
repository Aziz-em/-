import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './features/auth'
import LoginPage from './pages/LoginPage'
import OpenShiftPage from './pages/OpenShiftPage'
import Layout from './layouts/Layout'
import MenuPage from './pages/MenuPage'
import CartPage from './pages/CartPage'
import ArchivePage from './pages/ArchivePage'
import InventoryPage from './pages/InventoryPage'
import TreasuryPage from './pages/TreasuryPage'
import CloseShiftPage from './pages/CloseShiftPage'
import SettingsPage from './pages/SettingsPage'
import HomePage from './pages/HomePage'

function Private({ children }: { children: JSX.Element }) {
  const { user } = useAuth()
  return user ? children : <Navigate to="/login" replace />
}

export default function App() {
  const { user } = useAuth()
  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" /> : <LoginPage />} />
      <Route path="/open-shift" element={<Private><OpenShiftPage /></Private>} />
      <Route path="/" element={<Private><Layout /></Private>}>
        <Route index element={<HomePage />} />
        <Route path="menu" element={<MenuPage />} />
        <Route path="cart" element={<CartPage />} />
        <Route path="archive" element={<ArchivePage />} />
        <Route path="inventory" element={<InventoryPage />} />
        <Route path="treasury" element={<TreasuryPage />} />
        <Route path="close-shift" element={<CloseShiftPage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>
    </Routes>
  )
}
