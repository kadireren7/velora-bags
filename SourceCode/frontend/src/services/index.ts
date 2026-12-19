import { api, toQuery } from './api'
import type {
  AdminUser, AuthResponse, Cart, Category, CheckoutPayload, Dashboard, Order, OrderStatus, Page, Product,
  ProductPayload, Question, QuestionStatus, User,
} from '../types'

/** Each service groups the REST calls of one backend controller. */

export const authService = {
  login: (email: string, password: string) => api.post<AuthResponse>('/api/auth/login', { email, password }),
  register: (data: { fullName: string; email: string; password: string; phone: string }) =>
    api.post<AuthResponse>('/api/auth/register', data),
  logout: () => api.post<void>('/api/auth/logout'),
  me: () => api.get<User>('/api/auth/me'),
  updateProfile: (data: Pick<User, 'fullName' | 'phone' | 'address' | 'city' | 'district'>) =>
    api.put<User>('/api/users/me', data),
}

export interface ProductQuery {
  search?: string
  category?: string
  minPrice?: number | null
  maxPrice?: number | null
  inStock?: boolean | null
  newSeason?: boolean | null
  bestSeller?: boolean | null
  sort?: string
  page?: number
  size?: number
}

export const productService = {
  list: (q: ProductQuery) => api.get<Page<Product>>(`/api/products${toQuery({ ...q })}`),
  get: (id: number) => api.get<Product>(`/api/products/${id}`),
  similar: (id: number) => api.get<Product[]>(`/api/products/${id}/similar`),
  categories: () => api.get<Category[]>('/api/categories'),
}

export const cartService = {
  get: () => api.get<Cart>('/api/cart'),
  add: (productId: number, quantity: number) => api.post<Cart>('/api/cart/items', { productId, quantity }),
  update: (itemId: number, quantity: number) => api.put<Cart>(`/api/cart/items/${itemId}`, { quantity }),
  remove: (itemId: number) => api.delete<Cart>(`/api/cart/items/${itemId}`),
}

export const favoriteService = {
  list: () => api.get<Product[]>('/api/favorites'),
  add: (productId: number) => api.post<void>(`/api/favorites/${productId}`),
  remove: (productId: number) => api.delete<void>(`/api/favorites/${productId}`),
}

export const orderService = {
  place: (data: CheckoutPayload) => api.post<Order>('/api/orders', data),
  mine: () => api.get<Order[]>('/api/orders/me'),
  get: (id: number) => api.get<Order>(`/api/orders/${id}`),
}

export const questionService = {
  forProduct: (productId: number) => api.get<Question[]>(`/api/products/${productId}/questions`),
  ask: (productId: number, question: string) => api.post<Question>(`/api/products/${productId}/questions`, { question }),
  mine: () => api.get<Question[]>('/api/questions/me'),
}

export interface AdminProductQuery {
  search?: string
  category?: string
  active?: boolean | null
  inStock?: boolean | null
  sort?: string
  page?: number
  size?: number
}

export const adminService = {
  dashboard: () => api.get<Dashboard>('/api/admin/dashboard'),
  products: (q: AdminProductQuery) => api.get<Page<Product>>(`/api/admin/products${toQuery({ ...q })}`),
  product: (id: number) => api.get<Product>(`/api/admin/products/${id}`),
  createProduct: (data: ProductPayload) => api.post<Product>('/api/admin/products', data),
  updateProduct: (id: number, data: ProductPayload) => api.put<Product>(`/api/admin/products/${id}`, data),
  setProductActive: (id: number, active: boolean) => api.patch<Product>(`/api/admin/products/${id}/status`, { active }),
  deleteProduct: (id: number) => api.delete<void>(`/api/admin/products/${id}`),
  updateStock: (id: number, operation: 'INCREASE' | 'DECREASE' | 'SET', amount: number) =>
    api.patch<Product>(`/api/admin/products/${id}/stock`, { operation, amount }),
  uploadImage: (file: File) => {
    const form = new FormData()
    form.append('file', file)
    return api.post<{ url: string }>('/api/admin/uploads', form)
  },
  questions: (status?: QuestionStatus | '') => api.get<Question[]>(`/api/admin/questions${toQuery({ status })}`),
  answer: (id: number, answer: string) => api.patch<Question>(`/api/admin/questions/${id}/answer`, { answer }),
  orders: (status: OrderStatus | '', page: number) =>
    api.get<Page<Order>>(`/api/admin/orders${toQuery({ status, page, size: 15 })}`),
  updateOrderStatus: (id: number, status: OrderStatus) => api.patch<Order>(`/api/admin/orders/${id}/status`, { status }),
  users: () => api.get<AdminUser[]>('/api/admin/users'),
}
