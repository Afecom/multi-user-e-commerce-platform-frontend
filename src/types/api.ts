export type UserRole = 'customer' | 'admin' | 'seller'

export interface User {
  id: string
  first_name: string
  last_name: string
  email: string
  role: UserRole
  created_at: string
  updated_at: string
}

export interface AuthTokens {
  access_token: string
  refresh_token: string
}

export interface AuthResponse {
  message: string
  access_token: string
  refresh_token: string
  user: User
}

export interface SignUpPayload {
  first_name: string
  last_name: string
  email: string
  password: string
  role: UserRole
  store_name?: string
  description?: string
}

export interface SignUpResponse {
  message: string
  user: User
}

export interface Category {
  id: string
  name: string
  description?: string | null
  seller_profiles_id?: string | null
  created_at: string
  updated_at: string
}

export interface Product {
  id: string
  seller_profiles_id: string
  name: string
  description: string
  stock?: number | null
  image_URL: string
  price: number
  rating?: number | null
  created_at: string
  updated_at: string
}

export interface CartItem {
  id: string
  cart_id: string
  product_id: string
  quantity: number
  created_at: string
  updated_at: string
  product?: Product
}

export interface Cart {
  id: string
  user_id: string
  status: 'active' | 'checked_out' | 'cancelled'
  created_at: string
  updated_at: string
  cart_items: CartItem[]
}

export interface OrderItem {
  id: string
  order_id: string
  product_id: string
  unit_price: number
  quantity: number
  product?: Product
}

export interface Order {
  id: string
  user_id: string
  total_amount: number
  status: string
  created_at: string
  updated_at: string
  order_items?: OrderItem[]
}

