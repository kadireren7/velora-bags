import { Route, Routes } from 'react-router-dom'
import { AdminLayout } from '../layouts/AdminLayout'
import { StoreLayout } from '../layouts/StoreLayout'
import { AboutPage } from '../pages/AboutPage'
import { CartPage } from '../pages/CartPage'
import { CheckoutPage } from '../pages/CheckoutPage'
import { CollectionsPage } from '../pages/CollectionsPage'
import { FavoritesPage } from '../pages/FavoritesPage'
import { HomePage } from '../pages/HomePage'
import { LoginPage, RegisterPage } from '../pages/AuthPages'
import { NotFoundPage } from '../pages/NotFoundPage'
import { OrderDetailPage } from '../pages/OrderDetailPage'
import { OrdersPage } from '../pages/OrdersPage'
import { OrderSuccessPage } from '../pages/OrderSuccessPage'
import { ProductDetailPage } from '../pages/ProductDetailPage'
import { ProfilePage } from '../pages/ProfilePage'
import { ShopPage } from '../pages/ShopPage'
import { DashboardPage } from '../pages/admin/DashboardPage'
import { AdminOrdersPage } from '../pages/admin/AdminOrdersPage'
import { AdminProductsPage } from '../pages/admin/AdminProductsPage'
import { AdminQuestionsPage } from '../pages/admin/AdminQuestionsPage'
import { AdminUsersPage } from '../pages/admin/AdminUsersPage'
import { ProductFormPage } from '../pages/admin/ProductFormPage'
import { StockPage } from '../pages/admin/StockPage'
import { AdminRoute, ProtectedRoute } from './guards'

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<StoreLayout />}>
        <Route index element={<HomePage />} />
        <Route path="magaza" element={<ShopPage />} />
        <Route path="yeni-sezon" element={<ShopPage newSeasonOnly />} />
        <Route path="koleksiyonlar" element={<CollectionsPage />} />
        <Route path="hakkimizda" element={<AboutPage />} />
        <Route path="urun/:id/:slug?" element={<ProductDetailPage />} />
        <Route path="giris" element={<LoginPage />} />
        <Route path="kayit" element={<RegisterPage />} />
        <Route path="sepet" element={<CartPage />} />
        <Route path="favoriler" element={<ProtectedRoute><FavoritesPage /></ProtectedRoute>} />
        <Route path="odeme" element={<ProtectedRoute><CheckoutPage /></ProtectedRoute>} />
        <Route path="siparis-basarili/:id" element={<ProtectedRoute><OrderSuccessPage /></ProtectedRoute>} />
        <Route path="hesabim" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
        <Route path="hesabim/siparisler" element={<ProtectedRoute><OrdersPage /></ProtectedRoute>} />
        <Route path="hesabim/siparisler/:id" element={<ProtectedRoute><OrderDetailPage /></ProtectedRoute>} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
      <Route path="admin" element={<AdminRoute><AdminLayout /></AdminRoute>}>
        <Route index element={<DashboardPage />} />
        <Route path="urun-ekle" element={<ProductFormPage />} />
        <Route path="urunler" element={<AdminProductsPage />} />
        <Route path="urunler/:id/duzenle" element={<ProductFormPage />} />
        <Route path="stok" element={<StockPage />} />
        <Route path="sorular" element={<AdminQuestionsPage />} />
        <Route path="siparisler" element={<AdminOrdersPage />} />
        <Route path="kullanicilar" element={<AdminUsersPage />} />
      </Route>
    </Routes>
  )
}
