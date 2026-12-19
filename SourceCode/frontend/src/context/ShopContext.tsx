import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { ApiError } from '../services/api'
import { cartService, favoriteService } from '../services'
import type { Cart } from '../types'
import { useAuth } from './AuthContext'
import { useNotify } from './SnackbarContext'

interface ShopContextValue {
  cart: Cart | null
  cartCount: number
  drawerOpen: boolean
  openDrawer: () => void
  closeDrawer: () => void
  addToCart: (productId: number, quantity?: number) => Promise<boolean>
  updateQuantity: (itemId: number, quantity: number) => Promise<void>
  removeItem: (itemId: number) => Promise<void>
  refreshCart: () => Promise<void>
  favoriteIds: Set<number>
  toggleFavorite: (productId: number) => Promise<void>
}

const ShopContext = createContext<ShopContextValue | null>(null)

/** Cart and favorites state. The data always lives in PostgreSQL; this context only mirrors it. */
export function ShopProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const notify = useNotify()
  const navigate = useNavigate()
  const [cart, setCart] = useState<Cart | null>(null)
  const [favoriteIds, setFavoriteIds] = useState<Set<number>>(new Set())
  const [drawerOpen, setDrawerOpen] = useState(false)

  const refreshCart = useCallback(async () => {
    if (!user) return
    setCart(await cartService.get())
  }, [user])

  useEffect(() => {
    if (!user) {
      setCart(null)
      setFavoriteIds(new Set())
      return
    }
    cartService.get().then(setCart).catch(() => setCart(null))
    favoriteService.list().then((list) => setFavoriteIds(new Set(list.map((p) => p.id)))).catch(() => {})
  }, [user])

  const requireLogin = useCallback((message: string) => {
    notify(message, 'info')
    navigate(`/giris?redirect=${encodeURIComponent(window.location.pathname)}`)
  }, [navigate, notify])

  const addToCart = useCallback(async (productId: number, quantity = 1) => {
    if (!user) {
      requireLogin('Sepete ürün eklemek için lütfen giriş yapın.')
      return false
    }
    try {
      setCart(await cartService.add(productId, quantity))
      setDrawerOpen(true)
      return true
    } catch (e) {
      notify(e instanceof ApiError ? e.message : 'Ürün sepete eklenemedi.', 'error')
      return false
    }
  }, [user, notify, requireLogin])

  const updateQuantity = useCallback(async (itemId: number, quantity: number) => {
    try {
      setCart(await cartService.update(itemId, quantity))
    } catch (e) {
      notify(e instanceof ApiError ? e.message : 'Adet güncellenemedi.', 'error')
    }
  }, [notify])

  const removeItem = useCallback(async (itemId: number) => {
    try {
      setCart(await cartService.remove(itemId))
      notify('Ürün sepetten çıkarıldı.', 'info')
    } catch (e) {
      notify(e instanceof ApiError ? e.message : 'Ürün çıkarılamadı.', 'error')
    }
  }, [notify])

  const toggleFavorite = useCallback(async (productId: number) => {
    if (!user) {
      requireLogin('Favorilere eklemek için lütfen giriş yapın.')
      return
    }
    const isFav = favoriteIds.has(productId)
    try {
      if (isFav) await favoriteService.remove(productId)
      else await favoriteService.add(productId)
      setFavoriteIds((prev) => {
        const next = new Set(prev)
        if (isFav) next.delete(productId)
        else next.add(productId)
        return next
      })
      notify(isFav ? 'Favorilerden çıkarıldı.' : 'Favorilere eklendi.', 'success')
    } catch (e) {
      notify(e instanceof ApiError ? e.message : 'İşlem başarısız.', 'error')
    }
  }, [user, favoriteIds, notify, requireLogin])

  const value = useMemo<ShopContextValue>(() => ({
    cart,
    cartCount: cart?.totalQuantity ?? 0,
    drawerOpen,
    openDrawer: () => setDrawerOpen(true),
    closeDrawer: () => setDrawerOpen(false),
    addToCart, updateQuantity, removeItem, refreshCart,
    favoriteIds, toggleFavorite,
  }), [cart, drawerOpen, addToCart, updateQuantity, removeItem, refreshCart, favoriteIds, toggleFavorite])

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>
}

export function useShop() {
  const ctx = useContext(ShopContext)
  if (!ctx) throw new Error('useShop must be used inside ShopProvider')
  return ctx
}
