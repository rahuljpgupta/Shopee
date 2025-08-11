export interface User {
  id: string
  email?: string
  phone?: string
  name: string
  role: 'admin' | 'customer'
  createdAt: string
  updatedAt: string
}

export interface Product {
  id: string
  name: string
  description: string
  price: number
  image: string
  category: string
  stock: number
  featured: boolean
  createdAt: string
  updatedAt: string
}

export interface CartItem {
  id: string
  productId: string
  product: Product
  quantity: number
  price: number
}

export interface Cart {
  id: string
  userId?: string
  items: CartItem[]
  total: number
  createdAt: string
  updatedAt: string
}

export interface Order {
  id: string
  userId: string
  user: User
  items: OrderItem[]
  total: number
  status: 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled'
  shippingAddress: Address
  paymentMethod: 'mock' | 'credit_card' | 'paypal'
  paymentStatus: 'pending' | 'completed' | 'failed'
  createdAt: string
  updatedAt: string
}

export interface OrderItem {
  id: string
  orderId: string
  productId: string
  product: Product
  quantity: number
  price: number
}

export interface Address {
  street: string
  city: string
  state: string
  zipCode: string
  country: string
}

export interface AuthResponse {
  success: boolean
  message: string
  data?: {
    user: User
    token: string
  }
}

export interface OTPRequest {
  identifier: string // email or phone
  type: 'email' | 'phone'
}

export interface OTPVerification {
  identifier: string
  otp: string
  type: 'email' | 'phone'
}

export interface ApiResponse<T = any> {
  success: boolean
  message: string
  data?: T
  error?: string
}

export interface PaginationParams {
  page: number
  limit: number
  search?: string
  category?: string
  sortBy?: 'name' | 'price' | 'createdAt'
  sortOrder?: 'asc' | 'desc'
}

export interface PaginatedResponse<T> {
  data: T[]
  pagination: {
    page: number
    limit: number
    total: number
    pages: number
    hasNext: boolean
    hasPrev: boolean
  }
}

export interface FormState {
  isLoading: boolean
  error: string | null
  success: boolean
}

export interface PaymentDetails {
  cardNumber: string
  expiryDate: string
  cvv: string
  cardholderName: string
}

export interface CheckoutData {
  shippingAddress: Address
  paymentMethod: 'mock' | 'credit_card' | 'paypal'
  paymentDetails?: PaymentDetails
}

// Redux Store Types
export interface RootState {
  auth: AuthState
  products: ProductsState
  cart: CartState
  orders: OrdersState
  ui: UIState
}

export interface AuthState {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  error: string | null
}

export interface ProductsState {
  products: Product[]
  currentProduct: Product | null
  isLoading: boolean
  error: string | null
  pagination: {
    page: number
    limit: number
    total: number
    pages: number
    hasNext: boolean
    hasPrev: boolean
  }
  filters: {
    search: string
    category: string
    sortBy: string
    sortOrder: 'asc' | 'desc'
  }
}

export interface CartState {
  items: CartItem[]
  total: number
  isLoading: boolean
  error: string | null
}

export interface OrdersState {
  orders: Order[]
  currentOrder: Order | null
  isLoading: boolean
  error: string | null
}

export interface UIState {
  theme: 'light' | 'dark'
  sidebarOpen: boolean
  notifications: Notification[]
}

export interface Notification {
  id: string
  type: 'success' | 'error' | 'warning' | 'info'
  title: string
  message: string
  duration?: number
  createdAt: string
}
