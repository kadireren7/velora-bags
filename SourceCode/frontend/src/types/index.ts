// TypeScript types that mirror the backend DTOs (com.velora.bags.dto.response).

export type Role = 'USER' | 'ADMIN'
export type OrderStatus = 'PENDING' | 'PREPARING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED'
export type QuestionStatus = 'PENDING' | 'ANSWERED'

export interface User {
  id: number
  fullName: string
  email: string
  phone: string | null
  address: string | null
  city: string | null
  district: string | null
  role: Role
  createdAt: string
}

export interface AuthResponse {
  token: string
  expiresAt: string
  user: User
}

export interface Category {
  id: number
  name: string
  slug: string
  description: string | null
  imageUrl: string | null
}

export interface Product {
  id: number
  name: string
  slug: string
  description: string
  category: Category
  price: number
  compareAtPrice: number | null
  discountPercent: number | null
  stock: number
  inStock: boolean
  color: string | null
  material: string | null
  dimensions: string | null
  newSeason: boolean
  bestSeller: boolean
  active: boolean
  images: string[]
  createdAt: string
}

export interface Page<T> {
  content: T[]
  page: number
  size: number
  totalElements: number
  totalPages: number
}

export interface CartItem {
  id: number
  productId: number
  productName: string
  productSlug: string
  imageUrl: string | null
  color: string | null
  unitPrice: number
  quantity: number
  availableStock: number
  lineTotal: number
}

export interface Cart {
  items: CartItem[]
  totalQuantity: number
  subtotal: number
  shippingFee: number
  total: number
  freeShippingThreshold: number
}

export interface OrderItem {
  id: number
  productId: number
  productName: string
  imageUrl: string | null
  unitPrice: number
  quantity: number
  lineTotal: number
}

export interface Order {
  id: number
  orderNumber: string
  status: OrderStatus
  fullName: string
  email: string
  phone: string
  address: string
  city: string
  district: string
  paymentMethod: string
  subtotal: number
  shippingFee: number
  total: number
  itemCount: number
  items: OrderItem[]
  userId: number
  createdAt: string
}

export interface Question {
  id: number
  productId: number
  productName: string
  productImageUrl: string | null
  userId: number
  userName: string
  userEmail: string | null
  question: string
  answer: string | null
  status: QuestionStatus
  answeredBy: string | null
  createdAt: string
  answeredAt: string | null
  mine: boolean
}

export interface AdminUser {
  id: number
  fullName: string
  email: string
  phone: string | null
  city: string | null
  role: Role
  enabled: boolean
  orderCount: number
  createdAt: string
}

export interface Dashboard {
  totalProducts: number
  totalOrders: number
  totalUsers: number
  demoSalesTotal: number
  pendingQuestionCount: number
  lowStockProducts: Product[]
  pendingQuestions: Question[]
  recentOrders: Order[]
}

export interface ApiErrorBody {
  status: number
  message: string
  fieldErrors: Record<string, string> | null
}

export interface ProductPayload {
  name: string
  description: string
  categoryId: number
  price: number
  compareAtPrice: number | null
  stock: number
  color: string
  material: string
  dimensions: string
  imageUrls: string[]
  newSeason: boolean
  bestSeller: boolean
  active: boolean
}

export interface CheckoutPayload {
  fullName: string
  email: string
  phone: string
  address: string
  city: string
  district: string
  paymentMethod: 'DEMO_CARD' | 'CASH_ON_DELIVERY'
}
