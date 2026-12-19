import type { OrderStatus } from '../types'

const currency = new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', minimumFractionDigits: 2 })
const dateTime = new Intl.DateTimeFormat('tr-TR', { dateStyle: 'long', timeStyle: 'short' })
const dateOnly = new Intl.DateTimeFormat('tr-TR', { dateStyle: 'medium' })

export const formatPrice = (value: number) => currency.format(value)
export const formatDateTime = (iso: string) => dateTime.format(new Date(iso))
export const formatDate = (iso: string) => dateOnly.format(new Date(iso))

export const orderStatusLabel: Record<OrderStatus, string> = {
  PENDING: 'Sipariş Alındı',
  PREPARING: 'Hazırlanıyor',
  SHIPPED: 'Kargoya Verildi',
  DELIVERED: 'Teslim Edildi',
  CANCELLED: 'İptal Edildi',
}

export const orderStatusColor: Record<OrderStatus, 'default' | 'info' | 'warning' | 'success' | 'error'> = {
  PENDING: 'default',
  PREPARING: 'warning',
  SHIPPED: 'info',
  DELIVERED: 'success',
  CANCELLED: 'error',
}

export const paymentLabel = (method: string) =>
  method === 'DEMO_CARD' ? 'Demo Kart Ödemesi' : method === 'CASH_ON_DELIVERY' ? 'Kapıda Ödeme (Demo)' : method
